import { NextRequest, NextResponse } from "next/server";
import { isDatabaseAvailable } from "@/lib/db";
import { FREEZE_PRICE } from "@/lib/freeze";
import { savePaymentSession, type PaymentRecord } from "@/lib/models";
import {
  PAYMENT_REQUISITES_UNAVAILABLE_MESSAGE,
  getPaymentRequisites,
  isPaymentRequisitesConfigured,
} from "@/lib/payment-requisites";
import { getCurrentUser } from "@/lib/session";
import { manualPaymentSchema } from "@/lib/validation/payment";

export async function POST(request: NextRequest) {
  if (!(await isDatabaseAvailable())) {
    return NextResponse.json(
      { error: "Покупка заморозки временно недоступна. Попробуйте позже." },
      { status: 503 }
    );
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Войдите в аккаунт, чтобы купить заморозку." },
      { status: 401 }
    );
  }

  const requisites = getPaymentRequisites();
  if (!isPaymentRequisitesConfigured(requisites)) {
    return NextResponse.json(
      { error: PAYMENT_REQUISITES_UNAVAILABLE_MESSAGE },
      { status: 503 }
    );
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Некорректный запрос. Проверьте данные платежа." },
      { status: 400 }
    );
  }

  const parsed = manualPaymentSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Проверьте данные платежа",
        details: parsed.error.flatten(),
      },
      { status: 400 }
    );
  }

  const input = parsed.data;

  try {
    const now = new Date().toISOString();
    const record: PaymentRecord = {
      id: crypto.randomUUID(),
      status: "pending",
      kind: "freeze",
      userId: user.id,
      amount: FREEZE_PRICE,
      senderName: input.senderName,
      recipient: requisites.recipientName ?? undefined,
      transactionRef: input.transactionRef || undefined,
      paidAt: input.paidAt,
      attempts: 1,
      createdAt: now,
      updatedAt: now,
    };

    await savePaymentSession(record);

    return NextResponse.json({
      status: record.status,
      payment: record,
    });
  } catch (error) {
    console.error("Ошибка сохранения заявки на заморозку:", error);
    return NextResponse.json(
      { error: "Не удалось отправить заявку. Попробуйте позже." },
      { status: 500 }
    );
  }
}
