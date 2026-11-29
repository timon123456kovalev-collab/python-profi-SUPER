import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { isDatabaseAvailable } from "@/lib/db";
import {
  getPaymentSession,
  savePaymentSession,
  type PaymentRecord,
} from "@/lib/models";
import {
  COURSE_TOTAL_PRICE,
  PAYMENT_COOKIE_MAX_AGE,
  PAYMENT_COOKIE_NAME,
} from "@/lib/payment";
import {
  PAYMENT_REQUISITES_UNAVAILABLE_MESSAGE,
  getPaymentRequisites,
  isPaymentRequisitesConfigured,
} from "@/lib/payment-requisites";
import { manualPaymentSchema } from "@/lib/validation/payment";

function withSessionCookie(response: NextResponse, sessionId: string) {
  response.cookies.set({
    name: PAYMENT_COOKIE_NAME,
    value: sessionId,
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: PAYMENT_COOKIE_MAX_AGE,
  });
  return response;
}

export async function GET() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(PAYMENT_COOKIE_NAME)?.value;

  if (!sessionId) {
    return NextResponse.json({ payment: null });
  }

  if (!(await isDatabaseAvailable())) {
    return NextResponse.json({ payment: null });
  }

  try {
    const payment = await getPaymentSession(sessionId);
    return NextResponse.json({ payment });
  } catch (error) {
    console.error("Ошибка получения статуса оплаты:", error);
    return NextResponse.json(
      { error: "Не удалось получить статус оплаты" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const cookieStore = await cookies();
  const existingSessionId = cookieStore.get(PAYMENT_COOKIE_NAME)?.value;

  if (!(await isDatabaseAvailable())) {
    return NextResponse.json(
      { error: "Оплата временно недоступна. Попробуйте позже." },
      { status: 503 }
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
  const sessionId = existingSessionId ?? crypto.randomUUID();

  try {
    const prior = await getPaymentSession(sessionId);

    if (prior?.status === "confirmed") {
      return withSessionCookie(
        NextResponse.json({
          status: "confirmed",
          payment: prior,
          alreadyConfirmed: true,
        }),
        sessionId
      );
    }

    const now = new Date().toISOString();
    const record: PaymentRecord = {
      id: sessionId,
      status: "pending",
      kind: "course",
      amount: COURSE_TOTAL_PRICE,
      senderName: input.senderName,
      recipient: requisites.recipientName ?? undefined,
      transactionRef: input.transactionRef || undefined,
      paidAt: input.paidAt,
      attempts: (prior?.attempts ?? 0) + 1,
      createdAt: prior?.createdAt ?? now,
      updatedAt: now,
    };

    await savePaymentSession(record);

    return withSessionCookie(
      NextResponse.json({
        status: record.status,
        payment: record,
      }),
      sessionId
    );
  } catch (error) {
    console.error("Ошибка сохранения заявки на оплату:", error);
    return NextResponse.json(
      { error: "Не удалось отправить заявку на оплату. Попробуйте позже." },
      { status: 500 }
    );
  }
}
