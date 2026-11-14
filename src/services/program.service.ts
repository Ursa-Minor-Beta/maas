import type { ProgramRequest, ProgramResult, CommandResult } from '../types/index.js';
import { getSession, getSessionClient, updateSessionStatus } from './session.service.js';
import { executeAction } from './command.service.js';
import { config } from '../config.js';

// agent-device calls can hang (e.g. Safari never settling), so cap each command
function withTimeout<T>(promise: Promise<T>, ms: number, action: string): Promise<T> {
  let timer: NodeJS.Timeout;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`Command '${action}' timed out after ${ms}ms`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

export async function executeProgram(
  sessionId: string,
  program: ProgramRequest
): Promise<ProgramResult> {
  const client = getSessionClient(sessionId);

  if (!client) {
    return {
      success: false,
      results: [],
      totalDuration: 0,
      error: 'Session not found',
    };
  }

  const results: CommandResult[] = [];
  const startTime = Date.now();

  updateSessionStatus(sessionId, 'busy');

  try {
    for (let i = 0; i < program.commands.length; i++) {
      const command = program.commands[i];
      const cmdStartTime = Date.now();

      try {
        const result = await withTimeout(
          executeAction(client, command, getSession(sessionId)?.platform),
          config.commandTimeoutMs,
          command.action
        );

        results.push({
          index: i,
          action: command.action,
          status: 'success',
          result,
          duration: Date.now() - cmdStartTime,
        });
      } 
      catch (error) {
        const errorResult: CommandResult = {
          index: i,
          action: command.action,
          status: 'failed',
          error: error instanceof Error ? error.message : String(error),
          duration: Date.now() - cmdStartTime,
        };

        results.push(errorResult);
      }
    }

    const hasFailures = results.some((r) => r.status === 'failed');

    return {
      success: !hasFailures,
      results,
      totalDuration: Date.now() - startTime,
    };
  } 
  finally {
    updateSessionStatus(sessionId, 'ready');
  }
}
