import { NextResponse } from "next/server";
import {
  ADMIN_PASSWORD_MISSING_MESSAGE,
  isAdminAuthenticated,
  isAdminConfigured,
} from "@/lib/admin-auth";
import { isDatabaseAvailable } from "@/lib/db";
import {
  applyFreezePurchase,
  buildSellerPaymentEntries,
  getAllUsers,
  getPaymentSession,
  markPaymentConfirmed,
  type FreezePurchase,
} from "@/lib/models";
import { createTransactionNumber } from "@/lib/payment";

export const dynamic = "force-dynamic";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      { error: ADMIN_PASSWORD_MISSING_MESSAGE },
      { status: 503 }
    );
  }

  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { error: "Требуется пароль продавца." },
      { status: 401 }
    );
  }

  if (!(await isDatabaseAvailable())) {
    return NextResponse.json(
      { error: "База данных временно недоступна. Попробуйте позже." },
      { status: 503 }
    );
  }

  const { id } = await params;

  try {
    const payment = await getPaymentSession(id);
    if (!payment) {
      return NextResponse.json(
        { error: "Заявка не найдена." },
        { status: 404 }
      );
    }

    const now = new Date().toISOString();
    const updated = await markPaymentConfirmed(payment.id, {
      transactionRef: payment.transactionRef,
      transactionNumber:
        payment.transactionNumber ?? createTransactionNumber(new Date(now)),
      paidAt: payment.paidAt ?? now,
      confirmedAt: now,
    });

    const confirmed = updated ?? (await getPaymentSession(payment.id));
    if (!confirmed) {
      return NextResponse.json(
        { error: "Не удалось подтвердить заявку." },
        { status: 500 }
      );
    }

    if (updated && confirmed.kind === "freeze" && confirmed.userId) {
      const purchase: FreezePurchase = {
        id: crypto.randomUUID(),
        amount: confirmed.amount,
        senderName: confirmed.senderName,
        recipient: confirmed.recipient,
        transactionRef:
          confirmed.transactionRef ??
          confirmed.transactionNumber ??
          confirmed.id,
        paidAt: (confirmed.paidAt ?? now).slice(0, 10),
        createdAt: now,
      };
      await applyFreezePurchase(confirmed.userId, purchase);
    }

    const users = await getAllUsers();
    const entry = buildSellerPaymentEntries([confirmed], users)[0];

    return NextResponse.json({ payment: entry });
  } catch (error) {
    console.error("Ошибка подтверждения заявки:", error);
    return NextResponse.json(
      { error: "Не удалось подтвердить заявку. Попробуйте позже." },
      { status: 500 }
    );
  }
}
