export const openApiDocument = {
  openapi: '3.0.3',
  info: {
    title: 'Activity Exam API',
    version: '1.0.0',
    description: 'API REST para registrar, listar, actualizar y eliminar actividades.',
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Servidor local Docker',
    },
  ],
  tags: [
    {
      name: 'Activities',
      description: 'CRUD de actividades',
    },
    {
      name: 'Health',
      description: 'Estado de la API',
    },
  ],
  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Verificar estado de la API',
        responses: {
          '200': {
            description: 'API disponible',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/HealthResponse',
                },
              },
            },
          },
        },
      },
    },
    '/api/activities': {
      get: {
        tags: ['Activities'],
        summary: 'Listar actividades',
        responses: {
          '200': {
            description: 'Lista de actividades',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: {
                    $ref: '#/components/schemas/Activity',
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['Activities'],
        summary: 'Registrar actividad',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/CreateActivityRequest',
              },
              examples: {
                default: {
                  value: {
                    userId: 1,
                    activity: 'Login del usuario',
                    status: 'Initiated',
                  },
                },
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Actividad registrada',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/Activity',
                },
              },
            },
          },
          '422': {
            $ref: '#/components/responses/ValidationError',
          },
        },
      },
    },
    '/api/activities/{id}': {
      get: {
        tags: ['Activities'],
        summary: 'Obtener actividad por id',
        parameters: [
          {
            $ref: '#/components/parameters/ActivityId',
          },
        ],
        responses: {
          '200': {
            description: 'Actividad encontrada',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/Activity',
                },
              },
            },
          },
          '400': {
            $ref: '#/components/responses/BadRequest',
          },
          '404': {
            $ref: '#/components/responses/NotFound',
          },
        },
      },
      put: {
        tags: ['Activities'],
        summary: 'Actualizar actividad',
        parameters: [
          {
            $ref: '#/components/parameters/ActivityId',
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/UpdateActivityRequest',
              },
              examples: {
                default: {
                  value: {
                    userId: 1,
                    activity: 'Login del usuario actualizado',
                    status: 'finished',
                  },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Actividad actualizada',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/Activity',
                },
              },
            },
          },
          '400': {
            $ref: '#/components/responses/BadRequest',
          },
          '404': {
            $ref: '#/components/responses/NotFound',
          },
          '422': {
            $ref: '#/components/responses/ValidationError',
          },
        },
      },
      delete: {
        tags: ['Activities'],
        summary: 'Eliminar actividad',
        parameters: [
          {
            $ref: '#/components/parameters/ActivityId',
          },
        ],
        responses: {
          '204': {
            description: 'Actividad eliminada',
          },
          '400': {
            $ref: '#/components/responses/BadRequest',
          },
          '404': {
            $ref: '#/components/responses/NotFound',
          },
        },
      },
    },
    '/api/activities/{id}/status': {
      patch: {
        tags: ['Activities'],
        summary: 'Actualizar solo el estado de una actividad',
        parameters: [
          {
            $ref: '#/components/parameters/ActivityId',
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/UpdateActivityStatusRequest',
              },
              examples: {
                default: {
                  value: {
                    status: 'inProcess',
                  },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Estado actualizado',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/Activity',
                },
              },
            },
          },
          '400': {
            $ref: '#/components/responses/BadRequest',
          },
          '404': {
            $ref: '#/components/responses/NotFound',
          },
          '422': {
            $ref: '#/components/responses/ValidationError',
          },
        },
      },
    },
  },
  components: {
    parameters: {
      ActivityId: {
        name: 'id',
        in: 'path',
        required: true,
        description: 'Id autoincremental de la actividad',
        schema: {
          type: 'integer',
          minimum: 1,
          example: 1,
        },
      },
    },
    responses: {
      BadRequest: {
        description: 'Solicitud inválida',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/ErrorResponse',
            },
          },
        },
      },
      NotFound: {
        description: 'Actividad no encontrada',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/ErrorResponse',
            },
          },
        },
      },
      ValidationError: {
        description: 'Datos inválidos',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/ValidationErrorResponse',
            },
          },
        },
      },
    },
    schemas: {
      ActivityStatus: {
        type: 'string',
        enum: ['Initiated', 'inProcess', 'finished'],
        example: 'Initiated',
      },
      Activity: {
        type: 'object',
        required: ['id', 'userId', 'activity', 'status', 'date'],
        properties: {
          id: {
            type: 'integer',
            readOnly: true,
            description: 'Id autoincremental generado por la base de datos',
            example: 1,
          },
          userId: {
            type: 'integer',
            minimum: 1,
            example: 1,
          },
          activity: {
            type: 'string',
            minLength: 3,
            maxLength: 255,
            example: 'Login del usuario',
          },
          status: {
            $ref: '#/components/schemas/ActivityStatus',
          },
          date: {
            type: 'string',
            format: 'date-time',
            readOnly: true,
            example: '2026-06-25T16:36:47.060Z',
          },
        },
      },
      CreateActivityRequest: {
        type: 'object',
        required: ['userId', 'activity'],
        properties: {
          userId: {
            type: 'integer',
            minimum: 1,
            example: 1,
          },
          activity: {
            type: 'string',
            minLength: 3,
            maxLength: 255,
            example: 'Login del usuario',
          },
          status: {
            $ref: '#/components/schemas/ActivityStatus',
          },
          date: {
            type: 'string',
            format: 'date-time',
            example: '2026-06-25T16:36:47.060Z',
          },
        },
      },
      UpdateActivityRequest: {
        type: 'object',
        required: ['userId', 'activity', 'status'],
        properties: {
          userId: {
            type: 'integer',
            minimum: 1,
            example: 1,
          },
          activity: {
            type: 'string',
            minLength: 3,
            maxLength: 255,
            example: 'Login del usuario actualizado',
          },
          status: {
            $ref: '#/components/schemas/ActivityStatus',
          },
          date: {
            type: 'string',
            format: 'date-time',
            example: '2026-06-25T16:36:47.060Z',
          },
        },
      },
      UpdateActivityStatusRequest: {
        type: 'object',
        required: ['status'],
        properties: {
          status: {
            $ref: '#/components/schemas/ActivityStatus',
          },
        },
      },
      HealthResponse: {
        type: 'object',
        required: ['status'],
        properties: {
          status: {
            type: 'string',
            example: 'ok',
          },
        },
      },
      ErrorResponse: {
        type: 'object',
        required: ['message'],
        properties: {
          message: {
            type: 'string',
            example: 'Actividad no encontrada',
          },
        },
      },
      ValidationErrorResponse: {
        type: 'object',
        required: ['message', 'issues'],
        properties: {
          message: {
            type: 'string',
            example: 'Datos inválidos',
          },
          issues: {
            type: 'array',
            items: {
              type: 'object',
              additionalProperties: true,
            },
          },
        },
      },
    },
  },
} as const;

export const swaggerHtml = `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Activity Exam API Docs</title>
    <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
    <style>
      body {
        margin: 0;
        background: #ffffff;
      }
    </style>
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
    <script>
      window.onload = () => {
        window.ui = SwaggerUIBundle({
          url: '/api-docs.json',
          dom_id: '#swagger-ui',
          deepLinking: true,
          docExpansion: 'none',
          defaultModelsExpandDepth: 1,
          operationsSorter: (left, right) => {
            const order = { post: 1, get: 2, put: 3, patch: 4, delete: 5 };
            return order[left.get('method')] - order[right.get('method')];
          },
          presets: [SwaggerUIBundle.presets.apis],
          layout: 'BaseLayout'
        });
      };
    </script>
  </body>
</html>`;
