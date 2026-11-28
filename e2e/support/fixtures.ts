import { test as base, expect, type Browser, type Page, type TestInfo } from "@playwright/test";
import { AuthPage } from "../pages/AuthPage";
import { ChatPage } from "../pages/ChatPage";
import { PlannerPage } from "../pages/PlannerPage";
import { AdminPage } from "../pages/AdminPage";
import { LandingPage } from "../pages/LandingPage";

export interface TestUser {
  name: string;
  email: string;
  password: string;
}

/** Correo único por prueba; el teardown borra todos los "e2e-*@sazon.app". */
export function newTestUser(prefix = "user"): TestUser {
  const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  return { name: `E2E ${prefix} ${id}`, email: `e2e-${prefix}-${id}@sazon.app`, password: `E2e-${id}-Sazon` };
}

export function adminCredentials() {
  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!email || !password) throw new Error("Define SEED_ADMIN_EMAIL y SEED_ADMIN_PASSWORD (ver .env.example) y ejecuta npm run db:seed");
  return { email, password };
}

/** Registra un usuario en un contexto de navegador independiente (otra persona). */
export async function registerInNewContext(browser: Browser, prefix = "otro") {
  const user = newTestUser(prefix);
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto("/register");
  await page.getByLabel("Nombre").fill(user.name);
  await page.getByLabel("Correo").fill(user.email);
  await page.getByLabel("Contraseña", { exact: true }).fill(user.password);
  await page.getByLabel("Confirmar contraseña").fill(user.password);
  await page.getByRole("button", { name: "Crear cuenta" }).click();
  await expect(page).toHaveURL(/\/planner/);
  return { user, context, page };
}

/** Captura de evidencia: se adjunta al reporte HTML y se usa en el reporte Markdown. */
export async function evidence(page: Page, testInfo: TestInfo, name: string, fullPage = false) {
  const body = await page.screenshot({ fullPage });
  await testInfo.attach(`evidencia: ${name}`, { body, contentType: "image/png" });
}

type Fixtures = {
  landing: LandingPage;
  auth: AuthPage;
  chat: ChatPage;
  planner: PlannerPage;
  admin: AdminPage;
  /** Usuario nuevo registrado por la interfaz y con sesión iniciada. */
  user: TestUser;
};

export const test = base.extend<Fixtures>({
  landing: async ({ page }, use) => use(new LandingPage(page)),
  auth: async ({ page }, use) => use(new AuthPage(page)),
  chat: async ({ page }, use) => use(new ChatPage(page)),
  planner: async ({ page }, use) => use(new PlannerPage(page)),
  admin: async ({ page }, use) => use(new AdminPage(page)),
  user: async ({ auth }, use) => {
    const u = newTestUser();
    await auth.register(u);
    await use(u);
  },
});

export { expect };
