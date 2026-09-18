export const config = {
  // Server
  port: parseInt(process.env.PORT || '3001', 10),
  host: process.env.HOST || '0.0.0.0',

  // Authentication (optional - if not set, no auth required)
  apiToken: process.env.API_TOKEN,

  // Android (optional - default device for Docker/remote ADB)
  androidAdbHost: process.env.ANDROID_ADB_HOST,
};
