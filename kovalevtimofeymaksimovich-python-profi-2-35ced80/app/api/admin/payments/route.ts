import { NextResponse } from "next/server";
import {
  ADMIN_PASSWORD_MISSING_MESSAGE,
  isAdminAuthenticated,
  isAdminConfigured,
} from "@/lib/admin-auth";
import { isDatabaseAvailable } from "@/lib/db";
import {
  buildSellerPaymentEntries,
  getAllPayments,
  getAllUsers,
} from "@/lib/models";

export const dynamic = "force-dynamic";

export async function GET() {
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
    return NextResponse.json({ payments: [] });
  }

  try {
    const [payments, users] = await Promise.all([
      getAllPayments(),
      getAllUsers(),
    ]);

    const entries = buildSellerPaymentEntries(payments, users);

    return NextResponse.json({ payments: entries });
  } catch (error) {
    console.error("Ошибка получения заявок на оплату:", error);
    return NextResponse.json(
      { error: "Не удалось загрузить заявки. Попробуйте позже." },
      { status: 500 }
    );
  }
}
