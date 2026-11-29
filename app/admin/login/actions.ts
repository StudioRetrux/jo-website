"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { checkCredentials, createSession, deleteSession } from "@/lib/auth";

// ponytail: in-memory per-IP limiter, fine for one replica; move to Redis/DB if jo-be scales out.
const MAX_FAILS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const fails = new Map<string, { count: number; until: number }>();

export async function loginAction(_prev: string | null, formData: FormData): Promise<string | null> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const now = Date.now();
  const entry = fails.get(ip);
  if (entry && entry.until > now && entry.count >= MAX_FAILS) {
    return "Too many attempts. Try again in 15 minutes.";
  }

  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  if (!checkCredentials(email, password)) {
    const fresh = !entry || entry.until <= now;
    fails.set(ip, { count: fresh ? 1 : entry.count + 1, until: fresh ? now + WINDOW_MS : entry.until });
    return "Invalid email or password.";
  }

  fails.delete(ip);
  await createSession();
  redirect("/admin/projects");
}

export async function logoutAction() {
  await deleteSession();
  redirect("/admin/login");
}
