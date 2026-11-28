import { expect, type Page } from "@playwright/test";

export class AdminPage {
  constructor(readonly page: Page) {}

  async goto() {
    await this.page.goto("/admin");
    await expect(this.page.getByRole("heading", { name: "Cocina central" })).toBeVisible();
  }

  tab(name: "Estadísticas" | "Usuarios y roles" | "Asistente") {
    return this.page.getByRole("tab", { name });
  }

  roleSelect(email: string) {
    return this.page.getByLabel(`Rol de ${email}`);
  }
}
