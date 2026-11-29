import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { isDatabaseAvailable } from "@/lib/db";
import {
  createUser,
  getPaymentSession,
  getUserByAccount,
  getUserByEmail,
  toPublicUser,
} from "@/lib/models";
import { PAYMENT_COOKIE_NAME } from "@/lib/payment";
import { registerSchema } from "@/lib/validation/auth";
import {
  SESSION_COOKIE_MAX_AGE,
  SESSION_COOKIE_NAME,
  hashPassword,
} from "@/lib/auth";

function withSessionCookie(response: NextResponse, userId: string) {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: userId,
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_COOKIE_MAX_AGE,
  });
  return response;
}

export async function POST(request: NextRequest) {
  if (!(await isDatabaseAvailable())) {
    return NextResponse.json(
      { error: "Регистрация временно недоступна. Попробуйте позже." },
      { status: 503 }
    );
  }

  const cookieStore = await cookies();
  const sessionId = cookieStore.get(PAYMENT_COOKIE_NAME)?.value;

  if (!sessionId) {
    return NextResponse.json(
      { error: "Регистрация доступна только после подтверждённой оплаты." },
      { status: 403 }
    );
  }

  try {
    const payment = await getPaymentSession(sessionId);

    if (!payment || payment.status !== "confirmed") {
      return NextResponse.json(
        { error: "Регистрация доступна только после подтверждённой оплаты." },
        { status: 403 }
      );
    }

    let raw: unknown;
    try {
      raw = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Некорректный запрос. Проверьте данные." },
        { status: 400 }
      );
    }

    const parsed = registerSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Проверьте данные",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const {
      lastName,
      firstName,
      patronymic,
      birthDate,
      account,
      email,
      password,
    } = parsed.data;

    const existingAccount = await getUserByAccount(account);
    if (existingAccount) {
      return NextResponse.json(
        {
          error:
            "Этот аккаунт уже занят. Придумайте другой логин или войдите в профиль.",
        },
        { status: 409 }
      );
    }

    const existingEmail = await getUserByEmail(email);
    if (existingEmail) {
      return NextResponse.json(
        {
          error:
            "Аккаунт с этой почтой уже существует. Войдите в профиль по аккаунту и паролю.",
        },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const user = await createUser({
      lastName,
      firstName,
      patronymic,
      birthDate,
      account,
      email,
      passwordHash,
      paymentId: sessionId,
    });

    return withSessionCookie(
      NextResponse.json({ user: toPublicUser(user) }, { status: 201 }),
      user.id
    );
  } catch (error) {
    console.error("Ошибка регистрации:", error);
    return NextResponse.json(
      { error: "Не удалось создать аккаунт. Попробуйте позже." },
      { status: 500 }
    );
  }
}
