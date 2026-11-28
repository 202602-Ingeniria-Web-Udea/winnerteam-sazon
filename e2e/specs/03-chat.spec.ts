import { test, expect, evidence } from "../support/fixtures";

test.describe("Chat con el asistente", () => {
  test("CP-CHAT-01 responde una pregunta del dominio con el formato de receta y crea la conversación", async ({ user, chat, page }, testInfo) => {
    void user;
    await chat.goto();
    const { status, text } = await chat.ask("Tengo arroz, huevos y espinaca. ¿Qué almuerzo hago en 20 minutos?");
    expect(status).toBe(200);
    expect(text.length).toBeGreaterThan(150);
    expect(text).toMatch(/ingredientes/i);
    await expect(page).toHaveURL(/\/chat\/[0-9a-f-]{36}$/);
    await expect(chat.conversationLink(/Tengo arroz, huevos y espinaca/)).toBeVisible();
    await evidence(page, testInfo, "respuesta del asistente");
  });

  test("CP-CHAT-02 mantiene el contexto de la conversación y el historial persiste al recargar", async ({ user, chat, page }, testInfo) => {
    void user;
    await chat.goto();
    await chat.ask("Dame una receta de pollo al horno para una persona.");
    const { text } = await chat.ask("¿Y si no tengo horno?");
    expect(text).toMatch(/pollo/i);
    expect(text).toMatch(/sart[eé]n|olla|estufa|plancha/i);
    await page.reload();
    await expect(chat.assistantMessages()).toHaveCount(2);
    await expect(page.getByText("¿Y si no tengo horno?")).toBeVisible();
    await evidence(page, testInfo, "historial tras recargar");
  });

  test("CP-CHAT-03 renombra y elimina conversaciones propias", async ({ user, chat, page }, testInfo) => {
    void user;
    await chat.goto();
    await chat.ask("Idea de snack saludable");
    const sidebar = chat.sidebar();
    await sidebar.getByRole("button", { name: /^Renombrar/ }).first().click();
    await sidebar.getByLabel("Nuevo título").fill("Snacks de la tarde");
    await sidebar.getByLabel("Nuevo título").press("Enter");
    await expect(chat.conversationLink("Snacks de la tarde")).toBeVisible();
    await page.reload();
    await expect(chat.conversationLink("Snacks de la tarde")).toBeVisible();
    await evidence(page, testInfo, "conversación renombrada");

    await sidebar.getByRole("button", { name: "Eliminar Snacks de la tarde" }).click();
    await sidebar.getByRole("button", { name: "Sí" }).click();
    await expect(page).toHaveURL(/\/chat$/);
    await expect(chat.conversationLink("Snacks de la tarde")).toHaveCount(0);
  });

  test("CP-CHAT-04 la sugerencia rápida envía la pregunta", async ({ user, chat, page }) => {
    void user;
    await chat.goto();
    const chip = page.locator("main button").filter({ hasText: /\?|minutos|Ideas|Cena|Almuerzo/ }).first();
    const question = (await chip.innerText()).trim();
    const response = page.waitForResponse((r) => r.url().endsWith("/api/chat"));
    await chip.click();
    await (await response).finished();
    await expect(page.getByText(question).first()).toBeVisible();
    await expect(chat.assistantMessages()).toHaveCount(1);
  });
});
