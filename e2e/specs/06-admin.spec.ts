import { test, expect, evidence, adminCredentials, registerInNewContext } from "../support/fixtures";

test.describe("Administración", () => {
  test("CP-ADM-01 un USER no puede entrar al panel de administración", async ({ user, page }) => {
    void user;
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/chat$/);
  });

  test("CP-ADM-02 el ADMIN ve estadísticas generales", async ({ auth, admin, page }, testInfo) => {
    const { email, password } = adminCredentials();
    await auth.loginOk(email, password);
    await expect(page.getByRole("link", { name: "Admin" })).toBeVisible();
    await admin.goto();
    for (const k of ["Usuarios", "Conversaciones", "Mensajes", "Planes semanales"]) {
      await expect(page.getByText(k, { exact: true }).first()).toBeVisible();
    }
    await expect(page.getByRole("heading", { name: "Mensajes por día" })).toBeVisible();
    await expect(page.getByText("Proveedor:")).toContainText(/Groq|Simulado/);
    await evidence(page, testInfo, "estadísticas");
  });

  test("CP-ADM-03 el ADMIN cambia el rol de un usuario y no puede cambiar el suyo", async ({ auth, admin, page, browser }, testInfo) => {
    // Usuario objetivo creado en otro contexto del navegador.
    const { user: target, context: ctx, page: other } = await registerInNewContext(browser, "rol");

    const { email, password } = adminCredentials();
    await auth.loginOk(email, password);
    await admin.goto();
    await admin.tab("Usuarios y roles").click();
    await expect(admin.roleSelect(email)).toBeDisabled();
    await admin.roleSelect(target.email).selectOption("ADMIN");
    await expect(page.getByRole("status").filter({ hasText: "ahora es" })).toContainText("ahora es ADMIN");
    await evidence(page, testInfo, "rol actualizado");

    // El cambio aplica de inmediato para el otro usuario (el rol se lee de la base de datos).
    await other.goto("/admin");
    await expect(other.getByRole("heading", { name: "Cocina central" })).toBeVisible();
    await admin.roleSelect(target.email).selectOption("USER");
    await expect(page.getByRole("status").filter({ hasText: "ahora es" })).toContainText("ahora es USER");
    await other.goto("/admin");
    await expect(other).toHaveURL(/\/chat$/);
    await ctx.close();
  });

  test("CP-ADM-04 el ADMIN configura el asistente y la validación rechaza prompts vacíos", async ({ auth, admin, page }, testInfo) => {
    const { email, password } = adminCredentials();
    await auth.loginOk(email, password);
    await admin.goto();
    await admin.tab("Asistente").click();
    const prompt = page.getByLabel("System Prompt");
    await expect(prompt).toHaveValue(/Sazón/);
    const original = await prompt.inputValue();

    await prompt.fill("corto");
    await page.getByRole("button", { name: "Guardar configuración" }).click();
    await expect(page.locator("form").getByRole("alert")).toContainText("al menos 50 caracteres");

    await prompt.fill(original);
    await page.getByRole("button", { name: "Guardar configuración" }).click();
    await expect(page.locator("form").getByRole("status")).toContainText("Configuración guardada");
    await evidence(page, testInfo, "configuración del asistente");
  });

  test("CP-ADM-05 el ADMIN desactiva y reactiva un usuario; desactivado no puede usar la app", async ({ auth, admin, page, browser }, testInfo) => {
    const { user: target, context: ctx, page: other } = await registerInNewContext(browser, "estado");
    const { email, password } = adminCredentials();
    await auth.loginOk(email, password);
    await admin.goto();
    await admin.tab("Usuarios y roles").click();
    await expect(page.getByRole("button", { name: `Desactivar ${email}` })).toBeDisabled(); // no puede desactivarse a sí mismo

    await page.getByRole("button", { name: `Desactivar ${target.email}` }).click();
    await expect(page.getByRole("status").filter({ hasText: "desactivado" })).toBeVisible();
    await evidence(page, testInfo, "usuario desactivado");

    // Su sesión abierta deja de valer y no puede volver a ingresar.
    await other.goto("/chat");
    await expect(other).toHaveURL(/\/login/);
    expect((await other.request.get("/api/conversations")).status()).toBe(401);
    await other.getByLabel("Correo").fill(target.email);
    await other.getByLabel("Contraseña").fill(target.password);
    await other.getByRole("button", { name: "Ingresar" }).click();
    await expect(other.locator("form").getByRole("alert")).toHaveText("Correo o contraseña incorrectos.");

    // Reactivado, vuelve a entrar.
    await page.getByRole("button", { name: `Activar ${target.email}` }).click();
    await expect(page.getByRole("status").filter({ hasText: "puede volver a ingresar" })).toBeVisible();
    await other.getByLabel("Correo").fill(target.email);
    await other.getByLabel("Contraseña").fill(target.password);
    await other.getByRole("button", { name: "Ingresar" }).click();
    await expect(other).toHaveURL(/\/chat/);
    await ctx.close();
  });
});
