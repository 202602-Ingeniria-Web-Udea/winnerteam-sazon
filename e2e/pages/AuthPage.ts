import { expect, type Page } from "@playwright/test";
import type { TestUser } from "../support/fixtures";

export class AuthPage {
  constructor(readonly page: Page) {}

  // Solo alertas dentro del formulario (Next agrega un anunciador de rutas con role="alert").
  readonly alert = () => this.page.locator("form").getByRole("alert");

  async fillRegister(u: Partial<TestUser> & { confirm?: string }) {
    await this.page.goto("/register");
    if (u.name !== undefined) await this.page.getByLabel("Nombre").fill(u.name);
    if (u.email !== undefined) await this.page.getByLabel("Correo").fill(u.email);
    if (u.password !== undefined) await this.page.getByLabel("Contraseña", { exact: true }).fill(u.password);
    await this.page.getByLabel("Confirmar contraseña").fill(u.confirm ?? u.password ?? "");
    await this.page.getByRole("button", { name: "Crear cuenta" }).click();
  }

  /** Registra al usuario y espera llegar al planificador (sesión iniciada). */
  async register(u: TestUser) {
    await this.fillRegister(u);
    await expect(this.page).toHaveURL(/\/planner\?welcome=1/);
  }

  async login(email: string, password: string, path = "/login") {
    await this.page.goto(path);
    await this.page.getByLabel("Correo").fill(email);
    await this.page.getByLabel("Contraseña").fill(password);
    await this.page.getByRole("button", { name: "Ingresar" }).click();
  }

  /** Inicia sesión y espera a salir de la página de login. */
  async loginOk(email: string, password: string) {
    await this.login(email, password);
    await expect(this.page).not.toHaveURL(/\/login/);
  }

  async logout() {
    // Si hay un panel modal abierto (p. ej. preferencias de bienvenida), se cierra primero.
    if (await this.page.locator("dialog[open]").count()) await this.page.keyboard.press("Escape");
    await this.page.getByTitle("Cerrar sesión").click();
    await expect(this.page).toHaveURL(/\/$/);
  }
}
