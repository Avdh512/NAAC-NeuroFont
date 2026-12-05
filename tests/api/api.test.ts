import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../api/app';
import { ProfileStore } from '../../api/store';
import { createProfile } from '../../src/core/profiles';
import { DEFAULT_PRESET, FONTS } from '../../src/core/typography';

const app = createApp({ rateLimits: false, staticDir: '__missing_static_dir__' });

const SAMPLE = 'The cat sat on the mat. The dog ran away. The sun was warm and the day was calm.';

describe('GET /api/health', () => {
  it('reports status and version', async () => {
    const response = await request(app).get('/api/health').expect(200);
    expect(response.body.status).toBe('ok');
    expect(response.body.version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(response.headers['x-powered-by']).toBeUndefined();
  });
});

describe('GET /api/fonts', () => {
  it('returns the registry with download URLs', async () => {
    const response = await request(app).get('/api/fonts').expect(200);
    expect(response.body.fonts).toHaveLength(FONTS.length);
    const first = response.body.fonts[0];
    expect(first.id).toBe('neurofont-reading');
    expect(first.files[0].woff2Url).toMatch(/^\/fonts\/woff2\//);
    expect(first.files[0].ttfUrl).toMatch(/^\/fonts\/ttf\//);
    expect(first.license).toBe('SIL OFL 1.1');
  });
});

describe('POST /api/analyze', () => {
  it('returns readability, audit and contrast for valid input', async () => {
    const response = await request(app).post('/api/analyze').send({ text: SAMPLE }).expect(200);

    expect(response.body.readability.stats.words).toBeGreaterThan(5);
    expect(response.body.readability.scores.fleschReadingEase).toBeGreaterThan(0);
    expect(response.body.audit.checks).toHaveLength(10);
    expect(response.body.contrast.passesAA).toBe(true);
    expect(response.body.preset).toEqual(DEFAULT_PRESET);
    expect(response.body.meta.engine).toBe('neurofont-core');
  });

  it('normalises an accepted custom preset', async () => {
    const response = await request(app)
      .post('/api/analyze')
      .send({
        text: SAMPLE,
        preset: { ...DEFAULT_PRESET, sizePx: 24, paperColor: '#000000', inkColor: '#FFFFFF' },
      })
      .expect(200);
    expect(response.body.preset.sizePx).toBe(24);
    expect(response.body.contrast.largeText).toBe(true);
  });

  it('rejects an empty body', async () => {
    const response = await request(app).post('/api/analyze').send({}).expect(400);
    expect(response.body.error.code).toBe('invalid_request');
    expect(response.body.error.issues[0].path).toBe('text');
  });

  it('rejects over-long text', async () => {
    const response = await request(app)
      .post('/api/analyze')
      .send({ text: 'a'.repeat(20_001) })
      .expect(400);
    expect(response.body.error.message).toMatch(/20,000/);
  });

  it('rejects an out-of-range preset', async () => {
    const response = await request(app)
      .post('/api/analyze')
      .send({ text: SAMPLE, preset: { ...DEFAULT_PRESET, sizePx: 200 } })
      .expect(400);
    expect(response.body.error.code).toBe('invalid_request');
  });

  it('returns a clean 400 for malformed JSON', async () => {
    const response = await request(app)
      .post('/api/analyze')
      .set('Content-Type', 'application/json')
      .send('{"text": ')
      .expect(400);
    expect(response.body.error.code).toBe('invalid_json');
  });
});

describe('profiles API', () => {
  it('creates, reads, lists, updates and deletes', async () => {
    const created = await request(app)
      .post('/api/profiles')
      .send({ name: 'Evening', preset: DEFAULT_PRESET })
      .expect(201);
    const id = created.body.id as string;
    expect(created.body.name).toBe('Evening');

    await request(app).get(`/api/profiles/${id}`).expect(200);
    const list = await request(app).get('/api/profiles').expect(200);
    expect(list.body.profiles.some((profile: { id: string }) => profile.id === id)).toBe(true);
    expect(list.body.note).toMatch(/in-memory/i);

    const updated = await request(app)
      .put(`/api/profiles/${id}`)
      .send({ name: 'Night' })
      .expect(200);
    expect(updated.body.name).toBe('Night');
    expect(updated.body.preset).toEqual(DEFAULT_PRESET);

    await request(app).delete(`/api/profiles/${id}`).expect(204);
    await request(app).get(`/api/profiles/${id}`).expect(404);
    await request(app).delete(`/api/profiles/${id}`).expect(404);
  });

  it('rejects invalid names', async () => {
    const response = await request(app)
      .post('/api/profiles')
      .send({ name: '   ', preset: DEFAULT_PRESET })
      .expect(400);
    expect(response.body.error.code).toBe('invalid_request');
  });

  it('returns 404 when updating an unknown profile', async () => {
    await request(app).put('/api/profiles/nope').send({ name: 'x' }).expect(404);
  });

  it('enforces the demo store cap', async () => {
    const store = new ProfileStore(
      Array.from({ length: 50 }, (_, index) => createProfile(`Seed ${index}`)),
    );
    const capped = createApp({
      rateLimits: false,
      staticDir: '__missing_static_dir__',
      profileStore: store,
    });
    const response = await request(capped)
      .post('/api/profiles')
      .send({ name: 'Overflow', preset: DEFAULT_PRESET })
      .expect(409);
    expect(response.body.error.code).toBe('profile_limit');
  });
});

describe('misc', () => {
  it('serves the OpenAPI document', async () => {
    const response = await request(app).get('/openapi.json').expect(200);
    expect(response.body.openapi).toBe('3.1.0');
    expect(response.body.paths['/api/analyze']).toBeDefined();
  });

  it('returns JSON 404 for unknown API routes', async () => {
    const response = await request(app).get('/api/does-not-exist').expect(404);
    expect(response.body.error.code).toBe('not_found');
  });

  it('sets security headers', async () => {
    const response = await request(app).get('/api/health');
    expect(response.headers['x-frame-options']).toBe('DENY');
    expect(response.headers['referrer-policy']).toBe('no-referrer');
  });
});

describe('rate limiting', () => {
  const original = process.env.RATE_LIMIT_MAX;
  beforeEach(() => {
    process.env.RATE_LIMIT_MAX = '2';
  });
  afterEach(() => {
    if (original === undefined) delete process.env.RATE_LIMIT_MAX;
    else process.env.RATE_LIMIT_MAX = original;
  });

  it('returns 429 after the configured budget', async () => {
    const limited = createApp({ staticDir: '__missing_static_dir__' });
    await request(limited).get('/api/health').expect(200);
    await request(limited).get('/api/health').expect(200);
    const response = await request(limited).get('/api/health').expect(429);
    expect(response.body.error.code).toBe('rate_limited');
  });
});
