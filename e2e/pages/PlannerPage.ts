import { expect, type Page } from "@playwright/test";

export class PlannerPage {
  constructor(readonly page: Page) {}

  readonly days = () => this.page.locator("section[aria-label]").filter({ has: this.page.getByRole("heading", { level: 2 }) });
  readonly mealTitles = () => this.page.locator("article h3");

  async goto() {
    await this.page.goto("/planner");
    await expect(this.page.getByRole("heading", { name: "Tu semana en la mesa" })).toBeVisible();
  }

  async savePreferences(opts: { styles?: string[]; allergies?: string }) {
    const form = this.page.locator("form").filter({ hasText: "Cuéntale a Sazón cómo comes" });
    if (!(await form.isVisible())) await this.page.getByRole("button", { name: "Preferencias" }).click();
    for (const s of opts.styles ?? []) await form.getByRole("button", { name: s }).click();
    if (opts.allergies) await form.getByLabel("Alergias (separadas por coma)").fill(opts.allergies);
    await form.getByRole("button", { name: "Guardar preferencias" }).click();
    await expect(form).toBeHidden();
  }

  async generateWeek() {
    await this.page.getByRole("button", { name: /Generar mi semana|Rehacer semana/ }).first().click();
    await expect(this.page.getByRole("button", { name: "Rehacer semana" })).toBeVisible({ timeout: 90_000 });
    await expect(this.mealTitles()).toHaveCount(21);
  }
}
