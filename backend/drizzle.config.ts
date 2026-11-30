import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/database/postgres/schema/index.ts',
  out: './src/database/postgres/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url:
      process.env.DATABASE_URL ||
      'postgresql://clario:clario@localhost:5432/clario',
  },
});
