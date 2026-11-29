import type { Metadata } from "next";
import { RegisterPageClient } from "@/components/register-page-client";

export const metadata: Metadata = {
  title: "Регистрация — Питон-профи",
  description: "Регистрация ученика после подтверждённой оплаты курса.",
};

export default function RegisterPage() {
  return <RegisterPageClient />;
}
