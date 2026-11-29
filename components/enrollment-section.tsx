import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  ClipboardCheck,
  Clock,
  CreditCard,
  FolderGit2,
  MessageCircle,
  UserPlus,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/utils";

const managerUrl = "https://t.me/piton_profi";

const lessonTimes = ["23:00", "7:00", "14:00"];

const steps: {
  icon: LucideIcon;
  title: string;
  description: string;
  highlight?: boolean;
}[] = [
  {
    icon: UserPlus,
    title: "Зарегистрироваться",
    description:
      "После подтверждённой оплаты создай аккаунт ученика и получи доступ к профилю и заданиям.",
  },
  {
    icon: CreditCard,
    title: "Оплатить переводом",
    description:
      "Открой страницу оплаты: там итоговая сумма со скидкой и реквизиты карты. Переведи деньги, подтверди оплату, а продавец одобрит заявку и откроет доступ.",
  },
  {
    icon: Clock,
    title: "Получать задания",
    description:
      "Новые задания приходят три раза в день — в 23:00, 7:00 и 14:00. Учись в удобном темпе.",
    highlight: true,
  },
  {
    icon: ClipboardCheck,
    title: "Сдавать викторины",
    description:
      "Закрепляй материал короткими проверками после каждого блока тем.",
  },
  {
    icon: FolderGit2,
    title: "Работать над проектами",
    description:
      "Собирай сайты, ботов, игры и AI-проекты в портфолио вместе с наставниками.",
  },
];

export function EnrollmentSection() {
  return (
    <section
      id="enrollment"
      className="animate-in fade-in slide-in-from-bottom-4 space-y-8 duration-700 [animation-delay:400ms]"
    >
      <div className="space-y-2">
        <Badge
          variant="outline"
          className="border-emerald-400/30 bg-emerald-400/10 text-emerald-200"
        >
          <Wallet className="size-3.5" />
          Оплата и доступ
        </Badge>
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Как получить доступ к курсу
        </h2>
        <p className="max-w-2xl text-slate-400">
          Пять шагов от оплаты до первых проектов. Итоговая сумма со скидкой и
          реквизиты для перевода доступны на отдельной странице оплаты.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-start">
        <ol className="relative space-y-4">
          <span
            aria-hidden
            className="absolute left-6 top-4 bottom-4 hidden w-px bg-gradient-to-b from-cyan-400/50 via-emerald-400/40 to-fuchsia-400/30 sm:block"
          />
          {steps.map((step, index) => (
            <li key={step.title} className="relative">
              <Card
                className={cn(
                  "border bg-slate-900/60 py-0 text-white ring-1 backdrop-blur transition hover:border-white/20",
                  step.highlight
                    ? "border-cyan-400/40 ring-cyan-400/20"
                    : "border-white/10 ring-white/5"
                )}
              >
                <CardContent className="flex items-start gap-4 p-4 sm:p-5">
                  <div className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-slate-950 text-slate-300">
                    <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-emerald-400 font-mono text-[11px] font-bold text-slate-950">
                      {index + 1}
                    </span>
                    <step.icon
                      className={cn(
                        "h-5 w-5",
                        step.highlight ? "text-cyan-300" : "text-slate-300"
                      )}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-base font-semibold text-white sm:text-lg">
                      {step.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-400">
                      {step.description}
                    </p>
                    {step.highlight ? (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {lessonTimes.map((time) => (
                          <span
                            key={time}
                            className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-1 font-mono text-xs font-semibold text-cyan-200"
                          >
                            <Clock className="h-3 w-3" />
                            {time}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ol>

        <Card className="relative overflow-hidden border border-emerald-400/25 bg-gradient-to-br from-emerald-500/10 via-slate-900/80 to-slate-950/90 py-0 text-white ring-1 ring-emerald-400/20 backdrop-blur lg:sticky lg:top-6">
          <div
            aria-hidden
            className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-emerald-400/20 blur-3xl"
          />
          <CardContent className="relative space-y-6 p-6 sm:p-7">
            <div className="space-y-2">
              <Badge
                variant="outline"
                className="border-emerald-400/30 bg-emerald-400/10 text-emerald-200"
              >
                <BadgeCheck className="size-3.5" />
                Старт обучения
              </Badge>
              <div className="text-sm text-slate-400">Стоимость курса</div>
              <div className="bg-gradient-to-r from-cyan-300 via-emerald-300 to-fuchsia-400 bg-clip-text text-4xl font-black text-transparent">
                100 000 ₽
              </div>
              <p className="text-sm text-slate-300">
                Скидки раннего набора действуют до старта потока.
              </p>
            </div>

            <div className="space-y-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm text-slate-400">
              <div className="flex items-start gap-2">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                <span>Обучение длится 2 года и включает 1000 заданий.</span>
              </div>
              <div className="flex items-start gap-2">
                <Wallet className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
                <span>
                  Итоговая сумма со скидкой и реквизиты для перевода открываются
                  на отдельной странице оплаты.
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <Link
                href="/payment"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-12 gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-7 text-base font-bold text-slate-950 shadow-[0_0_35px_-5px_rgba(34,211,238,0.7)] transition hover:from-cyan-300 hover:to-emerald-300"
                )}
              >
                Оплатить курс
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={managerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-12 gap-2 rounded-xl border-white/15 bg-white/5 px-6 text-base text-slate-100 hover:bg-white/10 hover:text-white"
                )}
              >
                <MessageCircle className="h-4 w-4" />
                Связаться с менеджером
              </a>
            </div>

            <p className="text-center text-xs leading-relaxed text-slate-500">
              Менеджер ответит на вопросы. После перевода продавец проверяет
              заявку на странице /admin и открывает доступ.
            </p>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
