"use client";

import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Loader2,
  LockKeyhole,
  UserPlus,
} from "lucide-react";
import { RegisterForm } from "@/components/register-form";
import { buttonVariants } from "@/components/ui/button-variants";
import { Card, CardContent } from "@/components/ui/card";
import { getBrowserCoursePayment } from "@/lib/browser-payments";
import { getCurrentBrowserUser } from "@/lib/browser-auth";
import { subscribeBrowserStorage } from "@/lib/browser-storage";
import { cn } from "@/lib/utils";

export function RegisterPageClient() {
  const router = useRouter();
  const paymentStatus = useSyncExternalStore(
    subscribeBrowserStorage,
    () => getBrowserCoursePayment()?.status ?? "none",
    () => "loading"
  );
  const hydrated = paymentStatus !== "loading";
  const paymentConfirmed = paymentStatus === "confirmed";

  useEffect(() => {
    if (getCurrentBrowserUser()) {
      router.replace("/profile");
    }
  }, [router]);

  return (
    <div className="relative overflow-hidden bg-[#05050b] text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-90"
        style={{
          backgroundImage:
            "radial-gradient(55% 45% at 15% 0%, rgba(34,211,238,0.16) 0%, transparent 60%), radial-gradient(45% 45% at 85% 10%, rgba(217,70,239,0.14) 0%, transparent 60%)",
        }}
      />
      <div className="relative mx-auto w-full max-w-2xl space-y-6 px-4 py-12 sm:py-16">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link
            href="/payment"
            className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />К странице оплаты
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
          >
            Отменить регистрацию и на главную
          </Link>
        </div>

        {!hydrated ? (
          <Card className="border border-white/10 bg-slate-900/70 py-0 text-white ring-1 ring-white/5">
            <CardContent className="flex items-center gap-3 p-8 text-slate-300">
              <Loader2 className="h-5 w-5 animate-spin text-cyan-300" />
              Проверяем доступ к регистрации…
            </CardContent>
          </Card>
        ) : paymentConfirmed ? (
          <Card className="border border-emerald-400/30 bg-gradient-to-br from-emerald-500/10 via-slate-900/80 to-slate-950/90 py-0 text-white ring-1 ring-emerald-400/20">
            <CardContent className="space-y-6 p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-400/15 text-emerald-300">
                  <BadgeCheck className="h-6 w-6" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-emerald-200">
                    Доступ к регистрации открыт
                  </h1>
                  <p className="text-sm text-slate-400">
                    Оплата курса подтверждена продавцом.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-slate-300">
                <UserPlus className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
                <span>
                  Укажите фамилию, имя, отчество, дату рождения, аккаунт, почту
                  и пароль — аккаунт создастся сразу, и вы попадёте в свой
                  профиль с прогрессом.
                </span>
              </div>

              <RegisterForm />
            </CardContent>
          </Card>
        ) : (
          <Card className="border border-white/10 bg-slate-900/70 py-0 text-white ring-1 ring-white/5">
            <CardContent className="space-y-5 p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 text-slate-300">
                  <LockKeyhole className="h-6 w-6" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold">Регистрация недоступна</h1>
                  <p className="text-sm text-slate-400">
                    Сначала подтвердите оплату курса.
                  </p>
                </div>
              </div>
              <Link
                href="/payment"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-12 w-full rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-base font-bold text-slate-950 transition hover:from-cyan-300 hover:to-emerald-300 sm:w-auto"
                )}
              >
                Перейти к оплате
              </Link>
              <p className="text-sm text-slate-400">
                Уже оплатили и создали аккаунт?{" "}
                <Link
                  href="/login"
                  className="font-medium text-cyan-300 underline-offset-4 hover:underline"
                >
                  Войти в профиль
                </Link>
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
