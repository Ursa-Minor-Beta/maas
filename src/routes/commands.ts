import type { FastifyInstance } from 'fastify';

// Command definitions with examples
const commandDefinitions = [
  {
    action: 'tap',
    aliases: ['click'],
    description: 'Tap/click an element on screen',
    params: {
      target: {
        type: 'object',
        description: 'Element selector',
        properties: {
          text: { type: 'string', description: 'Find by visible text' },
          ref: { type: 'string', description: 'Element reference from snapshot (e.g., @e1)' },
        },
      },
    },
    examples: [
      { action: 'tap', params: { target: { text: 'Login' } } },
      { action: 'tap', params: { target: { ref: '@e1' } } },
    ],
  },
  {
    action: 'type',
    description: 'Type text using keyboard (keystroke by keystroke)',
    params: {
      text: { type: 'string', description: 'Text to type', required: true },
    },
    examples: [
      { action: 'type', params: { text: 'Hello World' } },
    ],
  },
  {
    action: 'fill',
    description: 'Fill an input field with text (faster than type)',
    params: {
      target: { type: 'object', description: 'Element selector', required: true },
      text: { type: 'string', description: 'Text to fill', required: true },
    },
    examples: [
      { action: 'fill', params: { target: { text: 'Email' }, text: 'user@example.com' } },
      { action: 'fill', params: { target: { text: 'Password' }, text: 'secret123' } },
    ],
  },
  {
    action: 'swipe',
    description: 'Swipe gesture on screen',
    params: {
      direction: { type: 'string', enum: ['up', 'down', 'left', 'right'], required: true },
      startX: { type: 'number', description: 'Start X coordinate (optional)' },
      startY: { type: 'number', description: 'Start Y coordinate (optional)' },
    },
    examples: [
      { action: 'swipe', params: { direction: 'up' } },
      { action: 'swipe', params: { direction: 'left' } },
    ],
  },
  {
    action: 'scroll',
    description: 'Scroll within a container',
    params: {
      direction: { type: 'string', enum: ['up', 'down', 'left', 'right'], required: true },
      target: { type: 'object', description: 'Scroll container (optional)' },
    },
    examples: [
      { action: 'scroll', params: { direction: 'down' } },
      { action: 'scroll', params: { direction: 'up', target: { text: 'List' } } },
    ],
  },
  {
    action: 'snapshot',
    description: 'Get UI accessibility tree (element hierarchy)',
    params: {},
    examples: [
      { action: 'snapshot', params: {} },
    ],
    returns: {
      nodes: 'Array of UI elements with refs, text, type, bounds',
      appName: 'Current app name',
      appBundleId: 'App bundle identifier',
    },
  },
  {
    action: 'screenshot',
    description: 'Capture screen image',
    params: {},
    examples: [
      { action: 'screenshot', params: {} },
    ],
    returns: {
      image: 'Base64 encoded image',
    },
  },
  {
    action: 'back',
    description: 'Press back/navigation button',
    params: {},
    examples: [
      { action: 'back', params: {} },
    ],
  },
  {
    action: 'home',
    description: 'Press home button',
    params: {},
    examples: [
      { action: 'home', params: {} },
    ],
  },
  {
    action: 'open',
    aliases: ['launchApp'],
    description: 'Open/launch an application or URL (session must already be open, so pass app or url)',
    params: {
      app: { type: 'string', description: 'App bundle ID or name' },
      url: { type: 'string', description: 'URL to open (e.g. in Safari / Chrome)' },
      platform: { type: 'string', enum: ['ios', 'android'] },
    },
    examples: [
      { action: 'open', params: { app: 'com.example.app' } },
      { action: 'open', params: { url: 'https://example.com' } },
    ],
  },
  {
    action: 'find',
    description: 'Find element(s) matching selector',
    params: {
      target: { type: 'object', description: 'Element selector', required: true },
    },
    examples: [
      { action: 'find', params: { target: { text: 'Submit' } } },
    ],
    returns: {
      matches: 'Array of matching elements with refs',
    },
  },
  {
    action: 'wait',
    description: 'Wait for element to appear',
    params: {
      target: { type: 'object', description: 'Element selector', required: true },
      timeout: { type: 'number', description: 'Timeout in ms (default: 5000)' },
    },
    examples: [
      { action: 'wait', params: { target: { text: 'Welcome' } } },
      { action: 'wait', params: { target: { text: 'Loading' }, timeout: 10000 } },
    ],
  },
  {
    action: 'press',
    description: 'Press a keyboard key',
    params: {
      key: { type: 'string', description: 'Key name (enter, tab, escape, etc.)', required: true },
    },
    examples: [
      { action: 'press', params: { key: 'enter' } },
      { action: 'press', params: { key: 'tab' } },
    ],
  },
  {
    action: 'longPress',
    description: 'Long press on element',
    params: {
      target: { type: 'object', description: 'Element selector', required: true },
      duration: { type: 'number', description: 'Duration in ms (optional)' },
    },
    examples: [
      { action: 'longPress', params: { target: { text: 'Item' } } },
      { action: 'longPress', params: { target: { ref: '@e1' }, duration: 2000 } },
    ],
  },
];

// Example programs (common flows)
const examplePrograms = [
  {
    name: 'Login Flow',
    description: 'Standard login with email and password',
    program: {
      commands: [
        { action: 'tap', params: { target: { text: 'Email' } } },
        { action: 'fill', params: { target: { text: 'Email' }, text: 'user@example.com' } },
        { action: 'tap', params: { target: { text: 'Password' } } },
        { action: 'fill', params: { target: { text: 'Password' }, text: 'password123' } },
        { action: 'tap', params: { target: { text: 'Login' } } },
        { action: 'wait', params: { target: { text: 'Welcome' }, timeout: 5000 } },
        { action: 'snapshot', params: {} },
      ],
    },
  },
  {
    name: 'Search and Open Results',
    description: 'Search for items and open first N results',
    program: {
      commands: [
        { action: 'tap', params: { target: { text: 'Search' } } },
        { action: 'fill', params: { target: { text: 'Search' }, text: 'wireless headphones' } },
        { action: 'press', params: { key: 'enter' } },
        { action: 'wait', params: { target: { text: 'Results' }, timeout: 5000 } },
        { action: 'snapshot', params: {} },
      ],
    },
  },
  {
    name: 'Scroll and Screenshot',
    description: 'Scroll through content and capture screenshots',
    program: {
      commands: [
        { action: 'screenshot', params: {} },
        { action: 'scroll', params: { direction: 'down' } },
        { action: 'screenshot', params: {} },
        { action: 'scroll', params: { direction: 'down' } },
        { action: 'screenshot', params: {} },
      ],
    },
  },
];

export async function commandRoutes(app: FastifyInstance) {
  // Get all command definitions
  app.get('/commands', {
    schema: {
      tags: ['commands'],
      summary: 'Get all available command definitions with examples',
      response: {
        200: {
          type: 'object',
          properties: {
            commands: { type: 'array' },
            examplePrograms: { type: 'array' },
          },
        },
      },
    },
  }, async () => {
    return {
      commands: commandDefinitions,
      examplePrograms,
    };
  });

  // Get single command definition
  app.get<{ Params: { action: string } }>('/commands/:action', {
    schema: {
      tags: ['commands'],
      summary: 'Get specific command definition',
      params: {
        type: 'object',
        properties: {
          action: { type: 'string' },
        },
      },
      response: {
        200: { type: 'object' },
      },
    },
  }, async (request, reply) => {
    const { action } = request.params;
    const command = commandDefinitions.find(
      (c) => c.action === action || c.aliases?.includes(action)
    );

    if (!command) {
      reply.code(404).send(`Command '${action}' not found`);
      return;
    }

    return command;
  });
}
