import "server-only";
import type { ChatMsg } from "@/lib/types";
import { groqProvider } from "./groq";
import { mockProvider } from "./mock";

export interface ChatOptions {
  system: string;
  messages: ChatMsg[];
  model: string;
  temperature: number;
  maxTokens: number;
  /** Instrucción breve que se envía después del último mensaje (refuerza el alcance en el chat). */
  reminder?: string;
  /** JSON Schema para salida estructurada estricta (solo completeJSON). */
  jsonSchema?: { name: string; schema: Record<string, unknown> };
}

export interface AIProvider {
  name: "groq" | "mock";
  streamChat(opts: ChatOptions): AsyncIterable<string>;
  completeJSON(opts: ChatOptions): Promise<string>;
}

export function getProvider(): AIProvider {
  const wanted = process.env.AI_PROVIDER;
  if (wanted === "mock") return mockProvider;
  if (!process.env.GROQ_API_KEY) return mockProvider;
  return groqProvider;
}
