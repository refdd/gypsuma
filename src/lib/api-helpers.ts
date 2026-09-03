import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { Prisma } from "@/generated/prisma/client";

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
  // Unique-constraint violation (e.g. a duplicate slug) that slipped past the
  // explicit pre-check because two requests raced.
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  ) {
    const target = (error.meta?.target as string[] | string | undefined) ?? "";
    const field = Array.isArray(target) ? target.join(", ") : target;
    return jsonError(
      field.includes("slug")
        ? "This slug is already in use. Pick another one."
        : "A record with the same unique value already exists.",
      409,
    );
  }
  console.error(error);
  return jsonError("Something went wrong.", 500);
}
