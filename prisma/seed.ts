// Datos iniciales: configuración del asistente y cuentas de demostración.
// Las contraseñas NO están en el repositorio: se leen de SEED_ADMIN_PASSWORD / SEED_USER_PASSWORD.
// Uso: npm run db:seed
import { config } from "dotenv";
config({ path: [".env.local", ".env"], quiet: true });

import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { DEFAULT_MODEL, DEFAULT_SYSTEM_PROMPT } from "../src/lib/ai/prompts";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: `${process.env.DATABASE_URL}` }) });

async function upsertUser(email: string | undefined, password: string | undefined, name: string, role: "ADMIN" | "USER") {
  if (!email || !password) {
    console.log(`- ${role}: omitido (define SEED_${role}_EMAIL y SEED_${role}_PASSWORD)`);
    return;
  }
  const hash = await bcrypt.hash(password, 10);
  await prisma.user.upsert({
    where: { email: email.toLowerCase() },
    create: { email: email.toLowerCase(), name, password: hash, role },
    update: { password: hash, role },
  });
  console.log(`- ${role}: ${email}`);
}

async function main() {
  await prisma.assistantConfig.upsert({
    where: { id: 1 },
    create: { id: 1, systemPrompt: DEFAULT_SYSTEM_PROMPT, model: DEFAULT_MODEL, temperature: 0.7, maxTokens: 1500 },
    update: {},
  });
  console.log("- Configuración del asistente lista");
  await upsertUser(process.env.SEED_ADMIN_EMAIL, process.env.SEED_ADMIN_PASSWORD, "Admin Sazón", "ADMIN");
  await upsertUser(process.env.SEED_USER_EMAIL, process.env.SEED_USER_PASSWORD, "Laura Demo", "USER");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
