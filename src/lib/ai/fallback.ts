import { AVAILABLE_MODELS } from "./prompts";
import { AIError, mapProviderError } from "./errors";

/** Modelo configurado primero y, como respaldo, los demás modelos disponibles (cada uno tiene su propia cuota en Groq). */
export function modelChain(primary: string): string[] {
  return [primary, ...AVAILABLE_MODELS.filter((m) => m !== primary)];
}

/**
 * Ejecuta `fn` con el modelo configurado; si el proveedor responde por límite de uso (429),
 * reintenta con el siguiente modelo de la cadena. Otros errores se propagan de inmediato.
 */
export async function withModelFallback<T>(primary: string, fn: (model: string) => Promise<T>): Promise<T> {
  let last: AIError | undefined;
  for (const model of modelChain(primary)) {
    try {
      return await fn(model);
    } catch (err) {
      const e = mapProviderError(err);
      if (e.code !== "RATE_LIMIT") throw e;
      console.warn(`[ai] ${model} sin cuota (429), probando el siguiente modelo`);
      last = e;
    }
  }
  throw last ?? new AIError("RATE_LIMIT");
}
