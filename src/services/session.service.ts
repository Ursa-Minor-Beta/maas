import { randomUUID } from 'crypto';
import type { Session, CreateSessionRequest } from '../types/index.js';
import { createAgentDeviceClient } from 'agent-device';
import { config } from '../config.js';

// Get the return type of createAgentDeviceClient
type AgentDeviceClient = ReturnType<typeof createAgentDeviceClient>;

interface SessionEntry {
  session: Session;
  client: AgentDeviceClient;
}

// In-memory session storage
const sessions = new Map<string, SessionEntry>();

export async function createSession(request: CreateSessionRequest): Promise<Session> {
  const device = request.device ?? config.androidAdbHost;

  // Use provided session name or generate one from UUID
  const sessionName = request.session ?? `maas-${randomUUID().slice(0, 8)}`;

  const client = createAgentDeviceClient({
    lockPlatform: request.platform,
    session: sessionName,
  });

  try {
    // If device looks like an ADB address (contains : or is IP-like), don't pass it
    // Let agent-device auto-detect - ADB connect already happened in entrypoint
    const deviceParam = device && !device.includes(':') ? device : undefined;

    await client.apps.open({
      platform: request.platform,
      device: deviceParam,
    });
  } catch (error) {
    console.error('[session] Failed to open connection:', error);
    throw error;
  }

  const session: Session = {
    id: randomUUID(),
    platform: request.platform,
    device,
    session: sessionName,
    status: 'ready',
    createdAt: new Date(),
  };

  sessions.set(session.id, { session, client });

  return session;
}

export function listSessions(): Session[] {
  return Array.from(sessions.values()).map((entry) => entry.session);
}

export function getSession(id: string): Session | undefined {
  return sessions.get(id)?.session;
}

export function getSessionClient(id: string): AgentDeviceClient | undefined {
  return sessions.get(id)?.client;
}

export function updateSessionStatus(id: string, status: Session['status']): void {
  const entry = sessions.get(id);
  if (entry) {
    entry.session.status = status;
  }
}

export async function closeSession(id: string): Promise<boolean> {
  const entry = sessions.get(id);
  if (!entry) {
    return false;
  }

  try {
    await entry.client.sessions.close();
  } catch {
    // Ignore disconnect errors
  }

  sessions.delete(id);
  return true;
}

export async function closeAllSessions(): Promise<void> {
  for (const id of sessions.keys()) {
    await closeSession(id);
  }
}

export async function listDevices() {
  const client = createAgentDeviceClient({
    session: `maas-devices-${Date.now()}`,
  });

  try {
    const allDevices = await client.devices.list();

    // Group devices by platform
    const ios = allDevices.filter((d) => d.platform === 'ios');
    const android = allDevices.filter((d) => d.platform === 'android');

    return { ios, android };
  } finally {
    try {
      await client.sessions.close();
    } catch {
      // Ignore cleanup errors
    }
  }
}
