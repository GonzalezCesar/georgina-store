import 'dotenv/config';
import { defineConfig } from 'prisma/config';

// Keep `prisma generate` working during installs/builds when no database URL is set.
// Commands that actually connect (migrate, seed, studio) still require DATABASE_URL.
const databaseUrl =
  process.env.DATABASE_URL ??
  'postgresql://placeholder:placeholder@localhost:5432/placeholder';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: databaseUrl,
  },
});
