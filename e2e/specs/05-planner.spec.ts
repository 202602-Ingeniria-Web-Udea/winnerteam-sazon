import { test, expect, evidence } from "../support/fixtures";

test.describe("Planificador semanal", () => {
  test("CP-PLAN-01 guarda preferencias y genera 7 días × 3 comidas", async ({ user, planner, page }, testInfo) => {
    void user;
    await planner.goto();
    await planner.savePreferences({ styles: ["Vegetariano"], allergies: "maní" });
    await expect(page.getByText("Aún no hay plan para esta semana")).toBeVisible();
    await planner.generateWeek();
    for (const day of ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"]) {
      await expect(page.getByRole("heading", { level: 2, name: new RegExp(`^${day}`) })).toBeVisible();
    }
    const names = await planner.mealTitles().allInnerTexts();
    expect(new Set(names).size).toBe(21); // ningún plato repetido
    await evidence(page, testInfo, "plan semanal generado");
  });

  test("CP-PLAN-02 'Otra idea' cambia solo esa comida y el plan persiste", async ({ user, planner, page }, testInfo) => {
    void user;
    await planner.goto();
    await page.getByRole("button", { name: "Cancelar" }).click();
    await planner.generateWeek();
    const card = page.locator("article").nth(4); // martes, almuerzo
    const before = await card.locator("h3").innerText();
    const others = await planner.mealTitles().allInnerTexts();
    await card.getByRole("button", { name: "Otra idea" }).click();
    await expect(card.locator("h3")).not.toHaveText(before, { timeout: 60_000 });
    await expect(card.locator("h3")).not.toHaveText("Buscando otra idea…");
    const after = await card.locator("h3").innerText();
    expect(others).not.toContain(after);
    await page.reload();
    await expect(page.locator("article").nth(4).locator("h3")).toHaveText(after);
    await evidence(page, testInfo, "comida reemplazada");
  });

  test("CP-PLAN-03 genera la lista de compras agrupada", async ({ user, planner, page }, testInfo) => {
    void user;
    await planner.goto();
    await page.getByRole("button", { name: "Cancelar" }).click();
    await planner.generateWeek();
    await page.getByRole("button", { name: "Lista de compras" }).click();
    const list = page.getByRole("region", { name: "Lista de compras" });
    await expect(list).toBeVisible();
    const items = list.getByRole("checkbox");
    expect(await items.count()).toBeGreaterThan(10);
    await items.first().check();
    await expect(items.first()).toBeChecked();
    await evidence(page, testInfo, "lista de compras");
  });

  test("CP-PLAN-04 'Receta' abre el chat con la pregunta del plato", async ({ user, planner, page, chat }) => {
    void user;
    await planner.goto();
    await page.getByRole("button", { name: "Cancelar" }).click();
    await planner.generateWeek();
    const dish = await page.locator("article h3").first().innerText();
    const response = page.waitForResponse((r) => r.url().endsWith("/api/chat"));
    await page.locator("article").first().getByRole("link", { name: "Receta" }).click();
    await (await response).finished();
    await expect(page).toHaveURL(/\/chat\/[0-9a-f-]{36}$/);
    await expect(page.getByText(`Dame la receta completa de "${dish}"`, { exact: false })).toBeVisible();
    await expect(chat.assistantMessages()).toHaveCount(1);
  });
});
