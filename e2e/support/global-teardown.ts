// Borra los usuarios creados por las pruebas (sus conversaciones, mensajes y planes se
// eliminan en cascada). No toca las cuentas demo ni las de usuarios reales.
import pg from "pg";

export default async function globalTeardown() {
  if (!process.env.DATABASE_URL) return;
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    const { rowCount } = await client.query(`DELETE FROM "User" WHERE email LIKE 'e2e-%@sazon.app'`);
    console.log(`\n[teardown] ${rowCount} usuarios de prueba eliminados`);
  } finally {
    await client.end();
  }
}
