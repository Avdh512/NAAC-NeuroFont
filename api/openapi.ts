/** OpenAPI 3.1 description for the NeuroFont API. Served at /docs. */

const presetSchema = {
  type: 'object',
  required: [
    'fontId',
    'sizePx',
    'lineHeight',
    'letterSpacingEm',
    'wordSpacingEm',
    'measureCh',
    'weight',
    'inkColor',
    'paperColor',
    'tintColor',
  ],
  properties: {
    fontId: { type: 'string', example: 'neurofont-reading' },
    sizePx: { type: 'number', minimum: 13, maximum: 40, example: 19 },
    lineHeight: { type: 'number', minimum: 1.2, maximum: 2.6, example: 1.7 },
    letterSpacingEm: { type: 'number', minimum: -0.02, maximum: 0.16, example: 0.01 },
    wordSpacingEm: { type: 'number', minimum: 0, maximum: 0.5, example: 0.08 },
    measureCh: { type: 'number', minimum: 35, maximum: 95, example: 66 },
    weight: { type: 'integer', enum: [400, 500, 600, 700], example: 400 },
    inkColor: {
      type: 'string',
      pattern: '^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$',
      example: '#1B1B1B',
    },
    paperColor: {
      type: 'string',
      pattern: '^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$',
      example: '#FBF7EE',
    },
    tintColor: {
      type: 'string',
      pattern: '^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$',
      example: '#E8DCC4',
    },
  },
} as const;

const profileSchema = {
  type: 'object',
  required: ['id', 'name', 'preset', 'createdAt', 'updatedAt'],
  properties: {
    id: { type: 'string', example: '5c1c2a4e-2bd8-4a87-9f0a-3f31f4a0b4c9' },
    name: { type: 'string', maxLength: 60, example: 'Evening reading' },
    preset: { $ref: '#/components/schemas/Preset' },
    createdAt: { type: 'string', format: 'date-time' },
    updatedAt: { type: 'string', format: 'date-time' },
  },
} as const;

const errorSchema = {
  type: 'object',
  required: ['error'],
  properties: {
    error: {
      type: 'object',
      required: ['code', 'message'],
      properties: {
        code: { type: 'string', example: 'invalid_request' },
        message: { type: 'string' },
        issues: {
          type: 'array',
          items: {
            type: 'object',
            properties: { path: { type: 'string' }, message: { type: 'string' } },
          },
        },
      },
    },
  },
} as const;

export const openApiDocument = {
  openapi: '3.1.0',
  info: {
    title: 'NeuroFont API',
    version: '2.0.0',
    description:
      'Readability analysis, typography auditing, font metadata and preset validation for NeuroFont. Profiles are stored in memory for demos; the browser remains the source of truth.',
    license: { name: 'MIT', url: 'https://opensource.org/licenses/MIT' },
  },
  servers: [{ url: '/', description: 'This server' }],
  tags: [
    { name: 'health', description: 'Liveness and version metadata' },
    { name: 'fonts', description: 'Bundled font metadata and download paths' },
    { name: 'analyze', description: 'Readability + accessibility analysis' },
    { name: 'profiles', description: 'Demo preset profiles (in-memory)' },
  ],
  paths: {
    '/api/health': {
      get: {
        tags: ['health'],
        summary: 'Health check',
        responses: {
          200: {
            description: 'Service is up',
            content: {
              'application/json': {
                example: {
                  status: 'ok',
                  version: '2.0.0',
                  uptimeSeconds: 42,
                  timestamp: '2026-12-05T12:00:00.000Z',
                },
              },
            },
          },
        },
      },
    },
    '/api/fonts': {
      get: {
        tags: ['fonts'],
        summary: 'List bundled fonts and download files',
        responses: {
          200: {
            description: 'Font metadata',
            content: {
              'application/json': {
                example: {
                  fonts: [
                    {
                      id: 'neurofont-reading',
                      name: 'NeuroFont Reading',
                      family: 'Atkinson Hyperlegible',
                      license: 'SIL OFL 1.1',
                      files: [
                        {
                          weight: 400,
                          woff2: 'fonts/woff2/atkinson-hyperlegible-latin-400-normal.woff2',
                          ttf: 'fonts/ttf/atkinson-hyperlegible-latin-400-normal.ttf',
                        },
                      ],
                    },
                  ],
                },
              },
            },
          },
        },
      },
    },
    '/api/analyze': {
      post: {
        tags: ['analyze'],
        summary: 'Score readability and audit the reading setup',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['text'],
                properties: {
                  text: { type: 'string', minLength: 1, maxLength: 20000 },
                  preset: { $ref: '#/components/schemas/Preset' },
                },
              },
              example: {
                text: 'Short sentences are easier to read. This one is short.',
                preset: {
                  fontId: 'neurofont-reading',
                  sizePx: 19,
                  lineHeight: 1.7,
                  letterSpacingEm: 0.01,
                  wordSpacingEm: 0.08,
                  measureCh: 66,
                  weight: 400,
                  inkColor: '#1B1B1B',
                  paperColor: '#FBF7EE',
                  tintColor: '#E8DCC4',
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Readability report, audit checks and contrast ratio',
            content: { 'application/json': { schema: { type: 'object' } } },
          },
          400: {
            description: 'Validation error',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
          },
          429: {
            description: 'Rate limited',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
          },
        },
      },
    },
    '/api/profiles': {
      get: {
        tags: ['profiles'],
        summary: 'List demo profiles (in-memory)',
        responses: {
          200: {
            description: 'Profiles',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    profiles: { type: 'array', items: { $ref: '#/components/schemas/Profile' } },
                    note: { type: 'string' },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['profiles'],
        summary: 'Create a demo profile',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'preset'],
                properties: {
                  name: { type: 'string', maxLength: 60 },
                  preset: { $ref: '#/components/schemas/Preset' },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Created',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Profile' } } },
          },
          400: {
            description: 'Validation error',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
          },
          409: { description: 'Profile limit reached' },
        },
      },
    },
    '/api/profiles/{id}': {
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'string' },
        },
      ],
      get: {
        tags: ['profiles'],
        summary: 'Read one profile',
        responses: {
          200: {
            description: 'Profile',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Profile' } } },
          },
          404: { description: 'Not found' },
        },
      },
      put: {
        tags: ['profiles'],
        summary: 'Update a profile',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string', maxLength: 60 },
                  preset: { $ref: '#/components/schemas/Preset' },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Updated',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Profile' } } },
          },
          404: { description: 'Not found' },
        },
      },
      delete: {
        tags: ['profiles'],
        summary: 'Delete a profile',
        responses: { 204: { description: 'Deleted' }, 404: { description: 'Not found' } },
      },
    },
  },
  components: {
    schemas: {
      Preset: presetSchema,
      Profile: profileSchema,
      Error: errorSchema,
    },
  },
} as const;
