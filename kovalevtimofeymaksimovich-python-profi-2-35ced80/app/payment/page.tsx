import type { Metadata } from "next";
import { COURSE_PRICE_ROWS, COURSE_TOTAL_PRICE } from "@/lib/payment";
import {
  getPaymentRequisites,
  isPaymentRequisitesConfigured,
} from "@/lib/payment-requisites";
import { PaymentFlow } from "@/components/payment-flow";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Оплата курса — Питон-профи",
  description:
    "Страница оплаты курса «Питон-профи»: итоговая сумма со скидкой, реквизиты для перевода и подтверждение оплаты.",
};

export default function PaymentPage() {
  const requisites = getPaymentRequisites();

  return (
    <PaymentFlow
      totalPrice={COURSE_TOTAL_PRICE}
      priceRows={COURSE_PRICE_ROWS}
      requisites={requisites}
      requisitesConfigured={isPaymentRequisitesConfigured(requisites)}
    />
  );
}
