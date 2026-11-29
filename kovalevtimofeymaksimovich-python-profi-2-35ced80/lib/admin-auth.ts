import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "__Host-vibecraft-admin";
export const ADMIN_COOKIE_MAX_AGE = 60 * 60 * 12;

export const ADMIN_PASSWORD_MISSING_MESSAGE =
  "Вход продавца временно недоступен: пароль администратора не настроен.";

function getAdminPassword(): string | null {
  return process.env.ADMIN_PASSWORD?.trim() || null;
}

export function isAdminConfigured(): boolean {
  return getAdminPassword() !== null;
}

function safeEqual(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left, "utf8");
  const rightBuffer = Buffer.from(right, "utf8");

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
}

export function verifyAdminPassword(password: string): boolean {
  const expected = getAdminPassword();
  if (!expected) {
    return false;
  }

  return safeEqual(password, expected);
}

export function getAdminSessionToken(): string | null {
  const password = getAdminPassword();
  if (!password) {
    return null;
  }

  return createHash("sha256")
    .update(`vibecraft-admin-session:${password}`)
    .digest("hex");
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const expected = getAdminSessionToken();
  if (!expected) {
    return false;
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) {
    return false;
  }

  return safeEqual(token, expected);
}
