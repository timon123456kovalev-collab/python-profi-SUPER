import {
  getBrowserUserFullName,
  readBrowserUsers,
  saveBrowserUser,
  type BrowserFreezePurchase,
  type BrowserUser,
} from "./browser-auth";
import {
  approveBrowserPayment,
  createBrowserPaymentId,
  readBrowserPayments,
  saveBrowserPayment,
  type BrowserPaymentRecord,
} from "./browser-payments";
import { FREEZE_PRICE, getMissedStreakDays } from "./freeze";
import type { ManualPaymentSubmission } from "./validation/payment";

export class BrowserFreezeError extends Error {}

export function createBrowserFreezePayment(
  user: BrowserUser,
  input: ManualPaymentSubmission
): BrowserPaymentRecord {
  const now = new Date().toISOString();
  const record: BrowserPaymentRecord = {
    id: createBrowserPaymentId(),
    kind: "freeze",
    status: "pending",
    amount: FREEZE_PRICE,
    senderName: input.senderName,
    transactionRef: input.transactionRef || undefined,
    paidAt: input.paidAt,
    createdAt: now,
    updatedAt: now,
    attempts: 1,
    buyerUserId: user.id,
    buyerAccount: user.account,
    buyerFullName: getBrowserUserFullName(user),
  };

  saveBrowserPayment(record);
  return record;
}

export function getPendingBrowserFreezePayment(
  userId: string
): BrowserPaymentRecord | null {
  const matches = readBrowserPayments()
    .filter(
      (payment) =>
        payment.kind === "freeze" &&
        payment.status === "pending" &&
        payment.buyerUserId === userId
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return matches[0] ?? null;
}

export function consumeBrowserFreezeForDate(user: BrowserUser, date: string): BrowserUser {
  const missedDays = getMissedStreakDays(user.activityDates, user.frozenDates);

  if (!missedDays.includes(date)) {
    throw new BrowserFreezeError(
      "Этот день не требует заморозки: он уже закрыт занятием или заморозкой."
    );
  }

  if ((user.freezeBalance ?? 0) <= 0) {
    throw new BrowserFreezeError(
      "На балансе нет заморозок. Купите заморозку за 100 ₽."
    );
  }

  const now = new Date().toISOString();
  const updated: BrowserUser = {
    ...user,
    freezeBalance: user.freezeBalance - 1,
    frozenDates: Array.from(
      new Set([...(user.frozenDates ?? []), date])
    ).sort(),
    updatedAt: now,
  };

  saveBrowserUser(updated);
  return updated;
}

export function approveBrowserPaymentWithFreeze(
  id: string
): BrowserPaymentRecord | null {
  const updated = approveBrowserPayment(id);
  if (!updated) {
    return null;
  }

  if (updated.kind !== "freeze") {
    return updated;
  }

  const users = readBrowserUsers();
  const user =
    users.find((item) => item.id === updated.buyerUserId) ??
    users.find(
      (item) =>
        Boolean(updated.buyerAccount) && item.account === updated.buyerAccount
    );

  if (!user) {
    return updated;
  }

  const purchases = user.freezePurchases ?? [];
  if (purchases.some((purchase) => purchase.id === updated.id)) {
    return updated;
  }

  const now = new Date().toISOString();
  const purchase: BrowserFreezePurchase = {
    id: updated.id,
    amount: updated.amount,
    transactionRef: updated.transactionRef ?? updated.id,
    paidAt: updated.paidAt,
    createdAt: updated.createdAt,
  };

  saveBrowserUser({
    ...user,
    freezeBalance: (user.freezeBalance ?? 0) + 1,
    freezePurchases: [...purchases, purchase],
    updatedAt: now,
  });

  return updated;
}
