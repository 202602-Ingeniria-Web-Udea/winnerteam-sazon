import { expect, type Page } from "@playwright/test";

export class ChatPage {
  constructor(readonly page: Page) {}

  readonly input = () => this.page.getByLabel("Escribe tu pregunta");
  readonly sidebar = () => this.page.getByLabel("Historial de conversaciones");
  readonly assistantMessages = () => this.page.locator(".prose-chat");
  readonly lastAnswer = () => this.assistantMessages().last();

  async goto() {
    await this.page.goto("/chat");
    await expect(this.input()).toBeVisible();
  }

  /** Envía una pregunta y espera a que termine la respuesta en streaming. */
  async ask(question: string) {
    const before = await this.assistantMessages().count();
    await this.input().fill(question);
    const response = this.page.waitForResponse((r) => r.url().endsWith("/api/chat") && r.request().method() === "POST");
    await this.page.getByRole("button", { name: "Enviar" }).click();
    const res = await response;
    await res.finished(); // el stream terminó
    await expect(this.assistantMessages()).toHaveCount(before + 1);
    await expect(this.page.getByText("Sazón está cocinando una respuesta…")).toHaveCount(0);
    return { status: res.status(), text: (await this.lastAnswer().innerText()).trim() };
  }

  conversationLink(title: string | RegExp) {
    return this.sidebar().getByRole("link", { name: title });
  }
}
