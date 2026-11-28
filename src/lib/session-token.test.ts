import { describe, it, expect, beforeAll } from "vitest";
import { signSessionToken, verifySessionToken } from "./session-token";
import { SignJWT } from "jose";

beforeAll(() => {
  process.env.SESSION_SECRET = "clave-de-prueba-de-al-menos-32-caracteres!!";
});

describe("session token", () => {
  it("firma y verifica un token válido", async () => {
    const t = await signSessionToken({ userId: "u1", role: "ADMIN" });
    expect(await verifySessionToken(t)).toEqual({ userId: "u1", role: "ADMIN" });
  });
  it("token ausente o manipulado → null", async () => {
    expect(await verifySessionToken(undefined)).toBeNull();
    const t = await signSessionToken({ userId: "u1", role: "USER" });
    expect(await verifySessionToken(t.slice(0, -2) + "xx")).toBeNull();
  });
  it("token firmado con otra clave → null", async () => {
    const forged = await new SignJWT({ role: "ADMIN" })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject("u1")
      .sign(new TextEncoder().encode("otra-clave-distinta-de-32-caracteres!!!"));
    expect(await verifySessionToken(forged)).toBeNull();
  });
  it("rol inválido en el token → null", async () => {
    const t = await new SignJWT({ role: "ROOT" })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject("u1")
      .sign(new TextEncoder().encode(process.env.SESSION_SECRET));
    expect(await verifySessionToken(t)).toBeNull();
  });
});
