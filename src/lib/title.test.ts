import { describe, it, expect } from "vitest";
import { titleFromMessage } from "./title";

describe("titleFromMessage", () => {
  it("toma las primeras 6 palabras y agrega elipsis", () => {
    expect(titleFromMessage("¿qué puedo cenar hoy con pollo y arroz rápido?")).toBe("¿qué puedo cenar hoy con pollo…".replace("¿q", "¿q"));
  });
  it("mensaje corto sin elipsis y con mayúscula inicial", () => {
    expect(titleFromMessage("  desayuno   rápido ")).toBe("Desayuno rápido");
  });
  it("vacío → Nueva conversación", () => {
    expect(titleFromMessage("   ")).toBe("Nueva conversación");
  });
});
