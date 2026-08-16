import dotenv from 'dotenv';
dotenv.config();
const required = ['MONGO_URI','JWT_ACCESS_SECRET','JWT_REFRESH_SECRET'];
for (const key of required) if (!process.env[key]) throw new Error(`Missing environment variable: ${key}`);
if (process.env.JWT_ACCESS_SECRET.length < 32 || process.env.JWT_REFRESH_SECRET.length < 32) throw new Error('JWT secrets must be at least 32 characters long');
export const env = {
  nodeEnv: process.env.NODE_ENV || 'development', port: Number(process.env.PORT || 5000), mongoUri: process.env.MONGO_URI,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173', accessSecret: process.env.JWT_ACCESS_SECRET,
  refreshSecret: process.env.JWT_REFRESH_SECRET, accessExpires: process.env.ACCESS_TOKEN_EXPIRES || '15m',
  refreshExpires: process.env.REFRESH_TOKEN_EXPIRES || '7d', cookieSecure: process.env.COOKIE_SECURE === 'true',
  maxFileSize: Number(process.env.MAX_FILE_SIZE_MB || 10) * 1024 * 1024,
  youtubeApiKey: process.env.YOUTUBE_API_KEY || ''
};
