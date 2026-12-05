import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { z } from 'zod';

import { analyzeReadability } from '../src/core/readability';
import { auditReadingEnvironment } from '../src/core/accessibility';
import { contrastRatio, isLargeText, wcagRating } from '../src/core/contrast';
import { DEFAULT_PRESET, FONTS, normalizePreset, type ReadingPreset } from '../src/core/typography';
import { MAX_PROFILES, createProfile, presetSchema, type Profile } from '../src/core/profiles';
import { APP_VERSION } from '../src/core/meta';
import { openApiDocument } from './openapi';
import { ProfileStore } from './store';

export interface AppOptions {
  rateLimits?: boolean;
  profileStore?: ProfileStore;
  /** Directory containing the built front end. Defaults to <repo>/dist. */
  staticDir?: string;
}

const analyzeRequestSchema = z.object({
  text: z
    .string()
    .min(1, 'Paste some text to analyze')
    .max(20_000, 'Text is limited to 20,000 characters'),
  preset: presetSchema.optional(),
});

const createProfileSchema = z.object({
  name: z.string().trim().min(1, 'Give the profile a name').max(60),
  preset: presetSchema,
});

const updateProfileSchema = z
  .object({
    name: z.string().trim().min(1).max(60).optional(),
    preset: presetSchema.optional(),
  })
  .refine((value) => value.name !== undefined || value.preset !== undefined, {
    message: 'Provide a name or a preset to update',
  });

interface ValidationIssue {
  path: string;
  message: string;
}

function issuesFrom(error: z.ZodError): ValidationIssue[] {
  return error.issues.map((issue) => ({
    path: issue.path.join('.') || 'body',
    message: issue.message,
  }));
}

function invalid(res: Response, issues: ValidationIssue[]): void {
  res.status(400).json({
    error: {
      code: 'invalid_request',
      message: issues[0]?.message ?? 'The request body is invalid.',
      issues,
    },
  });
}

function defaultStaticDir(): string {
  return path.resolve(fileURLToPath(new URL('.', import.meta.url)), '..', 'dist');
}

export function createApp(options: AppOptions = {}): express.Express {
  const app = express();
  const store = options.profileStore ?? new ProfileStore();
  const staticDir = options.staticDir ?? defaultStaticDir();

  app.disable('x-powered-by');
  if (process.env.TRUST_PROXY === '1') app.set('trust proxy', 1);

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  const rawOrigins = (process.env.CORS_ORIGIN ?? '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
  app.use(
    cors({
      origin: (origin, callback) => {
        if (
          !origin ||
          rawOrigins.length === 0 ||
          rawOrigins.includes('*') ||
          rawOrigins.includes(origin)
        ) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      maxAge: 86_400,
    }),
  );

  app.use(express.json({ limit: '64kb' }));

  if (options.rateLimits !== false) {
    const windowMs = Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60_000);
    const limit = Number(process.env.RATE_LIMIT_MAX ?? 60);
    app.use(
      '/api',
      rateLimit({
        windowMs: Number.isFinite(windowMs) ? windowMs : 60_000,
        limit: Number.isFinite(limit) ? limit : 60,
        standardHeaders: 'draft-8',
        legacyHeaders: false,
        message: {
          error: {
            code: 'rate_limited',
            message: 'Too many requests. Wait a minute and try again.',
          },
        },
      }),
    );
    app.use(
      '/api/analyze',
      rateLimit({
        windowMs: 60_000,
        limit: 30,
        standardHeaders: 'draft-8',
        legacyHeaders: false,
        message: {
          error: {
            code: 'rate_limited',
            message: 'Too many analyses. Wait a minute and try again.',
          },
        },
      }),
    );
  }

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      version: APP_VERSION,
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/fonts', (_req, res) => {
    res.json({
      fonts: FONTS.map((font) => ({
        ...font,
        files: font.files.map((file) => ({
          ...file,
          woff2Url: `/${file.woff2}`,
          ttfUrl: `/${file.ttf}`,
        })),
      })),
    });
  });

  app.post('/api/analyze', (req, res) => {
    const parsed = analyzeRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      invalid(res, issuesFrom(parsed.error));
      return;
    }

    const preset: ReadingPreset = normalizePreset(parsed.data.preset ?? DEFAULT_PRESET);
    const readability = analyzeReadability(parsed.data.text);
    const audit = auditReadingEnvironment({ preset, text: parsed.data.text });
    const ratio = contrastRatio(preset.inkColor, preset.paperColor);
    const large = isLargeText(preset.sizePx, preset.weight);

    res.json({
      readability,
      audit,
      contrast: {
        ratio,
        largeText: large,
        level: wcagRating(ratio, { large }),
        passesAA: ratio >= (large ? 3 : 4.5),
      },
      preset,
      meta: {
        version: APP_VERSION,
        generatedAt: new Date().toISOString(),
        engine: 'neurofont-core',
      },
    });
  });

  app.get('/api/profiles', (_req, res) => {
    res.json({
      profiles: store.list(),
      note: 'Demo in-memory store. Personal profiles live in your browser; this API is for integrations and tests.',
    });
  });

  app.post('/api/profiles', (req, res) => {
    const parsed = createProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      invalid(res, issuesFrom(parsed.error));
      return;
    }
    if (store.size >= MAX_PROFILES) {
      res.status(409).json({
        error: {
          code: 'profile_limit',
          message: `The demo store holds at most ${MAX_PROFILES} profiles. Delete one first.`,
        },
      });
      return;
    }
    const profile: Profile = createProfile(parsed.data.name, normalizePreset(parsed.data.preset));
    store.create(profile);
    res.status(201).json(profile);
  });

  app.get('/api/profiles/:id', (req, res) => {
    const profile = store.get(req.params.id);
    if (!profile) {
      res.status(404).json({ error: { code: 'not_found', message: 'No profile with that id.' } });
      return;
    }
    res.json(profile);
  });

  app.put('/api/profiles/:id', (req, res) => {
    const existing = store.get(req.params.id);
    if (!existing) {
      res.status(404).json({ error: { code: 'not_found', message: 'No profile with that id.' } });
      return;
    }
    const parsed = updateProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      invalid(res, issuesFrom(parsed.error));
      return;
    }
    const next: Profile = {
      ...existing,
      name: parsed.data.name ?? existing.name,
      preset: parsed.data.preset ? normalizePreset(parsed.data.preset) : existing.preset,
      updatedAt: new Date().toISOString(),
    };
    store.update(next.id, next);
    res.json(next);
  });

  app.delete('/api/profiles/:id', (req, res) => {
    if (!store.remove(req.params.id)) {
      res.status(404).json({ error: { code: 'not_found', message: 'No profile with that id.' } });
      return;
    }
    res.status(204).end();
  });

  app.use('/docs', swaggerUi.serve, swaggerUi.setup(openApiDocument));
  app.get('/openapi.json', (_req, res) => {
    res.json(openApiDocument);
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: { code: 'not_found', message: 'Unknown API route.' } });
  });

  if (existsSync(staticDir)) {
    app.use(
      express.static(staticDir, {
        maxAge: '1h',
        setHeaders: (res, filePath) => {
          if (/\/(assets|fonts)\//.test(filePath.replaceAll('\\', '/'))) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
          if (filePath.endsWith('index.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      }),
    );
    app.get(/^\/(?!api|docs|openapi\.json).*/, (_req, res) => {
      res.sendFile(path.join(staticDir, 'index.html'));
    });
  }

  app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const isJsonError =
      error instanceof SyntaxError &&
      typeof error === 'object' &&
      error !== null &&
      'status' in error;
    if (isJsonError) {
      res.status(400).json({
        error: { code: 'invalid_json', message: 'The request body is not valid JSON.' },
      });
      return;
    }
    console.error('[neurofont-api]', error);
    res.status(500).json({
      error: {
        code: 'internal_error',
        message: 'Something went wrong. Try again.',
      },
    });
  });

  return app;
}
