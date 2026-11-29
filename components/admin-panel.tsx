"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  CheckCheck,
  Clock,
  Loader2,
  LogOut,
  Receipt,
  RefreshCw,
  UserCheck,
  UserX,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BROWSER_PAYMENTS_STORAGE_KEY,
  getSortedBrowserPayments,
  type BrowserPaymentRecord,
  type BrowserPaymentStatus,
} from "@/lib/browser-payments";
import { approveBrowserPaymentWithFreeze } from "@/lib/browser-freeze";
import { formatPaymentDateTime, formatRub } from "@/lib/payment";
import { cn } from "@/lib/utils";

const statusConfig: Record<
  BrowserPaymentStatus,
  { label: string; icon: typeof BadgeCheck; className: string }
> = {
  confirmed: {
    label: "Оплата подтверждена",
    icon: BadgeCheck,
    className: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200",
  },
  pending: {
    label: "На проверке",
    icon: Clock,
    className: "border-amber-400/30 bg-amber-400/10 text-amber-200",
  },
  rejected: {
    label: "Отклонена",
    icon: XCircle,
    className: "border-red-400/30 bg-red-400/10 text-red-200",
  },
};

interface AdminPanelProps {
  recipientName: string | null;
}

export function AdminPanel({ recipientName }: AdminPanelProps) {
  const router = useRouter();
  const [payments, setPayments] = useState<BrowserPaymentRecord[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const loadPayments = useCallback(() => {
    setPayments(getSortedBrowserPayments());
  }, []);

  useEffect(() => {
    loadPayments();
    setHydrated(true);

    const handleStorage = (event: StorageEvent) => {
      if (event.key === BROWSER_PAYMENTS_STORAGE_KEY) {
        loadPayments();
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [loadPayments]);

  const pendingCount = payments.filter(
    (payment) => payment.status === "pending"
  ).length;
  const confirmedCount = payments.filter(
    (payment) => payment.status === "confirmed"
  ).length;

  function handleRefresh() {
    setRefreshing(true);
    setError(null);
    try {
      loadPayments();
      toast.success("Заявки обновлены");
    } catch {
      const message = "Не удалось обновить заявки";
      setError(message);
      toast.error(message);
    } finally {
      setRefreshing(false);
    }
  }

  function handleApprove(id: string) {
    setApprovingId(id);
    setError(null);

    try {
      const updated = approveBrowserPaymentWithFreeze(id);
      if (!updated) {
        throw new Error("Заявка не найдена. Обновите список.");
      }

      setPayments((current) =>
        current.map((payment) => (payment.id === id ? updated : payment))
      );
      toast.success(
        updated.kind === "freeze"
          ? "Оплата подтверждена. Заморозка зачислена на баланс ученика."
          : "Оплата подтверждена. Доступ покупателя открыт."
      );
    } catch (approveError) {
      const message =
        approveError instanceof Error
          ? approveError.message
          : "Не удалось подтвердить заявку";
      setError(message);
      toast.error(message);
    } finally {
      setApprovingId(null);
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      router.refresh();
    } catch {
      toast.error("Не удалось выйти");
      setLoggingOut(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          На главную
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="h-10 gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-4 font-semibold text-slate-950 transition hover:from-cyan-300 hover:to-emerald-300 disabled:opacity-60"
          >
            {refreshing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Обновить
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleLogout}
            disabled={loggingOut}
            className="h-10 gap-2 rounded-xl border-white/15 bg-white/5 text-slate-200 hover:bg-white/10 hover:text-white"
          >
            {loggingOut ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogOut className="h-4 w-4" />
            )}
            Выйти
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <Badge
          variant="outline"
          className="border-cyan-400/30 bg-cyan-400/10 text-cyan-200"
        >
          <Receipt className="size-3.5" />
          Кабинет продавца
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Заявки на оплату
        </h1>
        <p className="max-w-2xl text-slate-400">
          Проверьте перевод по реквизитам и нажмите «Одобрить». После
          подтверждения покупатель сразу получает доступ к регистрации или
          профилю.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
          <div className="text-[11px] uppercase tracking-wider text-slate-500">
            Всего заявок
          </div>
          <div className="mt-1 text-2xl font-bold text-white">
            {payments.length}
          </div>
        </div>
        <div className="rounded-xl border border-amber-400/20 bg-amber-400/[0.06] px-4 py-3">
          <div className="text-[11px] uppercase tracking-wider text-amber-200/70">
            На проверке
          </div>
          <div className="mt-1 text-2xl font-bold text-amber-200">
            {pendingCount}
          </div>
        </div>
        <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] px-4 py-3">
          <div className="text-[11px] uppercase tracking-wider text-emerald-200/70">
            Подтверждено
          </div>
          <div className="mt-1 text-2xl font-bold text-emerald-300">
            {confirmedCount}
          </div>
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      ) : null}

      {!hydrated ? (
        <div className="space-y-3">
          {[0, 1].map((index) => (
            <Card
              key={index}
              className="border border-white/10 bg-slate-900/60 py-0 ring-1 ring-white/5"
            >
              <CardContent className="space-y-4 p-5">
                <Skeleton className="h-7 w-32" />
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                </div>
                <Skeleton className="h-11 w-32" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : payments.length === 0 ? (
        <Card className="border border-white/10 bg-slate-900/60 py-0 text-white ring-1 ring-white/5">
          <CardContent className="flex flex-col items-center gap-3 p-10 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/5 text-slate-400">
              <Receipt className="h-7 w-7" />
            </div>
            <p className="text-slate-300">Пока нет заявок на оплату.</p>
            <p className="text-sm text-slate-500">
              Как только покупатель подтвердит перевод, заявка появится здесь.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {payments.map((payment) => {
            const status = statusConfig[payment.status];
            const StatusIcon = status.icon;
            const approving = approvingId === payment.id;
            const buyerFullName = payment.buyerFullName?.trim();
            const buyerAccount = payment.buyerAccount?.trim();
            const registered = Boolean(buyerFullName || buyerAccount);

            return (
              <Card
                key={payment.id}
                className="border border-white/10 bg-slate-900/60 py-0 text-white ring-1 ring-white/5"
              >
                <CardContent className="space-y-4 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="text-[11px] uppercase tracking-wider text-slate-500">
                        Сумма к оплате
                      </div>
                      <div className="text-2xl font-black text-white">
                        {formatRub(payment.amount)}
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className={cn("gap-1.5", status.className)}
                    >
                      <StatusIcon className="size-3.5" />
                      {status.label}
                    </Badge>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
                      <div className="text-[11px] uppercase tracking-wider text-slate-500">
                        Получатель
                      </div>
                      <div className="mt-1 font-semibold text-white">
                        {recipientName ?? "—"}
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
                      <div className="text-[11px] uppercase tracking-wider text-slate-500">
                        Дата и время заявки
                      </div>
                      <div className="mt-1 font-semibold text-white">
                        {formatPaymentDateTime(payment.createdAt)}
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
                      <div className="text-[11px] uppercase tracking-wider text-slate-500">
                        Дата перевода
                      </div>
                      <div className="mt-1 font-semibold text-white">
                        {payment.paidAt
                          ? formatPaymentDateTime(`${payment.paidAt}T00:00:00Z`)
                          : "—"}
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
                      <div className="text-[11px] uppercase tracking-wider text-slate-500">
                        Номер операции
                      </div>
                      <div className="mt-1 truncate font-mono text-sm font-semibold text-white">
                        {payment.transactionRef ?? payment.id}
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
                      <div className="text-[11px] uppercase tracking-wider text-slate-500">
                        Тип оплаты
                      </div>
                      <div className="mt-1 font-semibold text-white">
                        {payment.kind === "freeze" ? "Заморозка серии" : "Курс"}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-sm">
                    {registered ? (
                      <>
                        <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                        <div>
                          <div className="font-semibold text-white">
                            Покупатель зарегистрирован
                          </div>
                          <div className="text-slate-300">
                            {buyerFullName || payment.senderName}
                            {buyerAccount ? (
                              <>
                                {" · аккаунт "}
                                <span className="font-mono text-cyan-200">
                                  {buyerAccount}
                                </span>
                              </>
                            ) : null}
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <UserX className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                        <div>
                          <div className="font-semibold text-slate-200">
                            Покупатель ещё не зарегистрировался
                          </div>
                          <div className="text-slate-500">
                            {payment.senderName
                              ? `Отправитель перевода: ${payment.senderName}`
                              : "Аккаунт появится здесь после регистрации."}
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  {payment.status !== "confirmed" ? (
                    <Button
                      type="button"
                      onClick={() => handleApprove(payment.id)}
                      disabled={approving}
                      className="h-11 w-full gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-5 font-bold text-slate-950 transition hover:from-emerald-300 hover:to-cyan-300 disabled:opacity-60 sm:w-auto"
                    >
                      {approving ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Подтверждаем…
                        </>
                      ) : (
                        <>
                          <CheckCheck className="h-4 w-4" />
                          Одобрить
                        </>
                      )}
                    </Button>
                  ) : (
                    <div className="flex items-center gap-2 text-sm font-medium text-emerald-300">
                      <BadgeCheck className="h-4 w-4" />
                      Оплата подтверждена
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
