"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Clock,
  CreditCard,
  Landmark,
  Loader2,
  Lock,
  Send,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BROWSER_PAYMENTS_STORAGE_KEY,
  createBrowserPaymentId,
  getBrowserCoursePayment,
  saveBrowserPayment,
  type BrowserPaymentRecord,
} from "@/lib/browser-payments";
import {
  PAYMENT_REQUISITES_UNAVAILABLE_MESSAGE,
  formatCardNumber,
  formatPaymentDateTime,
  formatRub,
} from "@/lib/payment";
import { manualPaymentSchema } from "@/lib/validation/payment";
import { cn } from "@/lib/utils";

export interface PriceRow {
  label: string;
  value: number;
  hint: string;
}

export interface PaymentRequisitesView {
  recipientName: string | null;
  cardNumber: string | null;
}

interface PaymentFlowProps {
  totalPrice: number;
  priceRows: ReadonlyArray<PriceRow>;
  requisites: PaymentRequisitesView;
  requisitesConfigured: boolean;
}

const PENDING_MESSAGE =
  "Оплата на проверке. Доступ откроется в течение 15 минут";

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function PaymentFlow({
  totalPrice,
  priceRows,
  requisites,
  requisitesConfigured,
}: PaymentFlowProps) {
  const router = useRouter();
  const [hydrated, setHydrated] = useState(false);
  const [payment, setPayment] = useState<BrowserPaymentRecord | null>(null);
  const [senderName, setSenderName] = useState("");
  const [paidAt, setPaidAt] = useState(todayIsoDate);
  const [transactionRef, setTransactionRef] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setPayment(getBrowserCoursePayment());
    setHydrated(true);

    const handleStorage = (event: StorageEvent) => {
      if (event.key === BROWSER_PAYMENTS_STORAGE_KEY) {
        setPayment(getBrowserCoursePayment());
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const confirmed = payment?.status === "confirmed";
  const awaitingReview = payment?.status === "pending";
  const rejectedReason =
    payment?.status === "rejected" ? payment.rejectionReason : undefined;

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
      const now = new Date().toISOString();
      const existing = getBrowserCoursePayment();

      const record: BrowserPaymentRecord = {
        id: existing?.id ?? createBrowserPaymentId(),
        kind: "course",
        status: "pending",
        amount: totalPrice,
        senderName: parsed.data.senderName,
        transactionRef: parsed.data.transactionRef || undefined,
        paidAt: parsed.data.paidAt,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
        attempts: (existing?.attempts ?? 0) + 1,
      };

      saveBrowserPayment(record);
      setPayment(record);
      toast.success("Заявка на оплату отправлена");
    } catch {
      const message = "Не удалось сохранить заявку. Попробуйте ещё раз.";
      setFormError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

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

      <div className="relative mx-auto w-full max-w-5xl space-y-8 px-4 py-12 sm:py-16">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <button
              type="button"
              onClick={() => router.push("/")}
              className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Назад
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
            >
              На главную
            </Link>
          </div>

          <div className="space-y-2">
            <Badge
              variant="outline"
              className="border-cyan-400/30 bg-cyan-400/10 text-cyan-200"
            >
              <CreditCard className="size-3.5" />
              Оплата курса «Питон-профи»
            </Badge>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Оплата курса
            </h1>
            <p className="max-w-2xl text-slate-400">
              Переведите итоговую сумму по реквизитам ниже, укажите данные
              платежа и нажмите «Подтвердить оплату». Продавец проверит перевод
              и откроет доступ.
            </p>
          </div>
        </div>

        {!hydrated ? (
          <div className="grid gap-6 lg:grid-cols-[1fr_1.05fr]">
            <Card className="border border-white/10 bg-slate-900/60 py-0 ring-1 ring-white/5">
              <CardContent className="space-y-4 p-6">
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
            <Card className="border border-white/10 bg-slate-900/60 py-0 ring-1 ring-white/5">
              <CardContent className="space-y-4 p-6">
                <Skeleton className="h-6 w-52" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-12 w-full" />
              </CardContent>
            </Card>
          </div>
        ) : confirmed ? (
          <Card className="overflow-hidden border border-emerald-400/30 bg-gradient-to-br from-emerald-500/10 via-slate-900/80 to-slate-950/90 py-0 text-white ring-1 ring-emerald-400/20">
            <CardContent className="space-y-6 p-6 sm:p-8">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-400/15 text-emerald-300">
                  <BadgeCheck className="h-8 w-8" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-2xl font-bold text-emerald-200">
                    Оплата подтверждена
                  </h2>
                  <p className="text-slate-300">
                    Продавец подтвердил перевод. Доступ к курсу открыт, заявка
                    сохранена в браузере.
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  {
                    label: "Сумма",
                    value: formatRub(payment?.amount ?? totalPrice),
                  },
                  {
                    label: "Получатель",
                    value: requisites.recipientName ?? "—",
                  },
                  {
                    label: "Дата и время",
                    value: formatPaymentDateTime(payment?.updatedAt),
                  },
                  { label: "Статус", value: "Оплата подтверждена" },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3"
                  >
                    <div className="text-[11px] uppercase tracking-wider text-slate-500">
                      {row.label}
                    </div>
                    <div className="mt-1 font-semibold text-white">
                      {row.value}
                    </div>
                  </div>
                ))}
              </div>

              <Link
                href="/register"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-12 w-full gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-7 text-base font-bold text-slate-950 shadow-[0_0_35px_-5px_rgba(34,211,238,0.7)] transition hover:from-cyan-300 hover:to-emerald-300 sm:w-auto"
                )}
              >
                Перейти к регистрации
                <ArrowRight className="h-4 w-4" />
              </Link>
            </CardContent>
          </Card>
        ) : awaitingReview ? (
          <Card className="overflow-hidden border border-amber-400/30 bg-gradient-to-br from-amber-500/10 via-slate-900/80 to-slate-950/90 py-0 text-white ring-1 ring-amber-400/20">
            <CardContent className="space-y-6 p-6 sm:p-8">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300">
                  <Clock className="h-8 w-8" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-2xl font-bold text-amber-200">
                    Оплата на проверке
                  </h2>
                  <p className="text-slate-300">{PENDING_MESSAGE}</p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  {
                    label: "Сумма",
                    value: formatRub(payment?.amount ?? totalPrice),
                  },
                  {
                    label: "Получатель",
                    value: requisites.recipientName ?? "—",
                  },
                  {
                    label: "Дата и время заявки",
                    value: formatPaymentDateTime(
                      payment?.createdAt ?? payment?.updatedAt
                    ),
                  },
                  { label: "Статус", value: "На проверке" },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3"
                  >
                    <div className="text-[11px] uppercase tracking-wider text-slate-500">
                      {row.label}
                    </div>
                    <div className="mt-1 font-semibold text-white">
                      {row.value}
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-sm text-slate-400">
                Заявка сохранена в браузере и не пропадёт после перезагрузки
                страницы. Как только продавец подтвердит перевод, доступ
                откроется.
              </p>

              <Link
                href="/"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "lg" }),
                  "h-11 w-full gap-2 rounded-xl text-slate-300 hover:bg-white/5 hover:text-white sm:w-auto"
                )}
              >
                <ArrowLeft className="h-4 w-4" />
                Отменить оплату и вернуться на главную
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_1.05fr] lg:items-start">
            <Card className="border border-white/10 bg-slate-900/60 py-0 text-white ring-1 ring-white/5">
              <CardContent className="space-y-5 p-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold">Итоговая сумма</h2>
                  <Badge
                    variant="outline"
                    className="border-emerald-400/30 bg-emerald-400/10 text-emerald-200"
                  >
                    скидка активна
                  </Badge>
                </div>

                <div className="space-y-2.5">
                  {priceRows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-start justify-between gap-4 text-sm"
                    >
                      <div>
                        <div className="text-slate-200">{row.label}</div>
                        <div className="text-xs text-slate-500">{row.hint}</div>
                      </div>
                      <div
                        className={cn(
                          "shrink-0 font-semibold",
                          row.value < 0 ? "text-emerald-300" : "text-white"
                        )}
                      >
                        {row.value < 0 ? "−" : ""}
                        {formatRub(row.value)}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between border-t border-white/10 pt-4">
                  <span className="text-sm text-slate-400">К оплате</span>
                  <span className="bg-gradient-to-r from-cyan-300 to-emerald-300 bg-clip-text text-3xl font-black text-transparent">
                    {formatRub(totalPrice)}
                  </span>
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs text-slate-400">
                  <Lock className="h-4 w-4 shrink-0 text-slate-500" />
                  Сумма рассчитывается с учётом скидок и не редактируется
                  вручную.
                </div>

                <div className="space-y-3 rounded-xl border border-cyan-400/20 bg-cyan-400/[0.06] p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-cyan-200">
                    <Landmark className="h-4 w-4" />
                    Реквизиты для перевода
                  </div>

                  {requisitesConfigured ? (
                    <div className="space-y-3">
                      <div>
                        <div className="text-[11px] uppercase tracking-wider text-slate-500">
                          Получатель
                        </div>
                        <div className="mt-1 flex items-center gap-2 text-base font-semibold text-white">
                          <UserRound className="h-4 w-4 text-cyan-300" />
                          {requisites.recipientName}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] uppercase tracking-wider text-slate-500">
                          Номер карты
                        </div>
                        <div className="mt-1 font-mono text-base font-semibold tracking-wide text-white">
                          {requisites.cardNumber
                            ? formatCardNumber(requisites.cardNumber)
                            : "—"}
                        </div>
                      </div>
                      <p className="text-xs leading-relaxed text-slate-400">
                        Переведите ровно {formatRub(totalPrice)} и сохраните
                        данные операции — они понадобятся в форме ниже.
                      </p>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-3 text-sm text-amber-100">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{PAYMENT_REQUISITES_UNAVAILABLE_MESSAGE}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="border border-cyan-400/20 bg-slate-900/60 py-0 text-white ring-1 ring-cyan-400/15">
              <CardContent className="space-y-5 p-6">
                <div className="space-y-1">
                  <h2 className="text-lg font-semibold">
                    Подтверждение оплаты
                  </h2>
                  <p className="text-sm text-slate-400">
                    Укажите, с чьего имени и когда вы перевели деньги. Продавец
                    сверит данные и подтвердит заявку.
                  </p>
                </div>

                {rejectedReason ? (
                  <div className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-3 text-sm text-red-200">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <div className="space-y-1">
                      <p className="font-semibold">Платёж не подтверждён</p>
                      <p className="text-red-200/80">{rejectedReason}</p>
                    </div>
                  </div>
                ) : null}

                {formError && formError !== rejectedReason ? (
                  <div className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-3 text-sm text-red-200">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                ) : null}

                <form className="space-y-4" onSubmit={handleSubmit}>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="senderName"
                      className="text-sm font-medium text-slate-200"
                    >
                      ФИО отправителя перевода
                    </label>
                    <Input
                      id="senderName"
                      name="senderName"
                      value={senderName}
                      onChange={(event) => setSenderName(event.target.value)}
                      placeholder="Иванов Иван Иванович"
                      autoComplete="name"
                      required
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="paidAt"
                        className="text-sm font-medium text-slate-200"
                      >
                        Дата перевода
                      </label>
                      <Input
                        id="paidAt"
                        name="paidAt"
                        type="date"
                        value={paidAt}
                        max={todayIsoDate()}
                        onChange={(event) => setPaidAt(event.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label
                        htmlFor="transactionRef"
                        className="text-sm font-medium text-slate-200"
                      >
                        Номер операции{" "}
                        <span className="text-slate-500">(необязательно)</span>
                      </label>
                      <Input
                        id="transactionRef"
                        name="transactionRef"
                        value={transactionRef}
                        onChange={(event) =>
                          setTransactionRef(event.target.value)
                        }
                        placeholder="Например, 1234567890"
                        maxLength={64}
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    disabled={submitting || !requisitesConfigured}
                    className="h-12 w-full gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-7 text-base font-bold text-slate-950 shadow-[0_0_35px_-8px_rgba(34,211,238,0.8)] transition hover:from-cyan-300 hover:to-emerald-300 disabled:opacity-60"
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
                </form>

                <Link
                  href="/"
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "lg" }),
                    "h-11 w-full gap-2 rounded-xl text-slate-300 hover:bg-white/5 hover:text-white"
                  )}
                >
                  <ArrowLeft className="h-4 w-4" />
                  Отменить оплату и вернуться на главную
                </Link>

                <p className="text-center text-xs leading-relaxed text-slate-500">
                  Реквизиты выдаются сервером. Заявка сохраняется в браузере и
                  не теряется после перезагрузки страницы.
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
