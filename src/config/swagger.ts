import swaggerJsdoc from 'swagger-jsdoc';
import { env } from './env';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Roles Service API',
      version: '1.0.0',
      description: 'Microservice for managing role definitions and validation',
    },
    servers: [
      {
        url: `http://localhost:${env.PORT}`,
        description: 'Local Development Server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
        internalSecret: {
          type: 'apiKey',
          in: 'header',
          name: 'x-internal-secret',
          description: 'Secret for internal service-to-service calls',
        },
      },
      schemas: {
        RoleResponse: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            description: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        CreateRoleRequest: {
          type: 'object',
          required: ['name', 'description'],
          properties: {
            name: { type: 'string', pattern: '^[a-z]+$', minLength: 2 },
            description: { type: 'string', minLength: 1 },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            error: { type: 'string' },
            details: { type: 'object' },
          },
        },
      },
    },
  },
  apis: ['./src/routes/*.ts', './src/app.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
