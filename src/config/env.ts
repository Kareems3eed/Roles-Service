import dotenv from 'dotenv';

dotenv.config();

/**
 * @description Validates and exports environment variables
 */
export const env = {
  PORT: process.env.PORT || '3003',
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/roles-service',
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET!,
  INTERNAL_SECRET: process.env.INTERNAL_SECRET!,
};

const required = ['JWT_ACCESS_SECRET', 'INTERNAL_SECRET'];

for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}
