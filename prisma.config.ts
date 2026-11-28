// Configuración de la CLI de Prisma 7 (migraciones y seed).
// La CLI usa DIRECT_URL: en Supabase las migraciones van por la conexión directa
// (o Session pooler), no por el Transaction pooler que usa la aplicación (DATABASE_URL).
import { config } from "dotenv";

// Variables locales en .env.local (como Next.js) y, si existe, .env.
config({ path: [".env.local", ".env"], quiet: true });
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env["DIRECT_URL"],
  },
});
