import { expect, type Page } from "@playwright/test";

export class LandingPage {
  constructor(readonly page: Page) {}

  readonly heading = () => this.page.getByRole("heading", { level: 1, name: "¿Qué cocino hoy?" });
  readonly canvas = () => this.page.locator("canvas[data-engine]");

  async goto() {
    await this.page.goto("/");
    await expect(this.heading()).toBeVisible();
  }
}
