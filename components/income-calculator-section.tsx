"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  ChevronRight,
  Sparkles,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const incomeSteps = [
  { lessons: 10, income: 10_000 },
  { lessons: 50, income: 50_000 },
  { lessons: 100, income: 100_000 },
  { lessons: 500, income: 500_000 },
  { lessons: 1000, income: 1_000_000 },
] as const;

const maxIncome = incomeSteps[incomeSteps.length - 1].income;

const formatRub = (value: number) => `${value.toLocaleString("ru-RU")} ₽`;

const costRows = [
  { label: "Кофе с собой каждый день", value: "≈ 12 000 ₽ в месяц" },
  { label: "Подписки и развлечения", value: "≈ 5 000 ₽ в месяц" },
  { label: "Один вечер с доставкой", value: "≈ 3 000 ₽" },
];

export function IncomeCalculatorSection() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const open = () => setIsOpen(true);
  const close = () => setIsOpen(false);

  return (
    <section
      id="why-price"
      className="animate-in fade-in slide-in-from-bottom-4 space-y-8 duration-700 [animation-delay:320ms]"
    >
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        aria-label="Открыть расчёт среднего дохода в месяц по числу выполненных заданий"
        className="group block w-full space-y-2 rounded-2xl text-left outline-none ring-cyan-400/40 transition focus-visible:ring-2"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Badge
            variant="outline"
            className="border-cyan-400/30 bg-cyan-400/10 text-cyan-200 transition group-hover:border-cyan-300/60 group-hover:bg-cyan-400/20"
          >
            <Calculator className="size-3.5" />
            Почему 100 000 ₽
          </Badge>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-cyan-200 transition group-hover:border-cyan-400/40 group-hover:bg-cyan-400/10 group-hover:text-cyan-100">
            Расчёт дохода по урокам
            <ChevronRight className="size-3.5 transition group-hover:translate-x-0.5" />
          </span>
        </div>
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Это всего <span className="text-cyan-300">333 ₽ в день</span> за 1000
          заданий
        </h2>
        <p className="max-w-2xl text-slate-400">
          Курс длится 2 года и включает 1000 заданий. Для расчёта берём 300 дней
          активной практики — делим стоимость на эти дни и получаем цену одной
          чашки кофе в день.
        </p>
      </button>

      <div className="grid gap-5 lg:grid-cols-2">
        <button
          type="button"
          onClick={open}
          aria-haspopup="dialog"
          aria-label="Показать расчёт среднего дохода в месяц"
          className="group text-left outline-none ring-cyan-400/40 transition hover:-translate-y-0.5 focus-visible:ring-2"
        >
          <Card className="h-full border border-cyan-400/20 bg-slate-900/60 py-0 text-white ring-1 ring-white/5 transition group-hover:border-cyan-400/40 group-hover:ring-cyan-400/20">
            <CardContent className="space-y-6 p-6 sm:p-8">
              <div className="flex items-start justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-sm font-medium text-cyan-200">
                  <Sparkles className="size-4" />
                  Посмотреть рост дохода
                </span>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-slate-300 transition group-hover:border-cyan-400/40 group-hover:bg-cyan-400/10 group-hover:text-cyan-200">
                  <ArrowRight className="size-4" />
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="text-xs uppercase tracking-wide text-slate-500">
                    Стоимость курса
                  </div>
                  <div className="mt-1 text-2xl font-bold text-white">
                    100 000 ₽
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="text-xs uppercase tracking-wide text-slate-500">
                    Заданий в курсе
                  </div>
                  <div className="mt-1 text-2xl font-bold text-cyan-300">
                    1000
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/[0.06] p-5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-sm text-slate-300">
                  <span className="text-white">100 000 ₽</span>
                  <span className="text-slate-500">÷</span>
                  <span className="text-white">300 дней</span>
                  <span className="text-slate-500">=</span>
                  <span className="text-xl font-bold text-emerald-300">
                    333 ₽ / день
                  </span>
                </div>
                <p className="mt-3 text-sm text-slate-400">
                  Или <span className="font-semibold text-white">100 ₽</span> за
                  одно задание — при 3 заданиях в день курс окупается быстрее,
                  чем кажется.
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Стоимость дня обучения</span>
                  <span className="font-semibold text-cyan-300">333 ₽</span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400"
                    style={{ width: "18%" }}
                  />
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">
                    Средний чек кофе с доставкой
                  </span>
                  <span className="font-semibold text-slate-300">≈ 400 ₽</span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-fuchsia-400 to-purple-500"
                    style={{ width: "24%" }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </button>

        <div className="space-y-4">
          {costRows.map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-5 py-4 backdrop-blur"
            >
              <span className="text-sm text-slate-300">{row.label}</span>
              <span className="text-sm font-semibold text-slate-100">
                {row.value}
              </span>
            </div>
          ))}
          <div className="rounded-xl border border-emerald-400/25 bg-emerald-400/[0.07] p-5">
            <div className="flex items-start gap-3">
              <Wallet className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
              <p className="text-sm leading-relaxed text-slate-300">
                За 1000 заданий ты получаешь практику, наставников и проекты в
                портфолио. Один оплаченный заказ после курса может перекрыть
                стоимость обучения целиком.
              </p>
            </div>
          </div>
        </div>
      </div>

      {isOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="income-calculator-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <button
            type="button"
            aria-label="Закрыть расчёт"
            onClick={close}
            className="absolute inset-0 cursor-default bg-black/75 backdrop-blur-sm"
          />

          <div className="animate-in fade-in zoom-in-95 relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border border-cyan-400/25 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 text-white shadow-[0_0_80px_-20px_rgba(34,211,238,0.6)] duration-200">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/70 to-transparent"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-cyan-400/20 blur-3xl"
            />

            <div className="relative max-h-[85vh] overflow-y-auto p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <Badge
                    variant="outline"
                    className="border-cyan-400/30 bg-cyan-400/10 text-cyan-200"
                  >
                    <TrendingUp className="size-3.5" />
                    Расчёт дохода
                  </Badge>
                  <h3
                    id="income-calculator-title"
                    className="text-2xl font-bold tracking-tight sm:text-3xl"
                  >
                    Средний доход в месяц
                  </h3>
                  <p className="max-w-md text-sm text-slate-400">
                    Чем больше заданий выполнено, тем выше доход. Пять ступеней
                    — от первых 10 заданий до полного курса из 1000.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Закрыть расчёт"
                  className="flex size-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-slate-300 transition hover:border-cyan-400/40 hover:bg-cyan-400/10 hover:text-white"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="mt-6 space-y-3">
                {incomeSteps.map((step, index) => {
                  const isMax = step.lessons === 1000;
                  const width = Math.max((step.income / maxIncome) * 100, 6);
                  return (
                    <div
                      key={step.lessons}
                      className={cn(
                        "rounded-xl border px-4 py-3.5 transition",
                        isMax
                          ? "border-emerald-400/40 bg-emerald-400/[0.08]"
                          : "border-white/10 bg-white/[0.03] hover:border-cyan-400/30 hover:bg-white/[0.05]"
                      )}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span
                            className={cn(
                              "flex size-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold",
                              isMax
                                ? "bg-emerald-400/15 text-emerald-200"
                                : "bg-cyan-400/10 text-cyan-200"
                            )}
                          >
                            {index + 1}
                          </span>
                          <div>
                            <div className="text-sm font-semibold text-white">
                              {step.lessons.toLocaleString("ru-RU")} заданий
                            </div>
                            <div className="text-xs text-slate-500">
                              выполнено в курсе
                            </div>
                          </div>
                        </div>
                        <div
                          className={cn(
                            "text-right text-lg font-bold sm:text-xl",
                            isMax ? "text-emerald-300" : "text-slate-100"
                          )}
                        >
                          {formatRub(step.income)}
                          <span className="block text-[11px] font-normal text-slate-500">
                            в среднем в месяц
                          </span>
                        </div>
                      </div>
                      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className={cn(
                            "h-full rounded-full bg-gradient-to-r",
                            isMax
                              ? "from-emerald-400 to-teal-400"
                              : "from-cyan-400 to-fuchsia-400"
                          )}
                          style={{ width: `${width}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 rounded-xl border border-cyan-400/20 bg-cyan-400/[0.06] p-4">
                <div className="flex items-center gap-2 text-sm text-slate-300">
                  <Sparkles className="size-4 shrink-0 text-cyan-300" />
                  Полный курс из 1000 заданий выводит на{" "}
                  <span className="font-bold text-emerald-300">
                    1 000 000 ₽
                  </span>{" "}
                  в месяц.
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                <Link
                  href="/payment"
                  onClick={close}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:from-cyan-300 hover:to-emerald-300"
                >
                  Перейти к оплате
                  <ArrowRight className="size-4" />
                </Link>
                <button
                  type="button"
                  onClick={close}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-cyan-400/40 hover:bg-cyan-400/10 hover:text-white"
                >
                  Вернуться на страницу
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
