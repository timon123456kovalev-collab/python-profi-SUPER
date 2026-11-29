"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Circle,
  Code2,
  HelpCircle,
  ListFilter,
  LoaderCircle,
  Shuffle,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  TASK_STATUS_LABELS,
  type TaskStageId,
  type TaskStatus,
} from "@/lib/course";
import type { ProfileModuleView, ProfileTaskView } from "@/lib/course-progress";
import { cn } from "@/lib/utils";

type StatusFilter = "all" | TaskStatus;

interface ProfileCourseProps {
  modules: ProfileModuleView[];
  total: number;
  completed: number;
  inProgress: number;
  notStarted: number;
}

const STAGE_ICONS: Record<TaskStageId, LucideIcon> = {
  read: BookOpen,
  quiz: HelpCircle,
  code: Code2,
};

const STATUS_STYLES: Record<
  TaskStatus,
  { chip: string; icon: LucideIcon; iconColor: string }
> = {
  not_started: {
    chip: "border-white/10 bg-white/5 text-slate-300",
    icon: Circle,
    iconColor: "text-slate-400",
  },
  in_progress: {
    chip: "border-cyan-400/25 bg-cyan-400/10 text-cyan-200",
    icon: LoaderCircle,
    iconColor: "text-cyan-300",
  },
  completed: {
    chip: "border-emerald-400/25 bg-emerald-400/10 text-emerald-200",
    icon: CheckCircle2,
    iconColor: "text-emerald-300",
  },
};

const MODULE_ACCENTS: Record<string, string> = {
  basics: "from-cyan-400 to-sky-500",
  products: "from-emerald-400 to-teal-500",
  data: "from-fuchsia-400 to-purple-500",
  ai: "from-amber-400 to-orange-500",
};

function TaskRow({ task }: { task: ProfileTaskView }) {
  const status = STATUS_STYLES[task.status];
  const StatusIcon = status.icon;

  return (
    <li>
      <Link
        href={`/tasks/${task.id}`}
        aria-label={`Открыть задание ${task.number}: ${task.title}. Состояние: ${TASK_STATUS_LABELS[task.status]}`}
        className="group block rounded-lg border border-white/10 bg-white/[0.02] p-3 transition hover:border-cyan-400/30 hover:bg-white/[0.05]"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
              Задание {task.number}
            </div>
            <div className="truncate text-sm font-medium text-white">
              {task.title}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <span
              className={cn(
                "inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium",
                status.chip
              )}
            >
              <StatusIcon className={cn("h-3 w-3", status.iconColor)} />
              {TASK_STATUS_LABELS[task.status]}
            </span>
            <ChevronRight className="h-4 w-4 text-slate-500 transition group-hover:text-cyan-300" />
          </div>
        </div>

        <div className="mt-2 flex flex-wrap gap-1.5">
          {task.stages.map((stage) => {
            const StageIcon = STAGE_ICONS[stage.id];

            return (
              <span
                key={stage.id}
                title={stage.label}
                className={cn(
                  "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px]",
                  stage.completed
                    ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-200"
                    : "border-white/10 bg-white/[0.03] text-slate-400"
                )}
              >
                <StageIcon className="h-3 w-3" />
                {stage.shortLabel}
              </span>
            );
          })}
        </div>
      </Link>
    </li>
  );
}

export function ProfileCourse({
  modules,
  total,
  completed,
  inProgress,
  notStarted,
}: ProfileCourseProps) {
  const [filter, setFilter] = useState<StatusFilter>("all");

  const filters: { id: StatusFilter; label: string; count: number }[] = [
    { id: "all", label: "Все задания", count: total },
    {
      id: "not_started",
      label: TASK_STATUS_LABELS.not_started,
      count: notStarted,
    },
    {
      id: "in_progress",
      label: TASK_STATUS_LABELS.in_progress,
      count: inProgress,
    },
    { id: "completed", label: TASK_STATUS_LABELS.completed, count: completed },
  ];

  const visibleModules = useMemo(() => {
    if (filter === "all") {
      return modules;
    }

    return modules
      .map((module) => ({
        ...module,
        topics: module.topics
          .map((topic) => ({
            ...topic,
            tasks: topic.tasks.filter((task) => task.status === filter),
          }))
          .filter((topic) => topic.tasks.length > 0),
      }))
      .filter((module) => module.topics.length > 0);
  }, [filter, modules]);

  const visibleTasks = visibleModules.reduce(
    (sum, module) =>
      sum +
      module.topics.reduce(
        (topicSum, topic) => topicSum + topic.tasks.length,
        0
      ),
    0
  );

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3 rounded-xl border border-cyan-400/20 bg-cyan-400/[0.06] p-3 sm:items-center">
        <Shuffle className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300 sm:mt-0" />
        <p className="text-xs leading-relaxed text-slate-300">
          Свободный порядок: открывайте любое задание в любое время. Проходить
          предыдущие не обязательно — состояние каждого задания сохраняется в
          браузере.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
          <ListFilter className="h-3.5 w-3.5" />
          Фильтр по состоянию:
        </span>
        {filters.map((item) => (
          <Button
            key={item.id}
            type="button"
            size="xs"
            variant={filter === item.id ? "default" : "outline"}
            onClick={() => setFilter(item.id)}
            className={cn(
              "gap-1.5 rounded-full",
              filter === item.id
                ? "bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950"
                : "border-white/15 bg-white/[0.03] text-slate-300 hover:bg-white/10"
            )}
          >
            {item.label}
            <span className="font-mono text-[10px] opacity-80">
              {item.count}
            </span>
          </Button>
        ))}
      </div>

      {filter !== "all" ? (
        <p className="text-xs text-slate-500">
          Показано {visibleTasks} из {total} заданий.
        </p>
      ) : null}

      {visibleModules.length === 0 ? (
        <Card className="border border-white/10 bg-slate-900/60 py-0 text-white ring-1 ring-white/5">
          <CardContent className="flex items-center gap-3 p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5">
              <Circle className="h-5 w-5 text-slate-400" />
            </div>
            <p className="text-sm text-slate-400">
              В этом состоянии пока нет ни одного задания.
            </p>
          </CardContent>
        </Card>
      ) : null}

      <div className="space-y-6">
        {visibleModules.map((module, moduleIndex) => {
          const accent =
            MODULE_ACCENTS[module.id] ?? "from-cyan-400 to-emerald-400";
          const modulePercent =
            module.total === 0
              ? 0
              : Math.round((module.completed / module.total) * 100);

          return (
            <Card
              key={module.id}
              className="border border-white/10 bg-slate-900/60 py-0 text-white ring-1 ring-white/5"
            >
              <CardContent className="space-y-5 p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br font-mono text-sm font-black text-slate-950",
                        accent
                      )}
                    >
                      {String(moduleIndex + 1).padStart(2, "0")}
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-lg font-semibold leading-tight">
                        {module.title}
                      </h3>
                      <p className="max-w-xl text-sm text-slate-400">
                        {module.description}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className="border-white/15 bg-white/5 text-slate-300"
                  >
                    {module.completed} / {module.total}
                  </Badge>
                </div>

                <div className="space-y-1.5">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className={cn(
                        "h-full rounded-full bg-gradient-to-r",
                        accent
                      )}
                      style={{ width: `${modulePercent}%` }}
                    />
                  </div>
                  <div className="text-right text-[11px] text-slate-500">
                    {modulePercent}% блока пройдено
                  </div>
                </div>

                <div className="space-y-6">
                  {module.topics.map((topic) => (
                    <section key={topic.id} className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-2">
                        <h4 className="text-sm font-semibold text-white">
                          {topic.title}
                        </h4>
                        <span className="font-mono text-[11px] text-slate-500">
                          {topic.completed} / {topic.total}
                        </span>
                      </div>

                      {topic.tasks.length === 0 ? (
                        <p className="text-xs text-slate-500">
                          Нет заданий в этом состоянии.
                        </p>
                      ) : (
                        <ul className="grid gap-2 sm:grid-cols-2 2xl:grid-cols-3">
                          {topic.tasks.map((task) => (
                            <TaskRow key={task.id} task={task} />
                          ))}
                        </ul>
                      )}
                    </section>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
