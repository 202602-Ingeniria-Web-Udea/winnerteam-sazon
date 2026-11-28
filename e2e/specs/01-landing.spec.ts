import { test, expect, evidence } from "../support/fixtures";

test.describe("Landing", () => {
  test("CP-LAN-01 muestra el héroe con ingredientes 3D y llamados a la acción", async ({ page, landing }, testInfo) => {
    await landing.goto();
    await expect(page.getByRole("link", { name: "Planear mi semana gratis" })).toHaveAttribute("href", "/register");
    await expect(page.getByRole("link", { name: "Ya tengo cuenta" })).toHaveAttribute("href", "/login");
    // La escena 3D (Three.js) se monta en un canvas WebGL.
    await expect(landing.canvas()).toBeVisible({ timeout: 60_000 });
    await page.waitForTimeout(1500); // deja que los ingredientes aparezcan antes de la captura
    await evidence(page, testInfo, "héroe con ingredientes 3D");
  });

  test("CP-LAN-02 el parallax mueve los ingredientes al hacer scroll", async ({ page, landing }, testInfo) => {
    await landing.goto();
    await expect(landing.canvas()).toBeVisible({ timeout: 60_000 });
    await page.waitForTimeout(1500);
    const before = await landing.canvas().screenshot();
    await page.mouse.wheel(0, 350);
    await page.waitForTimeout(1200);
    const after = await landing.canvas().screenshot();
    expect(Buffer.compare(before, after)).not.toBe(0);
    await evidence(page, testInfo, "parallax tras scroll");
  });

  test("CP-LAN-03 presenta la semana de ejemplo, el chat y los límites del asistente", async ({ page, landing }) => {
    await landing.goto();
    await expect(page.getByRole("heading", { name: /El lunes es fácil/ })).toBeVisible();
    await expect(page.getByRole("table", { name: "Semana de ejemplo" }).getByText("Arroz con pollo y espinaca")).toBeVisible();
    await expect(page.getByRole("heading", { name: /Pregúntale como a un amigo/ })).toBeVisible();
    await expect(page.getByText("No diagnostica")).toBeVisible();
  });
});
