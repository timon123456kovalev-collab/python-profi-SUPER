import { NextRequest, NextResponse } from "next/server";
import { isDatabaseAvailable } from "@/lib/db";
import {
  getUserByAccount,
  toPublicUser,
  touchUserLastLogin,
} from "@/lib/models";
import { loginSchema } from "@/lib/validation/auth";
import {
  SESSION_COOKIE_MAX_AGE,
  SESSION_COOKIE_NAME,
  verifyPassword,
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
      { error: "Вход временно недоступен. Попробуйте позже." },
      { status: 503 }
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

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Проверьте данные",
        details: parsed.error.flatten(),
      },
      { status: 400 }
    );
  }

  try {
    const { account, password } = parsed.data;
    const user = await getUserByAccount(account);

    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return NextResponse.json(
        { error: "Неверный аккаунт или пароль." },
        { status: 401 }
      );
    }

    const updated = (await touchUserLastLogin(user.id)) ?? user;

    return withSessionCookie(
      NextResponse.json({ user: toPublicUser(updated) }),
      user.id
    );
  } catch (error) {
    console.error("Ошибка входа:", error);
    return NextResponse.json(
      { error: "Не удалось войти. Попробуйте позже." },
      { status: 500 }
    );
  }
}
