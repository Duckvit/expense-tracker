import { defineConfig } from 'drizzle-kit';
import { existsSync } from 'node:fs';

if (existsSync('../.env')) process.loadEnvFile('../.env');
const url = process.env['DATABASE_URL'];

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema.ts',
  out: './drizzle',
  ...(url ? { dbCredentials: { url } } : {}),
});
