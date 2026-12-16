import dotenv from 'dotenv';

dotenv.config();

const DEFAULT_JWT_SECRET = 'change_this_jwt_secret_in_production';
const nodeEnv = process.env.NODE_ENV || 'development';
const jwtSecret = process.env.JWT_SECRET || DEFAULT_JWT_SECRET;
const parsedPort = parseInt(process.env.PORT || '5000', 10);

if (Number.isNaN(parsedPort) || parsedPort <= 0) {
  throw new Error('Invalid PORT environment variable');
}

if (nodeEnv === 'production' && (!process.env.JWT_SECRET || jwtSecret === DEFAULT_JWT_SECRET || jwtSecret.length < 16)) {
  throw new Error('JWT_SECRET must be set to a strong secret (at least 16 characters) in production');
}

export const env = {
  port: parsedPort,
  nodeEnv,
  databaseUrl: process.env.DATABASE_URL || 'file:./dev.db',
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
  rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
};
