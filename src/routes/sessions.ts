import type { FastifyInstance } from 'fastify';
import type { CreateSessionRequest, Command, ProgramRequest } from '../types/index.js';
import {
  createSession,
  listSessions,
  getSession,
  closeSession,
  listDevices,
} from '../services/session.service.js';
import { executeCommand } from '../services/command.service.js';
import { executeProgram } from '../services/program.service.js';

// Shared schemas
const sessionSchema = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    platform: { type: 'string', enum: ['ios', 'android'] },
    device: { type: 'string' },
    session: { type: 'string', description: 'Session name used by agent-device' },
    status: { type: 'string', enum: ['ready', 'busy', 'disconnected'] },
    createdAt: { type: 'string', format: 'date-time' },
    lastActivity: { type: 'string', format: 'date-time' },
    timeout: { type: 'number', description: 'Inactivity timeout in seconds' },
  },
} as const;

const commandSchema = {
  type: 'object',
  required: ['action'],
  properties: {
    action: { type: 'string' },
    params: { type: 'object', additionalProperties: true },
  },
} as const;

const commandResultSchema = {
  type: 'object',
  properties: {
    index: { type: 'number' },
    action: { type: 'string' },
    status: { type: 'string', enum: ['success', 'failed'] },
    result: {},
    error: { type: 'string' },
    duration: { type: 'number' },
  },
} as const;

// Security schema for protected routes
const securitySchema = [{ bearerAuth: [] }];

export async function sessionRoutes(app: FastifyInstance) {
  // List available devices
  const deviceSchema = {
    type: 'object',
    properties: {
      id: { type: 'string' },
      name: { type: 'string' },
      platform: { type: 'string', enum: ['ios', 'android'] },
      kind: { type: 'string', enum: ['simulator', 'emulator', 'physical'] },
      target: { type: 'string' },
      booted: { type: 'boolean' },
    },
  } as const;

  app.get('/devices', {
    schema: {
      tags: ['sessions'],
      summary: 'List available devices',
      description: 'Returns all connected/available devices and emulators grouped by platform',
      response: {
        200: {
          type: 'object',
          properties: {
            ios: { type: 'array', items: deviceSchema },
            android: { type: 'array', items: deviceSchema },
          },
        },
        500: { type: 'string' },
      },
    },
  }, async (_request, reply) => {
    try {
      return await listDevices();
    } catch (error) {
      reply.code(500).send(error instanceof Error ? error.message : 'Failed to list devices');
    }
  });

  // List all sessions
  app.get('/sessions', {
    schema: {
      tags: ['sessions'],
      summary: 'List all active sessions',
      security: securitySchema,
      response: {
        200: { type: 'array', items: sessionSchema },
      },
    },
  }, async () => {
    return listSessions();
  });

  // Create session
  app.post<{ Body: CreateSessionRequest }>('/sessions', {
    schema: {
      tags: ['sessions'],
      summary: 'Create a new device session',
      security: securitySchema,
      body: {
        type: 'object',
        required: ['platform'],
        properties: {
          platform: { type: 'string', enum: ['ios', 'android'] },
          device: { type: 'string', description: 'Device ID or emulator name' },
          session: { type: 'string', description: 'Session name - allows multiple concurrent sessions. Auto-generated if not provided.' },
          timeout: { type: 'number', description: 'Inactivity timeout in seconds. Session auto-closes after this period of no activity.' },
        },
      },
      response: {
        201: sessionSchema,
      },
    },
  }, async (request, reply) => {
    try {
      const session = await createSession(request.body);
      reply.code(201);
      return session;
    } catch (error) {
      reply.code(500).send(error instanceof Error ? error.message : 'Failed to create session');
    }
  });

  // Get session
  app.get<{ Params: { id: string } }>('/sessions/:id', {
    schema: {
      tags: ['sessions'],
      summary: 'Get session by ID',
      security: securitySchema,
      params: {
        type: 'object',
        properties: {
          id: { type: 'string' },
        },
      },
      response: {
        200: sessionSchema,
      },
    },
  }, async (request, reply) => {
    const session = getSession(request.params.id);

    if (!session) {
      reply.code(404).send('Session not found');
      return;
    }

    return session;
  });

  // Close session
  app.delete<{ Params: { id: string } }>('/sessions/:id', {
    schema: {
      tags: ['sessions'],
      summary: 'Close and delete a session',
      security: securitySchema,
      params: {
        type: 'object',
        properties: {
          id: { type: 'string' },
        },
      },
      response: {
        204: { type: 'null', description: 'Session closed' },
      },
    },
  }, async (request, reply) => {
    const closed = await closeSession(request.params.id);

    if (!closed) {
      reply.code(404).send('Session not found');
      return;
    }

    reply.code(204).send();
  });

  // Execute single command
  app.post<{ Params: { id: string }; Body: Command }>('/sessions/:id/command', {
    schema: {
      tags: ['commands'],
      summary: 'Execute a single command on device',
      security: securitySchema,
      params: {
        type: 'object',
        properties: {
          id: { type: 'string' },
        },
      },
      body: commandSchema,
      response: {
        200: commandResultSchema,
      },
    },
  }, async (request, reply) => {
    const session = getSession(request.params.id);

    if (!session) {
      reply.code(404).send('Session not found');
      return;
    }

    if (session.status === 'busy') {
      reply.code(409).send('Session is busy');
      return;
    }

    return await executeCommand(request.params.id, request.body);
  });

  // Execute program (batch commands)
  app.post<{ Params: { id: string }; Body: ProgramRequest }>('/sessions/:id/program', {
    schema: {
      tags: ['commands'],
      summary: 'Execute a batch of commands (program)',
      security: securitySchema,
      params: {
        type: 'object',
        properties: {
          id: { type: 'string' },
        },
      },
      body: {
        type: 'object',
        required: ['commands'],
        properties: {
          commands: { type: 'array', items: commandSchema },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            results: { type: 'array', items: commandResultSchema },
            totalDuration: { type: 'number' },
            error: { type: 'string' },
          },
        },
      },
    },
  }, async (request, reply) => {
    const session = getSession(request.params.id);

    if (!session) {
      reply.code(404).send('Session not found');
      return;
    }

    if (session.status === 'busy') {
      reply.code(409).send('Session is busy');
      return;
    }

    return await executeProgram(request.params.id, request.body);
  });
}
