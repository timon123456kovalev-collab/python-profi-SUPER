"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  AtSign,
  BadgeCheck,
  CalendarDays,
  Code2,
  Flame,
  GraduationCap,
  ListChecks,
  Loader2,
  Mail,
  Receipt,
  Snowflake,
  Target,
  Trophy,
  Wallet,
} from "lucide-react";
import { LogoutButton } from "@/components/logout-button";
import { FreezePanel } from "@/components/freeze-panel";
import { ProfileCourse } from "@/components/profile-course";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  getBrowserAuthSnapshot,
  getBrowserUserFullName,
  type BrowserUser,
} from "@/lib/browser-auth";
import { getPendingBrowserFreezePayment } from "@/lib/browser-freeze";
import {
  getBrowserCoursePayment,
  getBrowserPaymentById,
  type BrowserPaymentRecord,
} from "@/lib/browser-payments";
import { subscribeBrowserStorage } from "@/lib/browser-storage";
import { buildCourseProgress } from "@/lib/course-progress";
import { formatPaymentDateTime, formatRub } from "@/lib/payment";
import type { PaymentRequisites } from "@/lib/payment-requisites";
import { calculateStreak, formatStreakDays } from "@/lib/streak";

const SERVER_SNAPSHOT = "__server__";

interface ProfilePageClientProps {
  requisites: PaymentRequisites;
  requisitesConfigured: boolean;
}

function formatBirthDate(value: string): string {
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleDateString("ru-RU");
}

export function ProfilePageClient({
  requisites,
  requisitesConfigured,
}: ProfilePageClientProps) {
  const router = useRouter();
  const authSnapshot = useSyncExternalStore(
    subscribeBrowserStorage,
    getBrowserAuthSnapshot,
    () => SERVER_SNAPSHOT
  );
  const hydrated = authSnapshot !== SERVER_SNAPSHOT;

  const parsedUser = useMemo<BrowserUser | null>(() => {
    if (!hydrated || !authSnapshot) {
      return null;
    }

    try {
      return JSON.parse(authSnapshot) as BrowserUser;
    } catch {
      return null;
    }
  }, [authSnapshot, hydrated]);

  const [localUser, setLocalUser] = useState<BrowserUser | null>(null);

  const user = useMemo<BrowserUser | null>(() => {
    if (!localUser) {
      return parsedUser;
    }
    if (!parsedUser) {
      return localUser;
    }
    if (localUser.id !== parsedUser.id) {
      return parsedUser;
    }
    return localUser.updatedAt >= parsedUser.updatedAt ? localUser : parsedUser;
  }, [localUser, parsedUser]);

  const payment = useMemo<BrowserPaymentRecord | null>(() => {
    if (!user?.paymentId) {
      return null;
    }
    return getBrowserPaymentById(user.paymentId);
  }, [user]);

  useEffect(() => {
    if (hydrated && !user) {
      router.replace("/login");
    }
  }, [hydrated, user, router]);

  const progress = useMemo(
    () =>
      buildCourseProgress({
        taskProgress: user?.taskProgress,
        completedTaskIds: user?.completedTaskIds,
      }),
    [user]
  );

  const streak = useMemo(
    () => calculateStreak(user?.activityDates, user?.frozenDates),
    [user]
  );

  const pendingFreeze = useMemo(
    () => (user ? Boolean(getPendingBrowserFreezePayment(user.id)) : false),
    [user]
  );

  if (!hydrated || !user) {
    return (
      <div className="relative flex min-h-[60vh] items-center justify-center bg-[#05050b] text-white">
        <div className="flex items-center gap-3 text-slate-300">
          <Loader2 className="h-5 w-5 animate-spin text-cyan-300" />
          Загружаем профиль…
        </div>
      </div>
    );
  }

  const coursePayment = payment ?? getBrowserCoursePayment();
  const freezeBalance = user.freezeBalance ?? 0;
  const transactionNumber =
    coursePayment?.transactionRef ?? coursePayment?.id ?? "—";

  return (
    <div className="relative overflow-hidden bg-[#05050b] text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-90"
        style={{
          backgroundImage:
            "radial-gradient(55% 45% at 15% 0%, rgba(34,211,238,0.16) 0%, transparent 60%), radial-gradient(45% 45% at 90% 5%, rgba(16,185,129,0.16) 0%, transparent 60%)",
        }}
      />
      <div className="relative mx-auto w-full max-w-6xl space-y-6 px-4 py-12 sm:py-16">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            На главную
          </Link>
          <LogoutButton />
        </div>

        <Card className="border border-cyan-400/20 bg-gradient-to-br from-cyan-500/10 via-slate-900/80 to-slate-950/90 py-0 text-white ring-1 ring-cyan-400/15">
          <CardContent className="space-y-6 p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-cyan-400/15 text-cyan-300">
                <GraduationCap className="h-8 w-8" />
              </div>
              <div className="min-w-0 space-y-1">
                <Badge
                  variant="outline"
                  className="border-emerald-400/30 bg-emerald-400/10 text-emerald-200"
                >
                  аккаунт ученика
                </Badge>
                <h1 className="truncate text-3xl font-bold tracking-tight">
                  {getBrowserUserFullName(user)}
                </h1>
                <p className="flex items-center gap-2 text-sm text-slate-400">
                  <AtSign className="h-4 w-4" />
                  {user.account}
                </p>
                <p className="flex items-center gap-2 text-sm text-slate-400">
                  <Mail className="h-4 w-4" />
                  {user.email}
                </p>
                <p className="flex items-center gap-2 text-sm text-slate-400">
                  <CalendarDays className="h-4 w-4" />
                  Дата рождения: {formatBirthDate(user.birthDate)}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <div className="text-sm text-slate-400">
                    Прогресс обучения
                  </div>
                  <div className="text-2xl font-bold text-white">
                    {progress.completed} из {progress.total} заданий
                  </div>
                </div>
                <div className="bg-gradient-to-r from-cyan-300 to-emerald-300 bg-clip-text text-3xl font-black text-transparent">
                  {progress.percent}%
                </div>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400"
                  style={{ width: `${progress.percent}%` }}
                />
              </div>
              <p className="text-xs text-slate-500">
                Прогресс хранится в браузере и не теряется после перезагрузки
                или повторного входа.
              </p>
            </div>

            <div className="flex flex-col gap-3 rounded-2xl border border-orange-400/25 bg-gradient-to-r from-orange-500/15 via-slate-900/70 to-slate-950/80 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-400/15 text-orange-300">
                  <Flame className="h-7 w-7" />
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-orange-200/70">
                    Ударная серия
                  </div>
                  <div className="text-2xl font-black text-white">
                    {formatStreakDays(streak)}
                  </div>
                  <div className="text-xs text-slate-400">
                    Дней подряд с занятиями
                  </div>
                </div>
              </div>
              <p className="max-w-sm text-xs leading-relaxed text-slate-400">
                Серия растёт за каждый день с занятием и сбрасывается, если
                пропустить день без заморозки. Например, при регулярных занятиях
                в течение года серия достигает{" "}
                <span className="font-semibold text-orange-200">365 дней</span>.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-slate-500">
                  <Target className="h-3.5 w-3.5" />
                  Завершено
                </div>
                <div className="mt-1 font-semibold text-emerald-300">
                  {progress.completed}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-slate-500">
                  <ListChecks className="h-3.5 w-3.5" />В процессе
                </div>
                <div className="mt-1 font-semibold text-cyan-300">
                  {progress.inProgress}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-slate-500">
                  <Trophy className="h-3.5 w-3.5" />
                  Всего заданий
                </div>
                <div className="mt-1 font-semibold text-white">
                  {progress.total}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-slate-500">
                  <Snowflake className="h-3.5 w-3.5" />
                  Заморозки
                </div>
                <div className="mt-1 font-semibold text-white">
                  {freezeBalance}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <FreezePanel
          user={user}
          requisites={requisites}
          requisitesConfigured={requisitesConfigured}
          pending={pendingFreeze}
          onUserChange={setLocalUser}
        />

        <Card className="border border-emerald-400/20 bg-slate-900/60 py-0 text-white ring-1 ring-emerald-400/15">
          <CardContent className="space-y-5 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-400/15 text-emerald-300">
                  <Receipt className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">Оплата курса</h2>
                  <p className="text-sm text-slate-400">
                    Данные о платеже хранятся в браузере.
                  </p>
                </div>
              </div>
              <Badge
                variant="outline"
                className="border-emerald-400/30 bg-emerald-400/10 text-emerald-200"
              >
                <BadgeCheck className="size-3.5" />
                Оплата подтверждена
              </Badge>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] px-4 py-3 sm:col-span-2">
                <div className="text-[11px] uppercase tracking-wider text-emerald-200/70">
                  Номер транзакции
                </div>
                <div className="mt-1 truncate font-mono text-base font-bold tracking-wide text-emerald-100">
                  {transactionNumber}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-slate-500">
                  <Wallet className="h-3.5 w-3.5" />
                  Сумма
                </div>
                <div className="mt-1 font-semibold text-white">
                  {coursePayment ? formatRub(coursePayment.amount) : "—"}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-slate-500">
                  <CalendarDays className="h-3.5 w-3.5" />
                  Дата оплаты
                </div>
                <div className="mt-1 font-semibold text-white">
                  {formatPaymentDateTime(
                    coursePayment?.confirmedAt ??
                      coursePayment?.paidAt ??
                      coursePayment?.updatedAt
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-1">
              <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
                <Code2 className="h-6 w-6 text-cyan-300" />
                Программа обучения
              </h2>
              <p className="text-sm text-slate-400">
                {progress.total} заданий по темам курса — от основ Python до AI.
                У каждого задания три этапа: прочитать, викторина, написать код.
              </p>
            </div>
            <Badge
              variant="outline"
              className="border-white/15 bg-white/5 text-slate-300"
            >
              {progress.notStarted} не начато
            </Badge>
          </div>
        </div>

        <ProfileCourse
          modules={progress.modules}
          total={progress.total}
          completed={progress.completed}
          inProgress={progress.inProgress}
          notStarted={progress.notStarted}
        />
      </div>
    </div>
  );
}
