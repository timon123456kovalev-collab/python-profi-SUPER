"use client";

import { useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  History,
  Landmark,
  Loader2,
  Lock,
  Send,
  Snowflake,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { BrowserUser } from "@/lib/browser-auth";
import {
  BrowserFreezeError,
  createBrowserFreezePayment,
  consumeBrowserFreezeForDate,
} from "@/lib/browser-freeze";
import { FREEZE_PRICE, getMissedStreakDays } from "@/lib/freeze";
import {
  PAYMENT_REQUISITES_UNAVAILABLE_MESSAGE,
  formatCardNumber,
  formatRub,
} from "@/lib/payment";
import type { PaymentRequisites } from "@/lib/payment-requisites";
import { manualPaymentSchema } from "@/lib/validation/payment";
import { cn } from "@/lib/utils";

interface FreezePanelProps {
  user: BrowserUser;
  requisites: PaymentRequisites;
  requisitesConfigured: boolean;
  pending: boolean;
  onUserChange: (user: BrowserUser) => void;
}

function todayUtcIso() {
  return new Date().toISOString().slice(0, 10);
}

function formatDay(value: string) {
  return new Date(`${value}T00:00:00Z`).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function FreezePanel({
  user,
  requisites,
  requisitesConfigured,
  pending: initialPending,
  onUserChange,
}: FreezePanelProps) {
  const [usingDate, setUsingDate] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(initialPending);

  const [senderName, setSenderName] = useState("");
  const [paidAt, setPaidAt] = useState(todayUtcIso);
  const [transactionRef, setTransactionRef] = useState("");

  const balance = Math.max(0, user.freezeBalance ?? 0);
  const purchases = user.freezePurchases ?? [];
  const missedDays = getMissedStreakDays(user.activityDates, user.frozenDates);

  const notice = pending
    ? "Оплата на проверке. Продавец подтвердит перевод — заморозка появится на балансе после одобрения."
    : null;

  function handleUseFreeze(date: string) {
    setUsingDate(date);
    try {
      const updated = consumeBrowserFreezeForDate(user, date);
      onUserChange(updated);
      toast.success("Заморозка сохранена за пропущенный день");
    } catch (error) {
      const message =
        error instanceof BrowserFreezeError
          ? error.message
          : "Не удалось использовать заморозку";
      toast.error(message);
    } finally {
      setUsingDate(null);
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    if (!requisitesConfigured) {
      setFormError(PAYMENT_REQUISITES_UNAVAILABLE_MESSAGE);
      toast.error(PAYMENT_REQUISITES_UNAVAILABLE_MESSAGE);
      return;
    }

    const parsed = manualPaymentSchema.safeParse({
      senderName,
      paidAt,
      transactionRef: transactionRef.trim() || undefined,
    });

    if (!parsed.success) {
      const message =
        parsed.error.issues[0]?.message ?? "Проверьте данные платежа";
      setFormError(message);
      toast.error(message);
      return;
    }

    setSubmitting(true);

    try {
      createBrowserFreezePayment(user, parsed.data);
      setPending(true);
      setSenderName("");
      setTransactionRef("");
      setPaidAt(todayUtcIso());
      toast.success("Заявка на покупку заморозки отправлена на проверку");
    } catch {
      const message = "Не удалось отправить заявку. Попробуйте позже.";
      setFormError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="border border-sky-400/20 bg-gradient-to-br from-sky-500/10 via-slate-900/80 to-slate-950/90 py-0 text-white ring-1 ring-sky-400/15">
      <CardContent className="space-y-6 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-400/15 text-sky-300">
              <Snowflake className="h-7 w-7" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight">
                Заморозки серии
              </h2>
              <p className="text-sm text-slate-400">
                Пропущенный день можно закрыть заморозкой — серия сохранится.
              </p>
            </div>
          </div>
          <Badge
            variant="outline"
            className="border-sky-400/30 bg-sky-400/10 text-sky-200"
          >
            {formatRub(FREEZE_PRICE)} за штуку
          </Badge>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-slate-500">
              <Snowflake className="h-3.5 w-3.5" />
              Баланс заморозок
            </div>
            <div className="mt-1 text-3xl font-black text-sky-200">
              {balance}
            </div>
            <div className="text-xs text-slate-500">
              Цена одной заморозки — {formatRub(FREEZE_PRICE)}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-slate-500">
              <CalendarDays className="h-3.5 w-3.5" />
              Пропущенные дни
            </div>
            <div className="mt-1 text-3xl font-black text-white">
              {missedDays.length}
            </div>
            <div className="text-xs text-slate-500">
              Дней без занятия, которые можно закрыть заморозкой
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-white">
            Сохранить серию за пропущенный день
          </h3>
          {missedDays.length === 0 ? (
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5">
                <CheckCircle2 className="h-4 w-4 text-emerald-300" />
              </div>
              <p className="text-sm text-slate-400">
                Пропущенных дней нет — серия под контролем.
              </p>
            </div>
          ) : (
            <ul className="space-y-2">
              {missedDays.map((day) => (
                <li
                  key={day}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5"
                >
                  <span className="flex items-center gap-2 text-sm text-slate-200">
                    <CalendarDays className="h-4 w-4 text-sky-300" />
                    {formatDay(day)}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    disabled={balance <= 0 || usingDate === day}
                    onClick={() => handleUseFreeze(day)}
                    className={cn(
                      "gap-1.5 rounded-full",
                      balance > 0
                        ? "bg-gradient-to-r from-sky-400 to-cyan-400 text-slate-950 hover:from-sky-300 hover:to-cyan-300"
                        : "bg-white/10 text-slate-400"
                    )}
                  >
                    {usingDate === day ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Замораживаем…
                      </>
                    ) : (
                      <>
                        <Snowflake className="h-3.5 w-3.5" />
                        Заморозить за 1
                      </>
                    )}
                  </Button>
                </li>
              ))}
            </ul>
          )}
          {balance <= 0 && missedDays.length > 0 ? (
            <p className="text-xs text-amber-200/80">
              На балансе нет заморозок. Купите заморозку за{" "}
              {formatRub(FREEZE_PRICE)} ниже.
            </p>
          ) : null}
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_1.05fr] lg:items-start">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Landmark className="h-4 w-4 text-sky-300" />
              <h3 className="text-sm font-semibold text-white">
                Реквизиты для перевода
              </h3>
            </div>
            <dl className="space-y-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm">
              <div className="flex items-start justify-between gap-4">
                <dt className="text-slate-500">Имя получателя</dt>
                <dd className="text-right font-medium text-slate-100">
                  {requisites.recipientName ?? "—"}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-slate-500">Номер карты</dt>
                <dd className="text-right font-mono font-semibold tracking-wide text-slate-100">
                  {requisites.cardNumber
                    ? formatCardNumber(requisites.cardNumber)
                    : "—"}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-slate-500">Сумма</dt>
                <dd className="text-right font-semibold text-sky-200">
                  {formatRub(FREEZE_PRICE)}
                </dd>
              </div>
            </dl>
            {!requisitesConfigured ? (
              <div className="flex items-start gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-3 text-sm text-amber-100">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{PAYMENT_REQUISITES_UNAVAILABLE_MESSAGE}</span>
              </div>
            ) : null}
            <p className="rounded-lg border border-sky-400/20 bg-sky-400/5 px-3 py-2 text-xs leading-relaxed text-sky-100/80">
              Переведите ровно {formatRub(FREEZE_PRICE)} по реквизитам и укажите
              данные платежа. Продавец проверит перевод и зачислит заморозку.
            </p>

            <div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-slate-400" />
                <h3 className="text-sm font-semibold text-white">
                  История покупок
                </h3>
              </div>
              {purchases.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Покупок пока нет. История сохранится после подтверждения
                  перевода.
                </p>
              ) : (
                <ul className="space-y-2">
                  {[...purchases].reverse().map((purchase) => (
                    <li
                      key={purchase.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-medium text-slate-200">
                          {formatDay(purchase.paidAt.slice(0, 10))}
                        </div>
                        <div className="truncate font-mono text-[11px] text-slate-500">
                          {purchase.transactionRef}
                        </div>
                      </div>
                      <span className="shrink-0 font-semibold text-emerald-300">
                        +1 за {formatRub(purchase.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-emerald-300" />
              <h3 className="text-sm font-semibold text-white">
                Подтвердить перевод за заморозку
              </h3>
            </div>

            {notice ? (
              <div className="flex items-start gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-3 text-sm text-amber-100">
                <Clock className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{notice}</span>
              </div>
            ) : null}

            {formError ? (
              <div className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-3 text-sm text-red-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            ) : null}

            {pending ? (
              <p className="text-sm text-slate-400">
                Заявка сохранена в браузере. После одобрения на /admin заморозка
                появится на балансе.
              </p>
            ) : (
              <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="space-y-1.5">
                  <label
                    htmlFor="freeze-senderName"
                    className="text-sm font-medium text-slate-200"
                  >
                    ФИО отправителя
                  </label>
                  <Input
                    id="freeze-senderName"
                    name="senderName"
                    autoComplete="name"
                    placeholder="Иванов Иван Иванович"
                    value={senderName}
                    onChange={(event) => setSenderName(event.target.value)}
                    className="border-white/15 bg-white/5 text-white placeholder:text-slate-500"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <span className="text-sm font-medium text-slate-200">
                      Сумма перевода, ₽
                    </span>
                    <div className="flex h-9 items-center justify-between rounded-md border border-white/15 bg-white/5 px-3 text-sm font-semibold text-white">
                      <span>{formatRub(FREEZE_PRICE)}</span>
                      <Lock className="h-3.5 w-3.5 text-slate-500" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="freeze-paidAt"
                      className="text-sm font-medium text-slate-200"
                    >
                      Дата платежа
                    </label>
                    <Input
                      id="freeze-paidAt"
                      name="paidAt"
                      type="date"
                      max={todayUtcIso()}
                      value={paidAt}
                      onChange={(event) => setPaidAt(event.target.value)}
                      className="border-white/15 bg-white/5 text-white placeholder:text-slate-500"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="freeze-transactionRef"
                    className="text-sm font-medium text-slate-200"
                  >
                    Номер операции{" "}
                    <span className="text-slate-500">(необязательно)</span>
                  </label>
                  <Input
                    id="freeze-transactionRef"
                    name="transactionRef"
                    placeholder="Например, 1234567890"
                    value={transactionRef}
                    onChange={(event) => setTransactionRef(event.target.value)}
                    maxLength={64}
                    className="border-white/15 bg-white/5 text-white placeholder:text-slate-500"
                  />
                </div>

                <Button
                  type="submit"
                  size="lg"
                  disabled={submitting || !requisitesConfigured}
                  className="h-12 w-full gap-2 rounded-xl bg-gradient-to-r from-sky-400 to-cyan-400 px-7 text-base font-bold text-slate-950 shadow-[0_0_35px_-8px_rgba(56,189,248,0.8)] transition hover:from-sky-300 hover:to-cyan-300 disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Отправляем заявку…
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Подтвердить оплату
                    </>
                  )}
                </Button>

                <p className="text-center text-xs leading-relaxed text-slate-500">
                  Заморозка зачисляется только после одобрения перевода
                  продавцом на странице /admin.
                </p>
              </form>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
