import { NextResponse } from "next/server";
import { AIError } from "@/lib/ai/errors";

export class HttpError extends Error {
  constructor(public status: number, message: string, public code?: string) {
    super(message);
  }
}

export function jsonError(status: number, message: string, code?: string) {
  return NextResponse.json({ error: message, code }, { status });
}

/** Convierte cualquier error de un handler en una respuesta JSON consistente. */
export function handleError(err: unknown) {
  if (err instanceof HttpError) return jsonError(err.status, err.message, err.code);
  if (err instanceof AIError) {
    console.error("[ai]", err.code, err.cause);
    return jsonError(err.status, err.message, err.code);
  }
  console.error("[api]", err);
  return jsonError(500, "Error interno del servidor.");
}
