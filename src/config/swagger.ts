import { env } from './env';

export const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Express MVC Prisma API',
    version: '1.0.0',
    description: 'Production-ready Express + TypeScript + Prisma MVC API with JWT Auth, RBAC Levels, and User Management',
  },
  servers: [
    {
      url: `http://localhost:${env.port}`,
      description: 'Local server',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      RegisterInput: {
        type: 'object',
        required: ['name', 'email', 'password'],
        properties: {
          name: { type: 'string', example: 'John Doe' },
          email: { type: 'string', format: 'email', example: 'john@example.com' },
          password: { type: 'string', minLength: 6, example: 'Password@123' },
        },
      },
      LoginInput: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'admin@example.com' },
          password: { type: 'string', example: 'Password@123' },
        },
      },
      ChangePasswordInput: {
        type: 'object',
        required: ['currentPassword', 'newPassword'],
        properties: {
          currentPassword: { type: 'string', example: 'Password@123' },
          newPassword: { type: 'string', minLength: 6, example: 'NewPassword@123' },
        },
      },
      LevelInput: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string', example: 'EDITOR' },
          description: { type: 'string', example: 'Can edit content' },
          isActive: { type: 'boolean', example: true },
        },
      },
      UserCreateInput: {
        type: 'object',
        required: ['name', 'email', 'password'],
        properties: {
          name: { type: 'string', example: 'Jane Doe' },
          email: { type: 'string', format: 'email', example: 'jane@example.com' },
          password: { type: 'string', minLength: 6, example: 'Password@123' },
          levelId: { type: 'integer', nullable: true, example: 2 },
          isActive: { type: 'boolean', example: true },
        },
      },
      UserUpdateInput: {
        type: 'object',
        properties: {
          name: { type: 'string', example: 'Jane Updated' },
          email: { type: 'string', format: 'email', example: 'jane@example.com' },
          levelId: { type: 'integer', nullable: true, example: 2 },
          isActive: { type: 'boolean', example: true },
        },
      },
      AssignLevelInput: {
        type: 'object',
        properties: {
          levelId: { type: 'integer', nullable: true, example: 1 },
        },
      },
    },
  },
  tags: [
    { name: 'Health', description: 'Server & database health' },
    { name: 'Auth', description: 'Authentication endpoints' },
    { name: 'Levels', description: 'RBAC Level management' },
    { name: 'Users', description: 'User management' },
  ],
  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Health check',
        responses: { '200': { description: 'Service and database are UP' } },
      },
    },
    '/api/v1/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a new user',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterInput' } } },
        },
        responses: { '201': { description: 'User registered' } },
      },
    },
    '/api/v1/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login with email and password',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginInput' } } },
        },
        responses: { '200': { description: 'Login successful, returns JWT token' } },
      },
    },
    '/api/v1/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Get current logged-in user profile',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Current user profile' } },
      },
    },
    '/api/v1/auth/change-password': {
      patch: {
        tags: ['Auth'],
        summary: 'Change current user password',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ChangePasswordInput' } } },
        },
        responses: { '200': { description: 'Password changed' } },
      },
    },
    '/api/v1/levels': {
      get: {
        tags: ['Levels'],
        summary: 'List all levels',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'List of levels' } },
      },
      post: {
        tags: ['Levels'],
        summary: 'Create a level (ADMIN)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/LevelInput' } } },
        },
        responses: { '201': { description: 'Level created' } },
      },
    },
    '/api/v1/levels/{id}': {
      get: {
        tags: ['Levels'],
        summary: 'Get level by ID',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { '200': { description: 'Level details' } },
      },
      put: {
        tags: ['Levels'],
        summary: 'Update level (ADMIN)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/LevelInput' } } },
        },
        responses: { '200': { description: 'Level updated' } },
      },
      patch: {
        tags: ['Levels'],
        summary: 'Partially update level (ADMIN)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/LevelInput' } } },
        },
        responses: { '200': { description: 'Level updated' } },
      },
      delete: {
        tags: ['Levels'],
        summary: 'Delete level (ADMIN)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { '200': { description: 'Level deleted' } },
      },
    },
    '/api/v1/users': {
      get: {
        tags: ['Users'],
        summary: 'List users (ADMIN, MANAGER)',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'q', in: 'query', schema: { type: 'string' }, description: 'Search by name or email' },
          { name: 'levelId', in: 'query', schema: { type: 'integer' }, description: 'Filter by level ID' },
        ],
        responses: { '200': { description: 'List of users' } },
      },
      post: {
        tags: ['Users'],
        summary: 'Create user (ADMIN)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/UserCreateInput' } } },
        },
        responses: { '201': { description: 'User created' } },
      },
    },
    '/api/v1/users/{id}': {
      get: {
        tags: ['Users'],
        summary: 'Get user by ID (ADMIN, MANAGER)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { '200': { description: 'User details' } },
      },
      put: {
        tags: ['Users'],
        summary: 'Update user (ADMIN)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/UserUpdateInput' } } },
        },
        responses: { '200': { description: 'User updated' } },
      },
      patch: {
        tags: ['Users'],
        summary: 'Partially update user (ADMIN)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/UserUpdateInput' } } },
        },
        responses: { '200': { description: 'User updated' } },
      },
      delete: {
        tags: ['Users'],
        summary: 'Delete user (ADMIN)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { '200': { description: 'User deleted' } },
      },
    },
    '/api/v1/users/{id}/assign-level': {
      patch: {
        tags: ['Users'],
        summary: 'Assign or unassign level to user (ADMIN)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/AssignLevelInput' } } },
        },
        responses: { '200': { description: 'Level assigned' } },
      },
    },
  },
};
