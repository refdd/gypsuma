import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

/** Uniform error response for route handlers. */
export function handleApiError(error: unknown) {
  if (error instanceof ZodError) {
    const message = error.issues
      .map((issue) => issue.message)
      .join(" ");
    return jsonError(message || "Invalid request body.", 400);
  }
  console.error(error);
  return jsonError("Something went wrong.", 500);
}
