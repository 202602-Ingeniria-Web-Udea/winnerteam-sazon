import { test, expect, newTestUser } from "../support/fixtures";

// Pruebas de la API (backend): los permisos se validan en el servidor, no solo en la interfaz.
test.describe("Seguridad de la API", () => {
  test("CP-SEC-01 sin sesión, toda la API responde 401", async ({ request }) => {
    const calls: [string, string][] = [
      ["GET", "/api/conversations"],
      ["POST", "/api/chat"],
      ["GET", "/api/planner?week=2026-11-23"],
      ["GET", "/api/profile"],
      ["GET", "/api/admin/stats"],
      ["GET", "/api/admin/users"],
    ];
    for (const [method, url] of calls) {
      const res = await request.fetch(url, { method, data: method === "POST" ? {} : undefined });
      expect(res.status(), `${method} ${url}`).toBe(401);
    }
  });

  test("CP-SEC-02 un USER recibe 403 en todos los endpoints de administración", async ({ user, page }) => {
    void user;
    const api = page.request;
    expect((await api.get("/api/admin/stats")).status()).toBe(403);
    expect((await api.get("/api/admin/users")).status()).toBe(403);
    expect((await api.get("/api/admin/config")).status()).toBe(403);
    expect((await api.put("/api/admin/config", { data: {} })).status()).toBe(403);
    expect((await api.patch("/api/admin/users/00000000-0000-4000-8000-000000000000", { data: { role: "ADMIN" } })).status()).toBe(403);
  });

  test("CP-SEC-03 un usuario no puede ver, renombrar, borrar ni escribir en conversaciones ajenas", async ({ user, page, browser }) => {
    void user;
    const created = await page.request.post("/api/conversations", { data: { title: "Privada" } });
    const { conversation } = await created.json();

    const intruder = newTestUser("intruso");
    const ctx = await browser.newContext();
    const p2 = await ctx.newPage();
    await p2.goto("/register");
    await p2.getByLabel("Nombre").fill(intruder.name);
    await p2.getByLabel("Correo").fill(intruder.email);
    await p2.getByLabel("Contraseña", { exact: true }).fill(intruder.password);
    await p2.getByLabel("Confirmar contraseña").fill(intruder.password);
    await p2.getByRole("button", { name: "Crear cuenta" }).click();
    await expect(p2).toHaveURL(/\/planner/);

    const api = p2.request;
    expect((await api.get(`/api/conversations/${conversation.id}`)).status()).toBe(404);
    expect((await api.patch(`/api/conversations/${conversation.id}`, { data: { title: "x" } })).status()).toBe(404);
    expect((await api.delete(`/api/conversations/${conversation.id}`)).status()).toBe(404);
    expect((await api.post("/api/chat", { data: { conversationId: conversation.id, message: "hola" } })).status()).toBe(404);
    await p2.goto(`/chat/${conversation.id}`);
    await expect(p2.getByText("404")).toBeVisible();
    // La conversación sigue intacta para su dueño.
    expect((await page.request.get(`/api/conversations/${conversation.id}`)).status()).toBe(200);
    await ctx.close();
  });

  test("CP-SEC-04 la API valida las entradas", async ({ user, page }) => {
    void user;
    const api = page.request;
    const { conversation } = await (await api.post("/api/conversations", { data: {} })).json();
    const empty = await api.post("/api/chat", { data: { conversationId: conversation.id, message: "   " } });
    expect(empty.status()).toBe(400);
    expect((await empty.json()).error).toBe("Escribe una pregunta.");
    expect((await api.post("/api/chat", { data: { conversationId: conversation.id, message: "x".repeat(4001) } })).status()).toBe(400);
    expect((await api.get("/api/planner?week=2026-11-24")).status()).toBe(400); // no es lunes
    expect((await api.put("/api/profile", { data: { preferences: { servings: 99 } } })).status()).toBe(400);
  });
});
