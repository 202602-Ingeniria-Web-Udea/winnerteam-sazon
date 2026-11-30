import "server-only";
import Groq from "groq-sdk";
import type { AIProvider, ChatOptions } from "./provider";
import { mapProviderError } from "./errors";

let client: Groq | null = null;
function getClient() {
  client ??= new Groq({ apiKey: process.env.GROQ_API_KEY, timeout: 45_000, maxRetries: 1 });
  return client;
}

export function toMessages(opts: ChatOptions) {
  return [
    { role: "system" as const, content: opts.system },
    ...opts.messages,
    ...(opts.reminder ? [{ role: "system" as const, content: opts.reminder }] : []),
  ];
}

export const groqProvider: AIProvider = {
  name: "groq",
  async *streamChat(opts) {
    try {
      const stream = await getClient().chat.completions.create({
        model: opts.model,
        messages: toMessages(opts),
        temperature: opts.temperature,
        max_completion_tokens: opts.maxTokens,
        reasoning_effort: "low",
        stream: true,
      });
      for await (const chunk of stream) {
        const text = chunk.choices[0]?.delta?.content;
        if (text) yield text;
      }
    } catch (err) {
      throw mapProviderError(err);
    }
  },
  async completeJSON(opts) {
    try {
      const res = await getClient().chat.completions.create({
        model: opts.model,
        messages: toMessages(opts),
        temperature: opts.temperature,
        max_completion_tokens: opts.maxTokens,
        reasoning_effort: "low",
        response_format: opts.jsonSchema
          ? { type: "json_schema", json_schema: { name: opts.jsonSchema.name, schema: opts.jsonSchema.schema, strict: true } }
          : { type: "json_object" },
      });
      return res.choices[0]?.message?.content ?? "";
    } catch (err) {
      throw mapProviderError(err);
    }
  },
};
