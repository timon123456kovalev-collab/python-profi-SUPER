import { NextRequest, NextResponse } from "next/server";
import { isDatabaseAvailable } from "@/lib/db";
import { getMissedStreakDays } from "@/lib/freeze";
import { consumeFreezeForDate, toPublicUser } from "@/lib/models";
import { getCurrentUser } from "@/lib/session";
import { freezeUseSchema } from "@/lib/validation/freeze";

export async function POST(request: NextRequest) {
  if (!(await isDatabaseAvailable())) {
    return NextResponse.json(
      { error: "Заморозка временно недоступна. Попробуйте позже." },
      { status: 503 }
    );
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Войдите в аккаунт, чтобы использовать заморозку." },
      { status: 401 }
    );
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Некорректный запрос. Проверьте дату." },
      { status: 400 }
    );
  }

  const parsed = freezeUseSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Проверьте дату",
        details: parsed.error.flatten(),
      },
      { status: 400 }
    );
  }

  const missedDays = getMissedStreakDays(user.activityDates, user.frozenDates);

  if (!missedDays.includes(parsed.data.date)) {
    return NextResponse.json(
      {
        error:
          "Этот день не требует заморозки: он уже закрыт занятием или заморозкой.",
      },
      { status: 400 }
    );
  }

  if ((user.freezeBalance ?? 0) <= 0) {
    return NextResponse.json(
      { error: "На балансе нет заморозок. Купите заморозку за 100 ₽." },
      { status: 400 }
    );
  }

  try {
    const updated = await consumeFreezeForDate(user.id, parsed.data.date);

    if (!updated) {
      return NextResponse.json(
        { error: "Не удалось списать заморозку. Попробуйте позже." },
        { status: 409 }
      );
    }

    return NextResponse.json({ user: toPublicUser(updated) });
  } catch (error) {
    console.error("Ошибка использования заморозки:", error);
    return NextResponse.json(
      { error: "Не удалось использовать заморозку. Попробуйте позже." },
      { status: 500 }
    );
  }
}
