import Fastify from 'fastify';
import cors from '@fastify/cors';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { sessionRoutes } from './routes/sessions.js';
import { commandRoutes } from './routes/commands.js';
import { closeAllSessions } from './services/session.service.js';

const PORT = parseInt(process.env.PORT || '3001', 10);
const HOST = process.env.HOST || '0.0.0.0';
const API_TOKEN = process.env.API_TOKEN;

const app = Fastify({
  logger: true,
});

async function start() {
  // Swagger
  await app.register(swagger, {
    openapi: {
      info: {
        title: 'MAAS API',
        description: 'Mobile device automation server wrapping agent-device',
        version: '0.1.0',
      },
      servers: [
        {
          url: `http://${HOST}:${PORT}`,
          description: 'Development server',
        },
      ],
      tags: [
        { name: 'system', description: 'Health and info endpoints' },
        { name: 'sessions', description: 'Device session management' },
        { name: 'commands', description: 'Command execution' },
      ],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
          },
        },
      },
    },
  });

  // Auth middleware for protected routes
  app.addHook('onRequest', async (request, reply) => {
    // Skip auth for public routes
    const publicPaths = ['/', '/health', '/docs', '/docs/', '/commands'];
    const isPublic = publicPaths.some( p => request.url === p );

    if (isPublic) return;

    // Skip auth if no token configured
    if (!API_TOKEN) return;

    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      reply.code(401).send('Unauthorized');
      return;
    }

    const token = authHeader.slice(7);
    if (token !== API_TOKEN) {
      reply.code(401).send('Unauthorized');
      return;
    }
  });

  await app.register(swaggerUi, {
    routePrefix: '/docs',
    uiConfig: {
      docExpansion: 'list',
      deepLinking: true,
    },
  });

  // CORS
  await app.register(cors, {
    origin: true,
  });

  // Health check
  app.get('/health', {
    schema: {
      tags: ['system'],
      summary: 'Health check',
      response: {
        200: {
          type: 'object',
          properties: {
            status: { type: 'string' },
            timestamp: { type: 'string' },
          },
        },
      },
    },
  }, async () => ({
    status: 'ok',
    timestamp: new Date().toISOString(),
  }));

  // API info
  app.get('/', {
    schema: {
      tags: ['system'],
      summary: 'API information',
      response: {
        200: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            version: { type: 'string' },
            docs: { type: 'string' },
          },
        },
      },
    },
  }, async () => ({
    name: 'MAAS',
    version: '0.1.0',
    docs: '/docs',
  }));

  // Routes
  await app.register(sessionRoutes);
  await app.register(commandRoutes);

  // Start server
  await app.listen({ port: PORT, host: HOST });

  console.log(`MAAS running at http://${HOST}:${PORT}`);

  // Graceful shutdown
  const shutdown = async (signal: string) => {
    console.log(`\nReceived ${signal}, shutting down...`);
    await closeAllSessions();
    await app.close();
    process.exit(0);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
