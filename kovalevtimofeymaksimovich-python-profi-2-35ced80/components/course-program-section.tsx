import {
  BrainCircuit,
  Check,
  Code2,
  Database,
  Gamepad2,
  Layers,
  Rocket,
  Trophy,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type ProgramModule = {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  accent: {
    text: string;
    border: string;
    ring: string;
    glow: string;
    gradient: string;
    chip: string;
  };
  topics: string[];
};

const programModules: ProgramModule[] = [
  {
    id: "basics",
    title: "Основы Python",
    description: "Фундамент, с которого начинается весь путь разработчика.",
    icon: Code2,
    accent: {
      text: "text-cyan-300",
      border: "border-cyan-400/30",
      ring: "ring-cyan-400/20",
      glow: "shadow-[0_0_45px_-18px_rgba(34,211,238,0.8)]",
      gradient: "from-cyan-400 to-sky-500",
      chip: "bg-cyan-400/10 text-cyan-200",
    },
    topics: ["Семантика языка", "Функции", "Списки"],
  },
  {
    id: "websites",
    title: "Сайты, боты, игры и алгоритмы",
    description: "Создаём первые продукты и учимся мыслить алгоритмами.",
    icon: Gamepad2,
    accent: {
      text: "text-emerald-300",
      border: "border-emerald-400/30",
      ring: "ring-emerald-400/20",
      glow: "shadow-[0_0_45px_-18px_rgba(52,211,153,0.8)]",
      gradient: "from-emerald-400 to-teal-500",
      chip: "bg-emerald-400/10 text-emerald-200",
    },
    topics: ["Сайты", "Боты", "Игры", "Алгоритмы"],
  },
  {
    id: "data",
    title: "Базы данных, API и веб-разработка",
    description: "Связываем приложения с данными и внешними сервисами.",
    icon: Database,
    accent: {
      text: "text-fuchsia-300",
      border: "border-fuchsia-400/30",
      ring: "ring-fuchsia-400/20",
      glow: "shadow-[0_0_45px_-18px_rgba(232,121,249,0.8)]",
      gradient: "from-fuchsia-400 to-purple-500",
      chip: "bg-fuchsia-400/10 text-fuchsia-200",
    },
    topics: ["Базы данных", "API", "Веб-разработка"],
  },
  {
    id: "ai",
    title: "Машинное обучение, нейросети и AI",
    description: "Погружаемся в самую востребованную область разработки.",
    icon: BrainCircuit,
    accent: {
      text: "text-amber-300",
      border: "border-amber-400/30",
      ring: "ring-amber-400/20",
      glow: "shadow-[0_0_45px_-18px_rgba(251,191,36,0.8)]",
      gradient: "from-amber-400 to-orange-500",
      chip: "bg-amber-400/10 text-amber-200",
    },
    topics: ["Машинное обучение", "Нейросети", "AI"],
  },
];

const outcomes = [
  {
    title: "Веб-разработка",
    description: "Собственный сайт и понимание, как устроены веб-приложения.",
    icon: Layers,
  },
  {
    title: "AI",
    description: "Модели машинного обучения и первые нейросетевые проекты.",
    icon: BrainCircuit,
  },
  {
    title: "Боты",
    description: "Рабочие Telegram-боты, которые решают реальные задачи.",
    icon: Rocket,
  },
  {
    title: "Игры",
    description: "Игровые механики и алгоритмы на Python в портфолио.",
    icon: Gamepad2,
  },
];

export function CourseProgramSection() {
  return (
    <section
      id="program"
      className="animate-in fade-in slide-in-from-bottom-4 space-y-8 duration-700 [animation-delay:340ms]"
    >
      <div className="space-y-2">
        <Badge
          variant="outline"
          className="border-cyan-400/30 bg-cyan-400/10 text-cyan-200"
        >
          <Layers className="size-3.5" />
          Программа курса
        </Badge>
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Четыре блока — от основ до AI
        </h2>
        <p className="max-w-2xl text-slate-400">
          1000 заданий за 2 года собраны в понятный маршрут. Внутри каждого
          блока — темы,
          которые ты освоишь на практике.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="grid gap-5 sm:grid-cols-2">
          {programModules.map((module, index) => (
            <Card
              key={module.id}
              className={cn(
                "border bg-slate-900/60 py-0 text-white ring-1 backdrop-blur transition hover:-translate-y-1",
                module.accent.border,
                module.accent.ring
              )}
            >
              <CardContent className="flex h-full flex-col gap-4 p-6">
                <div className="flex items-start justify-between">
                  <div
                    className={cn(
                      "flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br text-slate-950",
                      module.accent.gradient
                    )}
                  >
                    <module.icon className="h-6 w-6" />
                  </div>
                  <span
                    className={cn(
                      "font-mono text-3xl font-black",
                      module.accent.text
                    )}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-lg font-semibold leading-snug text-white">
                    {module.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-400">
                    {module.description}
                  </p>
                </div>

                <ul className="mt-auto flex flex-wrap gap-2">
                  {module.topics.map((topic) => (
                    <li
                      key={topic}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
                        module.accent.chip
                      )}
                    >
                      <Check className="h-3 w-3" />
                      {topic}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="relative overflow-hidden border border-white/10 bg-gradient-to-br from-slate-900/90 via-slate-900/70 to-slate-950/90 py-0 text-white ring-1 ring-white/5 backdrop-blur">
          <div
            aria-hidden
            className="absolute -right-12 -top-12 h-44 w-44 rounded-full bg-emerald-400/15 blur-3xl"
          />
          <CardContent className="relative flex h-full flex-col gap-5 p-6">
            <div className="space-y-2">
              <Badge
                variant="outline"
                className="border-emerald-400/30 bg-emerald-400/10 text-emerald-200"
              >
                <Trophy className="size-3.5" />
                Результаты после обучения
              </Badge>
              <h3 className="text-xl font-bold tracking-tight">
                Что ты унесёшь с курса
              </h3>
              <p className="text-sm leading-relaxed text-slate-400">
                Не теорию, а готовые навыки и проекты, которые можно показать
                заказчику.
              </p>
            </div>

            <ul className="space-y-3">
              {outcomes.map((outcome) => (
                <li
                  key={outcome.title}
                  className="flex items-start gap-3 rounded-xl border border-white/5 bg-white/[0.03] p-3.5"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-400/10">
                    <outcome.icon className="h-4.5 w-4.5 text-emerald-300" />
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-sm font-semibold text-white">
                      {outcome.title}
                    </div>
                    <div className="text-xs leading-relaxed text-slate-400">
                      {outcome.description}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
