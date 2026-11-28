export const STREAM_ERROR = "\u0000ERROR:";

export interface StreamResult {
  text: string;
  error?: { error: string; code?: string };
}

/** Envía un mensaje a /api/chat y va entregando el texto acumulado. */
export async function sendChat(
  body: { conversationId: string; message: string; retry?: boolean },
  onText: (full: string) => void,
): Promise<StreamResult> {
  let res: Response;
  try {
    res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    return { text: "", error: { error: "No hay conexión con el servidor. Revisa tu internet e intenta de nuevo." } };
  }
  if (!res.ok || !res.body) {
    const data = await res.json().catch(() => ({ error: "Error inesperado del servidor." }));
    if (res.status === 401) window.location.href = "/login";
    return { text: "", error: data };
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let full = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      full += decoder.decode(value, { stream: true });
      const idx = full.indexOf(STREAM_ERROR);
      onText(idx >= 0 ? full.slice(0, idx) : full);
    }
  } catch {
    return { text: full, error: { error: "Se interrumpió la conexión. Intenta de nuevo." } };
  }
  const idx = full.indexOf(STREAM_ERROR);
  if (idx >= 0) {
    let err = { error: "Ocurrió un error con el asistente." };
    try { err = JSON.parse(full.slice(idx + STREAM_ERROR.length)); } catch {}
    return { text: full.slice(0, idx), error: err };
  }
  return { text: full };
}
