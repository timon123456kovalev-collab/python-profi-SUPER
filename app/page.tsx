"use client";

import {
  ArrowRight,
  BadgePercent,
  Clock,
  Gift,
  GraduationCap,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button-variants";
import { IncomeCalculatorSection } from "@/components/income-calculator-section";
import { MentorsSection } from "@/components/mentors-section";
import { CourseProgramSection } from "@/components/course-program-section";
import { EnrollmentSection } from "@/components/enrollment-section";
import { cn } from "@/lib/utils";

const chartPoints = [
  { month: "Старт", value: 100000 },
  { month: "Неделя 1", value: 260000 },
  { month: "Неделя 2", value: 430000 },
  { month: "Неделя 3", value: 680000 },
  { month: "Неделя 4", value: 1000000 },
];

const discounts = [
  {
    icon: Users,
    accent: "cyan",
    label: "Первые 100 клиентов",
    value: "−10%",
    description: "Ранний набор забирает скидку 10% от полной стоимости курса.",
    progress: 72,
    progressLabel: "72 из 100 мест занято",
  },
  {
    icon: Gift,
    accent: "fuchsia",
    label: "1000-й клиент",
    value: "−20%",
    description:
      "Юбилейный участник получает максимальную скидку 20% на весь курс.",
    progress: 46,
    progressLabel: "460 из 1000 мест занято",
  },
  {
    icon: Clock,
    accent: "emerald",
    label: "Оплата за 3 дня",
    value: "−5 000 ₽",
    description:
      "Оплати в первые 3 дня после заявки и забери 5 000 ₽ бонусом к заказу.",
    progress: 33,
    progressLabel: "Осталось 2 дня из 3",
  },
] as const;

const accentStyles = {
  cyan: {
    text: "text-cyan-300",
    border: "border-cyan-400/30",
    glow: "bg-cyan-400/10",
    bar: "from-cyan-400 to-sky-500",
    ring: "ring-cyan-400/20",
  },
  fuchsia: {
    text: "text-fuchsia-300",
    border: "border-fuchsia-400/30",
    glow: "bg-fuchsia-400/10",
    bar: "from-fuchsia-400 to-purple-500",
    ring: "ring-fuchsia-400/20",
  },
  emerald: {
    text: "text-emerald-300",
    border: "border-emerald-400/30",
    glow: "bg-emerald-400/10",
    bar: "from-emerald-400 to-teal-500",
    ring: "ring-emerald-400/20",
  },
} as const;

export default function HomePage() {
  const maxValue = chartPoints[chartPoints.length - 1].value;
  const width = 620;
  const height = 240;
  const padX = 8;
  const padY = 16;
  const coordinates = chartPoints.map((point, index) => {
    const x = padX + (index / (chartPoints.length - 1)) * (width - padX * 2);
    const y = height - padY - (point.value / maxValue) * (height - padY * 2);
    return { ...point, x, y };
  });
  const linePath = coordinates
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`
    )
    .join(" ");
  const areaPath = `${linePath} L ${coordinates[coordinates.length - 1].x.toFixed(1)} ${height - padY} L ${coordinates[0].x.toFixed(1)} ${height - padY} Z`;

  return (
    <div className="relative overflow-hidden bg-[#05050b] text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-90"
        style={{
          backgroundImage:
            "radial-gradient(60% 50% at 15% 0%, rgba(34,211,238,0.18) 0%, transparent 60%), radial-gradient(50% 45% at 90% 10%, rgba(217,70,239,0.18) 0%, transparent 60%), radial-gradient(45% 45% at 50% 100%, rgba(16,185,129,0.12) 0%, transparent 60%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.16]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(148,163,184,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.35) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage:
            "radial-gradient(ellipse 80% 60% at 50% 0%, black 20%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 80% 60% at 50% 0%, black 20%, transparent 75%)",
        }}
      />

      <div className="relative mx-auto w-full max-w-6xl space-y-24 px-4 py-16 sm:py-20">
        <section className="animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-8">
              <Badge
                variant="outline"
                className="border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-cyan-200"
              >
                <Sparkles className="size-3.5" />
                Игровой курс «Питон-профи»
              </Badge>

              <div className="space-y-5">
                <h1 className="font-heading text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
                  <span className="block text-slate-400">100 000 ₽</span>
                  <span className="my-2 flex items-center gap-3 text-cyan-300">
                    <ArrowRight className="h-8 w-8 shrink-0 sm:h-10 sm:w-10" />
                    <span className="bg-gradient-to-r from-cyan-300 via-emerald-300 to-fuchsia-400 bg-clip-text text-transparent drop-shadow-[0_0_25px_rgba(34,211,238,0.35)]">
                      1 000 000 ₽
                    </span>
                  </span>
                  <span className="block text-2xl font-semibold text-slate-200 sm:text-3xl">
                    за месяц
                  </span>
                </h1>
                <p className="max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
                  1000 заданий Python за 2 года, наставники-персонажи и практика
                  каждый день. Пройди путь от новичка до уверенного разработчика
                  и выйди на доход миллион за первый месяц.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <a
                  href="/payment"
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "h-12 gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-7 text-base font-bold text-slate-950 shadow-[0_0_35px_-5px_rgba(34,211,238,0.7)] transition hover:from-cyan-300 hover:to-emerald-300"
                  )}
                >
                  Перейти к оплате
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#why-price"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-12 rounded-xl border-white/15 bg-white/5 px-6 text-base text-slate-100 hover:bg-white/10 hover:text-white"
                  )}
                >
                  Почему 100 000 ₽?
                </a>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-2">
                {[
                  { icon: GraduationCap, value: "1000", label: "заданий" },
                  { icon: Zap, value: "3×", label: "задания в день" },
                  { icon: Wallet, value: "2 года", label: "обучения" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-3 backdrop-blur"
                  >
                    <stat.icon className="mb-1.5 h-4 w-4 text-cyan-300" />
                    <div className="text-lg font-bold text-white">
                      {stat.value}
                    </div>
                    <div className="text-xs text-slate-400">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <Card className="relative overflow-hidden border border-cyan-400/20 bg-gradient-to-br from-slate-900/90 to-slate-950/90 py-0 text-white shadow-[0_0_60px_-20px_rgba(34,211,238,0.5)] ring-1 ring-cyan-400/20">
              <div
                aria-hidden
                className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-cyan-400/20 blur-3xl"
              />
              <CardContent className="relative space-y-5 p-6">
                <div className="flex items-center justify-between">
                  <Badge
                    variant="outline"
                    className="border-emerald-400/30 bg-emerald-400/10 text-emerald-200"
                  >
                    <TrendingUp className="size-3.5" />
                    Прогноз роста
                  </Badge>
                  <span className="text-xs text-slate-400">цель месяца</span>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest text-slate-500">
                    Доход к концу месяца
                  </p>
                  <p className="mt-1 bg-gradient-to-r from-cyan-300 to-emerald-300 bg-clip-text text-4xl font-black text-transparent">
                    1 000 000 ₽
                  </p>
                </div>
                <div className="space-y-3">
                  {[
                    { label: "Стартовый капитал", value: "100 000 ₽" },
                    { label: "Прирост за месяц", value: "+900 000 ₽" },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.03] px-3 py-2.5 text-sm"
                    >
                      <span className="text-slate-400">{row.label}</span>
                      <span className="font-semibold text-white">
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Прогресс цели</span>
                    <span className="text-cyan-300">100%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div className="h-full w-full rounded-full bg-gradient-to-r from-cyan-400 via-emerald-400 to-fuchsia-400" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        <section
          id="growth"
          className="animate-in fade-in slide-in-from-bottom-4 space-y-8 duration-700 [animation-delay:120ms]"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <Badge
                variant="outline"
                className="border-cyan-400/30 bg-cyan-400/10 text-cyan-200"
              >
                <TrendingUp className="size-3.5" />
                График роста дохода
              </Badge>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Как растёт доход за месяц
              </h2>
              <p className="max-w-2xl text-slate-400">
                Стартовые 100 000 ₽ превращаются в 1 000 000 ₽: каждый блок
                заданий открывает новые заказы и увеличивает доход.
              </p>
            </div>
            <div className="flex gap-6 text-sm">
              <div>
                <div className="text-xs text-slate-500">Старт</div>
                <div className="font-semibold text-slate-200">100 000 ₽</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Финиш</div>
                <div className="font-semibold text-emerald-300">
                  1 000 000 ₽
                </div>
              </div>
            </div>
          </div>

          <Card className="border border-white/10 bg-slate-900/60 py-0 text-white ring-1 ring-white/5 backdrop-blur">
            <CardContent className="p-5 sm:p-7">
              <svg
                viewBox={`0 0 ${width} ${height}`}
                className="h-64 w-full sm:h-72"
                role="img"
                aria-label="График роста дохода от 100 000 до 1 000 000 рублей за месяц"
              >
                <defs>
                  <linearGradient id="incomeArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="incomeLine" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#22d3ee" />
                    <stop offset="60%" stopColor="#34d399" />
                    <stop offset="100%" stopColor="#e879f9" />
                  </linearGradient>
                </defs>

                {[0.25, 0.5, 0.75, 1].map((ratio) => {
                  const y = height - padY - ratio * (height - padY * 2);
                  return (
                    <line
                      key={ratio}
                      x1={padX}
                      x2={width - padX}
                      y1={y}
                      y2={y}
                      stroke="rgba(148,163,184,0.15)"
                      strokeDasharray="4 6"
                    />
                  );
                })}

                <path d={areaPath} fill="url(#incomeArea)" />
                <path
                  d={linePath}
                  fill="none"
                  stroke="url(#incomeLine)"
                  strokeWidth={4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{
                    filter: "drop-shadow(0 0 8px rgba(34,211,238,0.6))",
                  }}
                />

                {coordinates.map((point) => (
                  <g key={point.month}>
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r={6}
                      fill="#05050b"
                      stroke="#22d3ee"
                      strokeWidth={3}
                    />
                    <text
                      x={point.x}
                      y={height - 2}
                      textAnchor="middle"
                      className="fill-slate-500"
                      fontSize="11"
                    >
                      {point.month}
                    </text>
                  </g>
                ))}
              </svg>

              <div className="mt-4 grid gap-3 sm:grid-cols-5">
                {chartPoints.map((point) => (
                  <div
                    key={point.month}
                    className="rounded-lg border border-white/5 bg-white/[0.03] px-3 py-2"
                  >
                    <div className="text-[11px] text-slate-500">
                      {point.month}
                    </div>
                    <div className="text-sm font-semibold text-slate-100">
                      {point.value.toLocaleString("ru-RU")} ₽
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>

        <section
          id="discounts"
          className="animate-in fade-in slide-in-from-bottom-4 space-y-8 duration-700 [animation-delay:200ms]"
        >
          <div className="space-y-2">
            <Badge
              variant="outline"
              className="border-fuchsia-400/30 bg-fuchsia-400/10 text-fuchsia-200"
            >
              <BadgePercent className="size-3.5" />
              Скидки и бонусы
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Забери свой бонус до старта
            </h2>
            <p className="max-w-2xl text-slate-400">
              Три условия действуют одновременно — выгоднее всего оплатить в
              первые дни и попасть в ранний набор.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {discounts.map((item) => {
              const accent = accentStyles[item.accent];
              return (
                <Card
                  key={item.label}
                  className={cn(
                    "border bg-slate-900/60 py-0 text-white ring-1 backdrop-blur transition hover:-translate-y-1",
                    accent.border,
                    accent.ring
                  )}
                >
                  <CardContent className="flex h-full flex-col gap-4 p-6">
                    <div className="flex items-start justify-between">
                      <div
                        className={cn(
                          "flex h-11 w-11 items-center justify-center rounded-xl",
                          accent.glow
                        )}
                      >
                        <item.icon className={cn("h-5 w-5", accent.text)} />
                      </div>
                      <span
                        className={cn(
                          "text-3xl font-black tracking-tight",
                          accent.text
                        )}
                      >
                        {item.value}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-lg font-semibold text-white">
                        {item.label}
                      </h3>
                      <p className="text-sm leading-relaxed text-slate-400">
                        {item.description}
                      </p>
                    </div>
                    <div className="mt-auto space-y-2 pt-2">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>{item.progressLabel}</span>
                        <span className={accent.text}>{item.progress}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className={cn(
                            "h-full rounded-full bg-gradient-to-r",
                            accent.bar
                          )}
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        <IncomeCalculatorSection />

        <MentorsSection />

        <CourseProgramSection />

        <EnrollmentSection />

        <section className="animate-in fade-in slide-in-from-bottom-4 duration-700 [animation-delay:380ms]">
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-r from-slate-900 via-slate-900/80 to-slate-950 p-8 text-center sm:p-12">
            <div
              aria-hidden
              className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent"
            />
            <h2 className="mx-auto max-w-2xl text-2xl font-bold tracking-tight sm:text-3xl">
              Готов превратить <span className="text-cyan-300">100 000 ₽</span>{" "}
              в <span className="text-emerald-300">1 000 000 ₽</span>?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-slate-400">
              Забронируй место в раннем наборе и зафиксируй скидку до старта.
            </p>
            <a
              href="/payment"
              className={cn(
                buttonVariants({ size: "lg" }),
                "mt-7 h-12 gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-8 text-base font-bold text-slate-950 shadow-[0_0_40px_-8px_rgba(34,211,238,0.8)] transition hover:from-cyan-300 hover:to-emerald-300"
              )}
            >
              Перейти к оплате
              <ArrowRight className="h-4 w-4" />
            </a>
            <p className="mt-4 text-sm text-slate-500">
              Продавец может открыть{" "}
              <a
                href="/admin"
                className="font-medium text-slate-300 underline-offset-4 hover:text-white hover:underline"
              >
                страницу заявок
              </a>{" "}
              по паролю.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
