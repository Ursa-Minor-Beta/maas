import type { Command, Session } from '../types/index.js';
import { createAgentDeviceClient } from 'agent-device';
import { readFile, unlink } from 'fs/promises';

type AgentDeviceClient = ReturnType<typeof createAgentDeviceClient>;

type ElementTarget = { text?: string; ref?: string; x?: number; y?: number };

function toSelector(text: string): string {
  return `text="${text.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

// The public API takes `target: {text|ref|x,y}` and `timeout`/`duration` (see /commands),
// but agent-device reads `target` as the device to run on, so it must never be passed through
function normalizeParams(action: string, params: Record<string, unknown>): Record<string, unknown> {
  const { target, timeout, duration, ...rest } = params as Record<string, unknown> & {
    target?: ElementTarget;
    timeout?: number;
    duration?: number;
  };
  const out: Record<string, unknown> = { ...rest };

  if (timeout !== undefined && out.timeoutMs === undefined) out.timeoutMs = timeout;
  if (duration !== undefined && out.durationMs === undefined) out.durationMs = duration;

  if (!target || typeof target !== 'object') return out;

  if (action === 'wait') {
    if (target.ref) out.ref = target.ref;
    else if (target.text) out.text = target.text;
  } 
  else if (action === 'find') {
    if (target.text) {
      out.locator = 'text';
      out.query = target.text;
    }
  } 
  else if (target.ref) {
    out.ref = target.ref;
  } 
  else if (target.text) {
    out.selector = toSelector(target.text);
  } 
  else if (target.x !== undefined && target.y !== undefined) {
    out.x = target.x;
    out.y = target.y;
  }

  return out;
}

export async function executeAction(
  client: AgentDeviceClient,
  command: Command,
  platform?: Session['platform']
): Promise<unknown> {
  const { action } = command;
  const params = normalizeParams(action, (command.params ?? {}) as Record<string, unknown>);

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
    case 'open': {
      // agent-device ignores `url` without `app`, and a URL passed as the app leaves no app
      // bound to the session (snapshot then fails), so open bare URLs in the platform browser
      const { app, url, ...rest } = params as { app?: string; url?: string };
      const browser = platform === 'android' ? 'com.android.chrome' : 'com.apple.mobilesafari';
      const openParams = { app: app ?? (url ? browser : undefined), url, ...rest };
      return await client.apps.open(openParams as Parameters<typeof client.apps.open>[0]);
    }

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
