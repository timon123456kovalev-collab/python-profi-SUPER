import type { Metadata } from "next";
import { AdminLogin } from "@/components/admin-login";
import { AdminPanel } from "@/components/admin-panel";
import {
  ADMIN_PASSWORD_MISSING_MESSAGE,
  isAdminAuthenticated,
  isAdminConfigured,
} from "@/lib/admin-auth";
import { getPaymentRequisites } from "@/lib/payment-requisites";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Заявки на оплату — Питон-профи",
  description:
    "Страница продавца для проверки и подтверждения заявок на оплату курса и заморозок.",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const configured = isAdminConfigured();
  const authorized = configured && (await isAdminAuthenticated());
  const requisites = getPaymentRequisites();

  return (
    <div className="relative min-h-dvh overflow-hidden bg-[#05050b] text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-90"
        style={{
          backgroundImage:
            "radial-gradient(55% 45% at 15% 0%, rgba(34,211,238,0.16) 0%, transparent 60%), radial-gradient(45% 45% at 90% 5%, rgba(16,185,129,0.16) 0%, transparent 60%)",
        }}
      />
      <div className="relative mx-auto w-full max-w-5xl px-4 py-12 sm:py-16">
        {authorized ? (
          <AdminPanel recipientName={requisites.recipientName} />
        ) : (
          <AdminLogin
            configured={configured}
            unavailableMessage={ADMIN_PASSWORD_MISSING_MESSAGE}
          />
        )}
      </div>
    </div>
  );
}
