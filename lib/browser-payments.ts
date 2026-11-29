export const BROWSER_PAYMENTS_STORAGE_KEY = "vibecraft.payments.v1";

export type BrowserPaymentStatus = "pending" | "confirmed" | "rejected";
export type BrowserPaymentKind = "course" | "freeze";

export interface BrowserPaymentRecord {
  id: string;
  kind: BrowserPaymentKind;
  status: BrowserPaymentStatus;
  amount: number;
  senderName: string;
  transactionRef?: string;
  paidAt: string;
  createdAt: string;
  updatedAt: string;
  confirmedAt?: string;
  rejectionReason?: string;
  attempts: number;
  buyerUserId?: string;
  buyerAccount?: string;
  buyerFullName?: string;
}

function isBrowserPaymentRecord(value: unknown): value is BrowserPaymentRecord {
  if (!value || typeof value !== "object") {
    return false;
  }

  const record = value as Record<string, unknown>;

  return (
    typeof record.id === "string" &&
    (record.kind === "course" || record.kind === "freeze") &&
    typeof record.status === "string" &&
    typeof record.amount === "number" &&
    typeof record.senderName === "string" &&
    typeof record.paidAt === "string" &&
    typeof record.createdAt === "string" &&
    typeof record.updatedAt === "string"
  );
}

function canUseStorage(): boolean {
  return typeof window !== "undefined" && !!window.localStorage;
}

export function readBrowserPayments(): BrowserPaymentRecord[] {
  if (!canUseStorage()) {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(BROWSER_PAYMENTS_STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isBrowserPaymentRecord);
  } catch {
    return [];
  }
}

function writeBrowserPayments(payments: BrowserPaymentRecord[]): void {
  if (!canUseStorage()) {
    return;
  }

  try {
    window.localStorage.setItem(
      BROWSER_PAYMENTS_STORAGE_KEY,
      JSON.stringify(payments)
    );
  } catch {
    // Хранилище может быть недоступно (приватный режим, переполнение).
  }
}

export function createBrowserPaymentId(now: Date = new Date()): string {
  const day = now.toISOString().slice(0, 10).replace(/-/g, "");
  const suffix =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase()
      : Math.random().toString(36).slice(2, 10).toUpperCase();

  return `PAY-${day}-${suffix}`;
}

export function saveBrowserPayment(record: BrowserPaymentRecord): void {
  const payments = readBrowserPayments();
  const index = payments.findIndex((item) => item.id === record.id);

  if (index >= 0) {
    payments[index] = record;
  } else {
    payments.push(record);
  }

  writeBrowserPayments(payments);
}

export function getBrowserPaymentById(id: string): BrowserPaymentRecord | null {
  return readBrowserPayments().find((item) => item.id === id) ?? null;
}

export function getSortedBrowserPayments(): BrowserPaymentRecord[] {
  return readBrowserPayments().sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
}

export function approveBrowserPayment(id: string): BrowserPaymentRecord | null {
  const payments = readBrowserPayments();
  const index = payments.findIndex((item) => item.id === id);

  if (index < 0) {
    return null;
  }

  const now = new Date().toISOString();
  const updated: BrowserPaymentRecord = {
    ...payments[index],
    status: "confirmed",
    confirmedAt: now,
    updatedAt: now,
    rejectionReason: undefined,
  };

  payments[index] = updated;
  writeBrowserPayments(payments);

  return updated;
}

export function getLatestBrowserPaymentByKind(
  kind: BrowserPaymentKind
): BrowserPaymentRecord | null {
  const matches = readBrowserPayments()
    .filter((item) => item.kind === kind)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  return matches[0] ?? null;
}

export function getBrowserCoursePayment(): BrowserPaymentRecord | null {
  return getLatestBrowserPaymentByKind("course");
}
