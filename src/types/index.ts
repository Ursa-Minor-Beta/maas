// Session types
export type Platform = 'ios' | 'android';
export type SessionStatus = 'ready' | 'busy' | 'disconnected';

export interface Session {
  id: string;
  platform: Platform;
  device?: string;
  session?: string; // Session name used by agent-device
  status: SessionStatus;
  createdAt: Date;
  lastActivity: Date;
  timeout?: number; // Inactivity timeout in seconds (undefined = no timeout)
}

export interface CreateSessionRequest {
  platform: Platform;
  device?: string;
  session?: string; // Session name - allows multiple concurrent sessions
  timeout?: number; // Inactivity timeout in seconds (undefined = no timeout)
}

// Command types
export interface Command {
  action: string;
  params?: Record<string, unknown>;
}

export interface CommandResult {
  index: number;
  action: string;
  status: 'success' | 'failed';
  result?: unknown;
  error?: string;
  duration: number;
}

// Program types
export interface ProgramRequest {
  commands: Command[];
}

export interface ProgramResult {
  success: boolean;
  results: CommandResult[];
  totalDuration: number;
  error?: string;
}

// API response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
