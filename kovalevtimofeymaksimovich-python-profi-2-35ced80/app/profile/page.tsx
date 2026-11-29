import type { Metadata } from "next";
import { ProfilePageClient } from "@/components/profile-page-client";
import {
  getPaymentRequisites,
  isPaymentRequisitesConfigured,
} from "@/lib/payment-requisites";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Профиль — Питон-профи",
  description: "Личный профиль ученика курса «Питон-профи».",
};

export default function ProfilePage() {
  const requisites = getPaymentRequisites();

  return (
    <ProfilePageClient
      requisites={requisites}
      requisitesConfigured={isPaymentRequisitesConfigured(requisites)}
    />
  );
}
