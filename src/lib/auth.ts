import { createHmac, timingSafeEqual } from "crypto";

export const SESSION_COOKIE = "gypsuma-admin-session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

export type SessionPayload = {
  sub: string;
  email: string;
  name: string;
  role: string;
  exp: number;
};

function getAuthSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret && process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET is required in production.");
  }
  return secret ?? "gypsuma-dev-secret-change-me";
}

function signPayload(data: string) {
  return createHmac("sha256", getAuthSecret()).update(data).digest("base64url");
}

/** Create a signed session token for the admin cookie. */
export function createSessionToken(
  user: Pick<SessionPayload, "sub" | "email" | "name" | "role">,
) {
  const payload: SessionPayload = {
    ...user,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE,
  };
  const data = JSON.stringify(payload);
  return `${Buffer.from(data).toString("base64url")}.${signPayload(data)}`;
}

/** Verify a session token and return its payload, or null if invalid/expired. */
export function verifySessionToken(token: string): SessionPayload | null {
  const dot = token.indexOf(".");
  if (dot <= 0) return null;

  const dataB64 = token.slice(0, dot);
  const signature = token.slice(dot + 1);
  if (!dataB64 || !signature) return null;

  let data: string;
  try {
    data = Buffer.from(dataB64, "base64url").toString("utf8");
  } catch {
    return null;
  }

  const expected = signPayload(data);
  try {
    if (
      signature.length !== expected.length ||
      !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
    ) {
      return null;
    }
  } catch {
    return null;
  }

  try {
    const payload = JSON.parse(data) as SessionPayload;
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_MAX_AGE,
  };
}
