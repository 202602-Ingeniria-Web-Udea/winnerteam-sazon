import { describe, it, expect } from "vitest";
import { assertRole } from "./roles";
import { HttpError } from "./http";

describe("assertRole", () => {
  it("sin perfil → 401", () => {
    expect(() => assertRole(null, "USER")).toThrowError(HttpError);
    try { assertRole(null, "USER"); } catch (e) { expect((e as HttpError).status).toBe(401); }
  });
  it("USER pidiendo ADMIN → 403", () => {
    try { assertRole({ role: "USER" }, "ADMIN"); expect.unreachable(); } catch (e) { expect((e as HttpError).status).toBe(403); }
  });
  it("ADMIN pasa como USER y como ADMIN", () => {
    expect(() => assertRole({ role: "ADMIN" }, "ADMIN")).not.toThrow();
    expect(() => assertRole({ role: "ADMIN" }, "USER")).not.toThrow();
    expect(() => assertRole({ role: "USER" }, "USER")).not.toThrow();
  });
});
