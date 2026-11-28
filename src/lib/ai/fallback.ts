import { AVAILABLE_MODELS } from "./prompts";
import { AIError, mapProviderError } from "./errors";

/** Modelo configurado primero y, como respaldo, los demás modelos disponibles (cada uno tiene su propia cuota en Groq). */
export function modelChain(primary: string): string[] {
  return [primary, ...AVAILABLE_MODELS.filter((m) => m !== primary)];
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Ejecuta `fn` con el modelo configurado; si el proveedor responde por límite de uso (429),
 * reintenta con el siguiente modelo de la cadena. Otros errores se propagan de inmediato.
 * Con `retryAfterMs`, si todos los modelos están limitados, espera ese tiempo (el límite de Groq
 * es por minuto y se libera en segundos) y recorre la cadena una vez más.
 */
export async function withModelFallback<T>(
  primary: string,
  fn: (model: string) => Promise<T>,
  opts: { retryAfterMs?: number } = {},
): Promise<T> {
  let last: AIError | undefined;
  const passes = opts.retryAfterMs ? 2 : 1;
  for (let pass = 0; pass < passes; pass++) {
    if (pass > 0) {
      console.warn(`[ai] todos los modelos sin cuota; reintentando en ${opts.retryAfterMs} ms`);
      await sleep(opts.retryAfterMs!);
    }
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
  }
  throw last ?? new AIError("RATE_LIMIT");
}
