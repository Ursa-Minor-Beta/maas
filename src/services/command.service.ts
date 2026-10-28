import type { Command } from '../types/index.js';
import { createAgentDeviceClient } from 'agent-device';
import { readFile, unlink } from 'fs/promises';

type AgentDeviceClient = ReturnType<typeof createAgentDeviceClient>;

export async function executeAction(
  client: AgentDeviceClient,
  command: Command
): Promise<unknown> {
  const { action, params = {} } = command;

  switch (action) {
    case 'tap':
    case 'click':
      return await client.interactions.click(params as Parameters<typeof client.interactions.click>[0]);

    case 'type':
      return await client.interactions.type(params as Parameters<typeof client.interactions.type>[0]);

    case 'fill':
      return await client.interactions.fill(params as Parameters<typeof client.interactions.fill>[0]);

    case 'swipe':
      return await client.interactions.swipe(params as Parameters<typeof client.interactions.swipe>[0]);

    case 'scroll':
      return await client.interactions.scroll(params as Parameters<typeof client.interactions.scroll>[0]);

    case 'snapshot':
      return await client.capture.snapshot(params);

    case 'screenshot': {
      const screenshotResult = await client.capture.screenshot(params) as { path: string; width: number; height: number };
      const imageBuffer = await readFile(screenshotResult.path);
      await unlink(screenshotResult.path);
      const base64Image = imageBuffer.toString('base64');
      return {
        image: base64Image,
        width: screenshotResult.width,
        height: screenshotResult.height,
      };
    }

    case 'back':
      return await client.command.back(params);

    case 'home':
      return await client.command.home(params);

    case 'launchApp':
    case 'open':
      return await client.apps.open(params as Parameters<typeof client.apps.open>[0]);

    case 'find':
      return await client.interactions.find(params as Parameters<typeof client.interactions.find>[0]);

    case 'wait':
      return await client.command.wait(params as Parameters<typeof client.command.wait>[0]);

    case 'press':
      return await client.interactions.press(params as Parameters<typeof client.interactions.press>[0]);

    case 'longPress':
      return await client.interactions.longPress(params as Parameters<typeof client.interactions.longPress>[0]);

    default:
      throw new Error(`Unknown action: ${action}`);
  }
}
