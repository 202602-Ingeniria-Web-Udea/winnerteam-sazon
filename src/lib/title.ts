/** Título corto a partir del primer mensaje del usuario. */
export function titleFromMessage(message: string, maxWords = 6): string {
  const clean = message.replace(/\s+/g, " ").trim().replace(/[¿?¡!.,;:]+$/g, "");
  const words = clean.split(" ").filter(Boolean);
  const title = words.slice(0, maxWords).join(" ");
  const out = words.length > maxWords ? `${title}…` : title;
  return out ? out.charAt(0).toUpperCase() + out.slice(1) : "Nueva conversación";
}
