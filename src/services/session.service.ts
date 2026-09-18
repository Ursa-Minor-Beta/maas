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
  const client = createAgentDeviceClient({
    lockPlatform: request.platform,
  });

  // Open app/device connection
  // Use request device, fallback to env var for Docker/remote ADB
  const device = request.device ?? config.androidAdbHost;
  await client.apps.open({
    platform: request.platform,
    device,
  });

  const session: Session = {
    id: randomUUID(),
    platform: request.platform,
    device: request.device,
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
