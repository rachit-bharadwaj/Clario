import { registerAs } from '@nestjs/config';

export const appConfig = registerAs('app', () => ({
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3001', 10),
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
}));

export const databaseConfig = registerAs('database', () => ({
  postgresUrl:
    process.env.DATABASE_URL ||
    'postgresql://clario:clario@localhost:5432/clario',
  mongodbUri:
    process.env.MONGODB_URI ||
    'mongodb://clario:clario@localhost:27017/clario?authSource=admin',
}));

export const authConfig = registerAs('auth', () => ({
  jwtSecret: process.env.JWT_SECRET || 'clario-dev-secret-change-in-production',
  jwtExpiration: process.env.JWT_EXPIRATION || '7d',
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID || '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    callbackUrl:
      process.env.GOOGLE_CALLBACK_URL ||
      'http://localhost:3001/api/auth/google/callback',
  },
  github: {
    clientId: process.env.GITHUB_CLIENT_ID || '',
    clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
    callbackUrl:
      process.env.GITHUB_CALLBACK_URL ||
      'http://localhost:3001/api/auth/github/callback',
  },
}));

export const storageConfig = registerAs('storage', () => ({
  endpoint: process.env.S3_ENDPOINT || 'http://localhost:9000',
  accessKey: process.env.S3_ACCESS_KEY || 'minioadmin',
  secretKey: process.env.S3_SECRET_KEY || 'minioadmin',
  region: process.env.S3_REGION || 'us-east-1',
  forcePathStyle: process.env.S3_FORCE_PATH_STYLE !== 'false',
  buckets: {
    artifacts: process.env.S3_BUCKET_ARTIFACTS || 'original-artifacts',
    derived: process.env.S3_BUCKET_DERIVED || 'derived-artifacts',
    signals: process.env.S3_BUCKET_SIGNALS || 'signal-data',
    thumbnails: process.env.S3_BUCKET_THUMBNAILS || 'thumbnails',
  },
}));
