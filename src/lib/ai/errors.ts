export type AIErrorCode = "RATE_LIMIT" | "TIMEOUT" | "AUTH" | "BAD_OUTPUT" | "UNKNOWN";

const MESSAGES: Record<AIErrorCode, string> = {
  RATE_LIMIT: "Hay mucha demanda en este momento. Intenta de nuevo en unos segundos.",
  TIMEOUT: "El asistente tardó demasiado en responder. Intenta de nuevo.",
  AUTH: "El asistente no está disponible (problema de configuración del proveedor de IA).",
  BAD_OUTPUT: "El asistente devolvió una respuesta incompleta. Intenta de nuevo.",
  UNKNOWN: "Ocurrió un error inesperado con el asistente. Intenta de nuevo.",
};
const STATUS: Record<AIErrorCode, number> = {
  RATE_LIMIT: 429,
  TIMEOUT: 504,
  AUTH: 503,
  BAD_OUTPUT: 502,
  UNKNOWN: 500,
};

export class AIError extends Error {
  constructor(public code: AIErrorCode, public cause?: unknown) {
    super(MESSAGES[code]);
    this.name = "AIError";
  }
  get status() {
    return STATUS[this.code];
  }
}

/** Traduce errores del SDK del proveedor a un AIError con mensaje amigable. */
export function mapProviderError(err: unknown): AIError {
  if (err instanceof AIError) return err;
  const e = (err ?? {}) as { status?: number; name?: string; code?: string; message?: string; error?: { code?: string; error?: { code?: string } } };
  // El modelo generó JSON que no cumple el formato pedido: se puede reintentar.
  if (e.error?.code === "json_validate_failed" || e.error?.error?.code === "json_validate_failed" || e.message?.includes("json_validate_failed"))
    return new AIError("BAD_OUTPUT", err);
  if (e.status === 429) return new AIError("RATE_LIMIT", err);
  if (e.status === 401 || e.status === 403) return new AIError("AUTH", err);
  if (e.name === "APIConnectionTimeoutError" || e.code === "ETIMEDOUT" || e.status === 408 || e.status === 504)
    return new AIError("TIMEOUT", err);
  return new AIError("UNKNOWN", err);
}
