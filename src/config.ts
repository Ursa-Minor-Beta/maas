// Add ANDROID_HOME to PATH if set
const androidHome = process.env.ANDROID_HOME;
if (androidHome) {
  const platformTools = `${androidHome}/platform-tools`;
  const emulator = `${androidHome}/emulator`;
  process.env.PATH = `${process.env.PATH}:${platformTools}:${emulator}`;
}

export const config = {
  // Server
  port: parseInt(process.env.PORT || '3001', 10),
  host: process.env.HOST || '0.0.0.0',

  // Authentication (optional - if not set, no auth required)
  apiToken: process.env.API_TOKEN,

  // Max time a single program command may run before it is marked failed
  commandTimeoutMs: parseInt(process.env.COMMAND_TIMEOUT_MS || '30000', 10),

  // Android (optional - default device for Docker/remote ADB)
  androidAdbHost: process.env.ANDROID_ADB_HOST,
  androidHome,
};
