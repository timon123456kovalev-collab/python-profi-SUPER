import {
  getBrowserCoursePayment,
  saveBrowserPayment,
  type BrowserPaymentRecord,
} from "./browser-payments";
import type { RegisterInput } from "./validation/auth";

export const BROWSER_USERS_STORAGE_KEY = "vibecraft.users.v1";
export const BROWSER_SESSION_STORAGE_KEY = "vibecraft.session.v1";

export interface BrowserTaskStageProgress {
  read: boolean;
  quiz: boolean;
  code: boolean;
}

export interface BrowserFreezePurchase {
  id: string;
  amount: number;
  transactionRef: string;
  paidAt: string;
  createdAt: string;
}

export interface BrowserUser {
  id: string;
  account: string;
  lastName: string;
  firstName: string;
  patronymic: string;
  birthDate: string;
  email: string;
  passwordHash: string;
  paymentId?: string;
  completedTaskIds: string[];
  taskProgress?: Record<string, BrowserTaskStageProgress>;
  activityDates: string[];
  freezeBalance: number;
  freezePurchases: BrowserFreezePurchase[];
  frozenDates: string[];
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
}

function canUseStorage(): boolean {
  return typeof window !== "undefined" && !!window.localStorage;
}

function isBrowserUser(value: unknown): value is BrowserUser {
  if (!value || typeof value !== "object") {
    return false;
  }

  const user = value as Record<string, unknown>;

  return (
    typeof user.id === "string" &&
    typeof user.account === "string" &&
    typeof user.lastName === "string" &&
    typeof user.firstName === "string" &&
    typeof user.patronymic === "string" &&
    typeof user.birthDate === "string" &&
    typeof user.email === "string" &&
    typeof user.passwordHash === "string" &&
    typeof user.createdAt === "string"
  );
}

export function getBrowserUserFullName(
  user: Pick<BrowserUser, "lastName" | "firstName" | "patronymic">
): string {
  return [user.lastName, user.firstName, user.patronymic]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(" ");
}

export function readBrowserUsers(): BrowserUser[] {
  if (!canUseStorage()) {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(BROWSER_USERS_STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isBrowserUser);
  } catch {
    return [];
  }
}

function writeBrowserUsers(users: BrowserUser[]): void {
  if (!canUseStorage()) {
    return;
  }

  try {
    window.localStorage.setItem(
      BROWSER_USERS_STORAGE_KEY,
      JSON.stringify(users)
    );
  } catch {
    // Хранилище может быть недоступно (приватный режим, переполнение).
  }
}

function getSessionUserId(): string | null {
  if (!canUseStorage()) {
    return null;
  }

  try {
    return window.localStorage.getItem(BROWSER_SESSION_STORAGE_KEY);
  } catch {
    return null;
  }
}

function setSessionUserId(id: string): void {
  if (!canUseStorage()) {
    return;
  }

  try {
    window.localStorage.setItem(BROWSER_SESSION_STORAGE_KEY, id);
  } catch {
    // Ничего не делаем: сессия просто не сохранится.
  }
}

function clearSession(): void {
  if (!canUseStorage()) {
    return;
  }

  try {
    window.localStorage.removeItem(BROWSER_SESSION_STORAGE_KEY);
  } catch {
    // Ничего не делаем.
  }
}

export function getCurrentBrowserUser(): BrowserUser | null {
  const id = getSessionUserId();
  if (!id) {
    return null;
  }

  return readBrowserUsers().find((user) => user.id === id) ?? null;
}

export function getBrowserAuthSnapshot(): string {
  const user = getCurrentBrowserUser();
  return user ? JSON.stringify(user) : "";
}

export function findBrowserUserByAccount(account: string): BrowserUser | null {
  const normalized = account.trim().toLowerCase();
  return readBrowserUsers().find((user) => user.account === normalized) ?? null;
}

export function saveBrowserUser(updated: BrowserUser): void {
  const users = readBrowserUsers();
  const index = users.findIndex((user) => user.id === updated.id);

  if (index >= 0) {
    users[index] = updated;
  } else {
    users.push(updated);
  }

  writeBrowserUsers(users);
}

function createBrowserUserId(): string {
  const suffix =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().replace(/-/g, "").slice(0, 12)
      : Math.random().toString(36).slice(2, 14);
  return `usr-${suffix}`;
}

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function createSalt(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return toHex(bytes.buffer);
}

async function hashBrowserPassword(
  password: string,
  salt: string
): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return `sha256:${salt}:${toHex(digest)}`;
}

async function verifyBrowserPassword(
  password: string,
  stored: string
): Promise<boolean> {
  const [scheme, salt] = stored.split(":");
  if (scheme !== "sha256" || !salt) {
    return false;
  }

  const candidate = await hashBrowserPassword(password, salt);
  return candidate === stored;
}

function linkUserToPayment(user: BrowserUser): void {
  const payment = getBrowserCoursePayment();
  if (!payment || payment.status !== "confirmed") {
    return;
  }

  const updatedPayment: BrowserPaymentRecord = {
    ...payment,
    buyerAccount: user.account,
    buyerFullName: getBrowserUserFullName(user),
    updatedAt: new Date().toISOString(),
  };

  saveBrowserPayment(updatedPayment);
  user.paymentId = payment.id;
}

export class BrowserAuthError extends Error {}

export async function registerBrowserUser(
  input: RegisterInput
): Promise<BrowserUser> {
  if (!canUseStorage()) {
    throw new BrowserAuthError(
      "Браузерное хранилище недоступно. Включите сохранение данных и попробуйте снова."
    );
  }

  const payment = getBrowserCoursePayment();
  if (!payment || payment.status !== "confirmed") {
    throw new BrowserAuthError(
      "Регистрация доступна только после подтверждённой оплаты курса."
    );
  }

  const users = readBrowserUsers();
  const account = input.account.trim().toLowerCase();
  const email = input.email.trim().toLowerCase();

  if (users.some((user) => user.account === account)) {
    throw new BrowserAuthError(
      "Аккаунт с таким логином уже существует. Выберите другой."
    );
  }

  if (users.some((user) => user.email === email)) {
    throw new BrowserAuthError(
      "Аккаунт с такой почтой уже существует. Войдите или укажите другую почту."
    );
  }

  const now = new Date().toISOString();
  const salt = createSalt();
  const user: BrowserUser = {
    id: createBrowserUserId(),
    account,
    lastName: input.lastName.trim(),
    firstName: input.firstName.trim(),
    patronymic: input.patronymic.trim(),
    birthDate: input.birthDate,
    email,
    passwordHash: await hashBrowserPassword(input.password, salt),
    completedTaskIds: [],
    taskProgress: {},
    activityDates: [],
    freezeBalance: 0,
    freezePurchases: [],
    frozenDates: [],
    createdAt: now,
    updatedAt: now,
  };

  linkUserToPayment(user);

  users.push(user);
  writeBrowserUsers(users);
  setSessionUserId(user.id);

  return user;
}

export async function loginBrowserUser(
  account: string,
  password: string
): Promise<BrowserUser> {
  if (!canUseStorage()) {
    throw new BrowserAuthError(
      "Браузерное хранилище недоступно. Включите сохранение данных и попробуйте снова."
    );
  }

  const user = findBrowserUserByAccount(account);
  if (!user) {
    throw new BrowserAuthError("Неверный аккаунт или пароль.");
  }

  const valid = await verifyBrowserPassword(password, user.passwordHash);
  if (!valid) {
    throw new BrowserAuthError("Неверный аккаунт или пароль.");
  }

  const now = new Date().toISOString();
  const updated: BrowserUser = {
    ...user,
    lastLoginAt: now,
    updatedAt: now,
  };

  saveBrowserUser(updated);
  setSessionUserId(updated.id);

  return updated;
}

export function logoutBrowserUser(): void {
  clearSession();
}

export function hasConfirmedBrowserPayment(): boolean {
  return getBrowserCoursePayment()?.status === "confirmed";
}
