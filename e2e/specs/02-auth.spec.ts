import { test, expect, evidence, newTestUser } from "../support/fixtures";

test.describe("Autenticación y sesiones", () => {
  test("CP-AUTH-01 las rutas protegidas redirigen al login sin sesión", async ({ page }) => {
    for (const path of ["/chat", "/planner", "/admin"]) {
      await page.goto(path);
      await expect(page).toHaveURL(new RegExp(`/login\\?next=${encodeURIComponent(path)}`));
    }
  });

  test("CP-AUTH-02 el registro valida contraseñas que no coinciden", async ({ page, auth }, testInfo) => {
    const u = newTestUser();
    await auth.fillRegister({ ...u, confirm: "otra-cosa-123" });
    await expect(auth.alert()).toHaveText("Las contraseñas no coinciden");
    await expect(page).toHaveURL(/\/register/);
    await evidence(page, testInfo, "validación de registro");
  });

  test("CP-AUTH-03 registro exitoso inicia sesión y abre las preferencias", async ({ page, auth }, testInfo) => {
    const u = newTestUser();
    await auth.register(u);
    await expect(page.getByText("Cuéntale a Sazón cómo comes")).toBeVisible();
    await expect(page.getByRole("link", { name: "Admin" })).toHaveCount(0); // un USER no ve el menú de admin
    await evidence(page, testInfo, "bienvenida tras registro");
  });

  test("CP-AUTH-04 no permite registrar dos veces el mismo correo", async ({ auth, page }) => {
    const u = newTestUser();
    await auth.register(u);
    await auth.logout();
    await auth.fillRegister(u);
    await expect(auth.alert()).toHaveText("Ya existe una cuenta con ese correo.");
    await expect(page).toHaveURL(/\/register/);
  });

  test("CP-AUTH-05 login con contraseña incorrecta muestra un error genérico", async ({ auth, user, page }, testInfo) => {
    await auth.logout();
    await auth.login(user.email, "contraseña-equivocada");
    await expect(auth.alert()).toHaveText("Correo o contraseña incorrectos.");
    await evidence(page, testInfo, "credenciales incorrectas");
  });

  test("CP-AUTH-06 login correcto respeta la ruta de destino y el logout cierra la sesión", async ({ auth, user, page }) => {
    await auth.logout();
    await page.goto("/planner");
    await expect(page).toHaveURL(/\/login\?next=%2Fplanner/);
    await page.getByLabel("Correo").fill(user.email);
    await page.getByLabel("Contraseña").fill(user.password);
    await page.getByRole("button", { name: "Ingresar" }).click();
    await expect(page).toHaveURL(/\/planner$/);
    await auth.logout();
    await page.goto("/chat");
    await expect(page).toHaveURL(/\/login/);
  });

  test("CP-AUTH-07 la cookie de sesión es httpOnly y un token manipulado no da acceso", async ({ user, page, context }) => {
    void user;
    const cookie = (await context.cookies()).find((c) => c.name === "sazon_session");
    expect(cookie?.httpOnly).toBe(true);
    expect(cookie?.sameSite).toBe("Lax");
    await context.addCookies([{ ...cookie!, value: cookie!.value.slice(0, -4) + "AAAA" }]);
    await page.goto("/chat");
    await expect(page).toHaveURL(/\/login/);
  });
});
