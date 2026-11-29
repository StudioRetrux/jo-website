import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

// Single superadmin, configured by env:
//   ADMIN_EMAIL, ADMIN_PASSWORD_HASH ("<salt hex>:<scrypt hex>"), AUTH_SECRET (random, 32+ chars).
// Hash a password with: node scripts/hash-password.mjs '<password>'
// ponytail: one env-configured user, add a User table when a second admin is needed.
// ponytail: stateless signed cookie, so logout can't revoke a copied cookie; rotate AUTH_SECRET to kill all sessions.

export const SESSION_COOKIE = "admin_session";
const SESSION_TTL_S = 60 * 60 * 24 * 7;

function sign(value: string) {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("AUTH_SECRET must be set (32+ chars).");
  return createHmac("sha256", secret).update(value).digest("base64url");
}

function safeEqual(a: Buffer, b: Buffer) {
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Pure check, usable from proxy.ts (no next/headers). Token = "<expiresAt>.<sig>". */
export function isValidSession(token: string | undefined): boolean {
  if (!token) return false;
  const [expires, sig] = token.split(".");
  if (!expires || !sig || Number(expires) < Date.now() / 1000) return false;
  return safeEqual(Buffer.from(sig), Buffer.from(sign(expires)));
}

export function checkCredentials(email: string, password: string): boolean {
  const adminEmail = process.env.ADMIN_EMAIL;
  const [salt, hash] = (process.env.ADMIN_PASSWORD_HASH ?? "").split(":");
  if (!adminEmail || !salt || !hash) return false;

  const expected = Buffer.from(hash, "hex");
  const actual = scryptSync(password, salt, expected.length);
  // Run scrypt even on a wrong email so timing doesn't reveal which part failed.
  const passwordOk = safeEqual(actual, expected);
  return passwordOk && email.trim().toLowerCase() === adminEmail.toLowerCase();
}

export async function createSession() {
  const expires = String(Math.floor(Date.now() / 1000) + SESSION_TTL_S);
  (await cookies()).set(SESSION_COOKIE, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_S,
  });
}

export async function deleteSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function isAdmin() {
  return isValidSession((await cookies()).get(SESSION_COOKIE)?.value);
}

/** Call first in every admin Server Action: actions are POSTable from any URL, so proxy alone isn't enough. */
export async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("Unauthorized");
}
