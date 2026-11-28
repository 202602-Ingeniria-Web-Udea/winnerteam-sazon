import { test, expect, evidence } from "../support/fixtures";

// Se ejecuta en el proyecto "mobile-pixel7" (ver playwright.config.ts).
test.describe("Responsividad (móvil)", () => {
  test("CP-RES-01 landing y formularios se adaptan a móvil", async ({ page, landing }, testInfo) => {
    await landing.goto();
    await expect(page.getByRole("link", { name: "Planear mi semana gratis" })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);
    await evidence(page, testInfo, "landing móvil");
    await page.goto("/register");
    await expect(page.getByRole("button", { name: "Crear cuenta" })).toBeVisible();
    await evidence(page, testInfo, "registro móvil");
  });

  test("CP-RES-02 el chat en móvil usa un historial desplegable", async ({ user, chat, page }, testInfo) => {
    void user;
    await chat.goto();
    await expect(chat.sidebar()).not.toBeInViewport();
    await page.getByRole("button", { name: "Ver conversaciones" }).click();
    await expect(chat.sidebar()).toBeInViewport();
    await evidence(page, testInfo, "historial en móvil");
    await page.getByRole("button", { name: "Cerrar", exact: true }).click();
    const { status } = await chat.ask("Cena ligera en 15 minutos");
    expect(status).toBe(200);
    await evidence(page, testInfo, "chat en móvil");
  });
});
