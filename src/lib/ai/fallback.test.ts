import { describe, it, expect } from "vitest";
import { modelChain, withModelFallback } from "./fallback";
import { AIError } from "./errors";

describe("respaldo de modelo ante límite de uso", () => {
  it("modelChain pone primero el modelo configurado y luego los demás sin repetir", () => {
    expect(modelChain("openai/gpt-oss-20b")).toEqual(["openai/gpt-oss-20b", "openai/gpt-oss-120b", "qwen/qwen3.8-27b"]);
  });
  it("pasa al siguiente modelo cuando hay RATE_LIMIT", async () => {
    const tried: string[] = [];
    const out = await withModelFallback("openai/gpt-oss-120b", async (m) => {
      tried.push(m);
      if (m === "openai/gpt-oss-120b") throw new AIError("RATE_LIMIT");
      return `ok:${m}`;
    });
    expect(out).toBe("ok:openai/gpt-oss-20b");
    expect(tried).toEqual(["openai/gpt-oss-120b", "openai/gpt-oss-20b"]);
  });
  it("no cambia de modelo ante otros errores", async () => {
    const tried: string[] = [];
    await expect(
      withModelFallback("openai/gpt-oss-120b", async (m) => {
        tried.push(m);
        throw new AIError("AUTH");
      }),
    ).rejects.toMatchObject({ code: "AUTH" });
    expect(tried).toHaveLength(1);
  });
  it("si todos los modelos están limitados, propaga RATE_LIMIT", async () => {
    await expect(withModelFallback("openai/gpt-oss-120b", async () => { throw new AIError("RATE_LIMIT"); })).rejects.toMatchObject({ code: "RATE_LIMIT" });
  });
});

describe("espera y reintento cuando todos los modelos están limitados", () => {
  it("con retryAfterMs, espera y recorre la cadena una vez más", async () => {
    let calls = 0;
    const out = await withModelFallback(
      "openai/gpt-oss-120b",
      async (m) => {
        calls++;
        if (calls <= 3) throw new AIError("RATE_LIMIT"); // los 3 modelos sin cuota en la primera pasada
        return `ok:${m}`;
      },
      { retryAfterMs: 1 },
    );
    expect(out).toBe("ok:openai/gpt-oss-120b");
    expect(calls).toBe(4);
  });
  it("sin retryAfterMs no reintenta (el chat responde de inmediato)", async () => {
    let calls = 0;
    await expect(withModelFallback("openai/gpt-oss-120b", async () => { calls++; throw new AIError("RATE_LIMIT"); })).rejects.toMatchObject({ code: "RATE_LIMIT" });
    expect(calls).toBe(3);
  });
});
