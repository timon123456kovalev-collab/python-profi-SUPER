"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Code2,
  HelpCircle,
  LoaderCircle,
  Lock,
  RotateCcw,
  Trophy,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  TASK_STAGES,
  type TaskStageId,
  type TaskStageProgress,
} from "@/lib/course";
import { getCurrentBrowserUser, saveBrowserUser } from "@/lib/browser-auth";
import { registerActivity } from "@/lib/streak";
import type { TaskContent } from "@/lib/task-content";
import { cn } from "@/lib/utils";

interface TaskWorkspaceProps {
  task: {
    id: string;
    number: number;
    title: string;
  };
  moduleTitle: string;
  topicTitle: string;
  content: TaskContent;
  initialStages: TaskStageProgress;
}

const STAGE_ICONS: Record<TaskStageId, LucideIcon> = {
  read: BookOpen,
  quiz: HelpCircle,
  code: Code2,
};

function firstIncompleteStage(stages: TaskStageProgress): TaskStageId {
  for (const stage of TASK_STAGES) {
    if (!stages[stage.id]) {
      return stage.id;
    }
  }
  return "code";
}

export function TaskWorkspace({
  task,
  moduleTitle,
  topicTitle,
  content,
  initialStages,
}: TaskWorkspaceProps) {
  const router = useRouter();
  const [stages, setStages] = useState<TaskStageProgress>(initialStages);
  const [activeStage, setActiveStage] = useState<TaskStageId>(() =>
    firstIncompleteStage(initialStages)
  );
  const [savingStage, setSavingStage] = useState<TaskStageId | null>(null);

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [quizResult, setQuizResult] = useState<{
    correct: number;
    total: number;
    passed: boolean;
  } | null>(null);

  const [code, setCode] = useState(content.code.starterCode);
  const [codeResult, setCodeResult] = useState<{
    passed: boolean;
    checks: { id: string; label: string; passed: boolean }[];
  } | null>(null);

  const allCompleted = stages.read && stages.quiz && stages.code;
  const completedCount = TASK_STAGES.filter((stage) => stages[stage.id]).length;

  const stageAvailability = useMemo<Record<TaskStageId, boolean>>(
    () => ({
      read: true,
      quiz: stages.read,
      code: stages.read && stages.quiz,
    }),
    [stages]
  );

  async function completeTask(): Promise<boolean> {
    setSavingStage("code");
    try {
      const user = getCurrentBrowserUser();
      if (!user) {
        throw new Error("Войдите в аккаунт, чтобы сохранить прогресс задания.");
      }

      const now = new Date().toISOString();
      const completedTaskIds = Array.from(
        new Set([...(user.completedTaskIds ?? []), task.id])
      );
      const taskProgress = {
        ...(user.taskProgress ?? {}),
        [task.id]: { read: true, quiz: true, code: true },
      };

      saveBrowserUser({
        ...user,
        completedTaskIds,
        taskProgress,
        activityDates: registerActivity(user.activityDates),
        updatedAt: now,
      });

      setStages({ read: true, quiz: true, code: true });
      return true;
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Не удалось сохранить прогресс. Попробуйте позже.";
      toast.error(message);
      return false;
    } finally {
      setSavingStage(null);
    }
  }

  function handleReadComplete() {
    setStages((prev) => ({ ...prev, read: true }));
    toast.success("Материал прочитан");
    setActiveStage("quiz");
  }

  async function handleQuizCheck() {
    const unanswered = content.quiz.filter(
      (question) => answers[question.id] === undefined
    );

    if (unanswered.length > 0) {
      toast.error("Ответьте на все вопросы викторины");
      return;
    }

    const total = content.quiz.length;
    const correct = content.quiz.filter(
      (question) => answers[question.id] === question.correctIndex
    ).length;
    const passed = correct === total;

    setQuizResult({ correct, total, passed });

    if (!passed) {
      toast.error(
        `Правильных ответов: ${correct} из ${total}. Попробуйте ещё раз.`
      );
      return;
    }

    setStages((prev) => ({ ...prev, quiz: true }));
    toast.success("Викторина пройдена");
    setActiveStage("code");
  }

  async function handleCodeCheck() {
    const checks = content.code.checks.map((check) => {
      let passed = false;
      try {
        passed = new RegExp(check.pattern, "i").test(code);
      } catch {
        passed = false;
      }
      return { id: check.id, label: check.label, passed };
    });

    const passed = checks.length > 0 && checks.every((check) => check.passed);
    setCodeResult({ passed, checks });

    if (!passed) {
      toast.error("Код пока не проходит все проверки");
      return;
    }

    const ok = await completeTask();
    if (ok) {
      toast.success("Код проверен. Задание завершено!");
    }
  }

  function selectAnswer(questionId: string, optionIndex: number) {
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
    setQuizResult(null);
  }

  function handleCancel() {
    if (allCompleted) {
      router.push("/profile");
      return;
    }

    toast("Отменить задание?", {
      description:
        "Незавершённый прогресс этого задания не сохранится. Завершённые задания и серия дней останутся.",
      action: {
        label: "Отменить задание",
        onClick: () => router.push("/profile"),
      },
      cancel: { label: "Продолжить", onClick: () => {} },
    });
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
      <div className="relative mx-auto w-full max-w-4xl space-y-6 px-4 py-12 sm:py-16">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link
            href="/profile"
            className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />К профилю
          </Link>
          <button
            type="button"
            onClick={handleCancel}
            className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
          >
            <X className="h-4 w-4" />
            Отменить задание
          </button>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className="border-cyan-400/30 bg-cyan-400/10 font-mono text-cyan-200"
            >
              Задание {task.number}
            </Badge>
            <Badge
              variant="outline"
              className="border-white/15 bg-white/5 text-slate-300"
            >
              {moduleTitle}
            </Badge>
            <Badge
              variant="outline"
              className="border-white/15 bg-white/5 text-slate-300"
            >
              {topicTitle}
            </Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {task.title}
          </h1>
          <p className="text-sm text-slate-400">
            Пройдите три этапа по порядку: прочитайте материал, ответьте на
            вопросы викторины и напишите код.
          </p>
        </div>

        {allCompleted ? (
          <Card className="border border-emerald-400/30 bg-gradient-to-br from-emerald-500/15 via-slate-900/80 to-slate-950/90 py-0 text-white ring-1 ring-emerald-400/20">
            <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-400/15 text-emerald-300">
                  <Trophy className="h-7 w-7" />
                </div>
                <div>
                  <div className="text-lg font-semibold text-emerald-200">
                    Задание завершено
                  </div>
                  <p className="text-sm text-slate-400">
                    Все три этапа пройдены. Прогресс сохранён в вашем профиле.
                  </p>
                </div>
              </div>
              <Link
                href="/profile"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:from-cyan-300 hover:to-emerald-300"
              >
                К прогрессу <ArrowRight className="h-4 w-4" />
              </Link>
            </CardContent>
          </Card>
        ) : null}

        <ol className="grid gap-2 sm:grid-cols-3">
          {TASK_STAGES.map((stage, index) => {
            const Icon = STAGE_ICONS[stage.id];
            const available = stageAvailability[stage.id];
            const done = stages[stage.id];
            const active = activeStage === stage.id;

            return (
              <li key={stage.id}>
                <button
                  type="button"
                  disabled={!available}
                  onClick={() => available && setActiveStage(stage.id)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left transition",
                    active
                      ? "border-cyan-400/50 bg-cyan-400/10"
                      : "border-white/10 bg-white/[0.03]",
                    available
                      ? "hover:border-white/25 hover:bg-white/[0.06]"
                      : "cursor-not-allowed opacity-50"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border text-sm font-semibold",
                      done
                        ? "border-emerald-400/30 bg-emerald-400/15 text-emerald-300"
                        : active
                          ? "border-cyan-400/40 bg-cyan-400/15 text-cyan-200"
                          : "border-white/10 bg-white/5 text-slate-400"
                    )}
                  >
                    {done ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : !available ? (
                      <Lock className="h-4 w-4" />
                    ) : (
                      <Icon className="h-4 w-4" />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-500">
                      Этап {index + 1}
                    </span>
                    <span className="block truncate text-sm font-medium">
                      {stage.shortLabel}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        {activeStage === "read" ? (
          <Card className="border border-white/10 bg-slate-900/60 py-0 text-white ring-1 ring-white/5">
            <CardContent className="space-y-6 p-6 sm:p-8">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-400/15 text-cyan-300">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">
                    {content.reading.title}
                  </h2>
                  <p className="text-sm text-slate-400">
                    {content.reading.lead}
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                {content.reading.sections.map((section) => (
                  <section key={section.heading} className="space-y-2">
                    <h3 className="text-base font-semibold text-white">
                      {section.heading}
                    </h3>
                    {section.body.map((paragraph) => (
                      <p
                        key={paragraph}
                        className="text-sm leading-relaxed text-slate-300"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </section>
                ))}
              </div>

              <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/5 p-4">
                <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
                  Запомните
                </div>
                <ul className="space-y-1.5">
                  {content.reading.keyPoints.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2 text-sm text-slate-300"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>

              {stages.read ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-sm text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" />
                    Материал прочитан
                  </span>
                  <Button
                    type="button"
                    onClick={() => setActiveStage("quiz")}
                    className="gap-2 bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 hover:from-cyan-300 hover:to-emerald-300"
                  >
                    К викторине <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <Button
                  type="button"
                  onClick={handleReadComplete}
                  disabled={savingStage !== null}
                  className="gap-2 bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 hover:from-cyan-300 hover:to-emerald-300"
                >
                  {savingStage === "read" ? (
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                  ) : (
                    <Check className="h-4 w-4" />
                  )}
                  Я прочитал материал
                </Button>
              )}
            </CardContent>
          </Card>
        ) : null}

        {activeStage === "quiz" ? (
          <Card className="border border-white/10 bg-slate-900/60 py-0 text-white ring-1 ring-white/5">
            <CardContent className="space-y-6 p-6 sm:p-8">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-fuchsia-400/15 text-fuchsia-300">
                  <HelpCircle className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">Викторина</h2>
                  <p className="text-sm text-slate-400">
                    Выберите один верный вариант в каждом вопросе. Для
                    завершения этапа нужно ответить на все вопросы без ошибок.
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                {content.quiz.map((question, index) => {
                  const selected = answers[question.id];
                  const showFeedback = quizResult !== null;

                  return (
                    <div
                      key={question.id}
                      className="space-y-3 rounded-xl border border-white/10 bg-white/[0.02] p-4"
                    >
                      <div className="flex items-start gap-2">
                        <span className="font-mono text-xs text-slate-500">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <p className="text-sm font-medium text-white">
                          {question.prompt}
                        </p>
                      </div>
                      <div className="grid gap-2">
                        {question.options.map((option, optionIndex) => {
                          const isSelected = selected === optionIndex;
                          const isCorrect =
                            optionIndex === question.correctIndex;
                          const isWrongSelected =
                            showFeedback && isSelected && !isCorrect;

                          return (
                            <button
                              key={option}
                              type="button"
                              onClick={() =>
                                selectAnswer(question.id, optionIndex)
                              }
                              className={cn(
                                "flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-sm transition",
                                isSelected
                                  ? "border-cyan-400/50 bg-cyan-400/10 text-white"
                                  : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:bg-white/[0.06]",
                                showFeedback && isCorrect
                                  ? "border-emerald-400/50 bg-emerald-400/10 text-emerald-100"
                                  : null,
                                isWrongSelected
                                  ? "border-red-400/50 bg-red-400/10 text-red-100"
                                  : null
                              )}
                            >
                              <span>{option}</span>
                              {showFeedback && isCorrect ? (
                                <Check className="h-4 w-4 shrink-0 text-emerald-300" />
                              ) : null}
                              {isWrongSelected ? (
                                <X className="h-4 w-4 shrink-0 text-red-300" />
                              ) : null}
                            </button>
                          );
                        })}
                      </div>
                      {showFeedback ? (
                        <p className="text-xs text-slate-400">
                          {question.explanation}
                        </p>
                      ) : null}
                    </div>
                  );
                })}
              </div>

              {quizResult ? (
                <div
                  className={cn(
                    "rounded-xl border p-4 text-sm",
                    quizResult.passed
                      ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-100"
                      : "border-red-400/30 bg-red-400/10 text-red-100"
                  )}
                >
                  <div className="font-semibold">
                    {quizResult.passed ? "Викторина пройдена" : "Есть ошибки"}
                  </div>
                  <div>
                    Правильных ответов: {quizResult.correct} из{" "}
                    {quizResult.total}.
                    {quizResult.passed
                      ? " Этап засчитан."
                      : " Исправьте ответы и проверьте снова."}
                  </div>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setAnswers({});
                    setQuizResult(null);
                  }}
                  className="gap-2 border-white/15 bg-white/[0.03] text-slate-300 hover:bg-white/10"
                >
                  <RotateCcw className="h-4 w-4" />
                  Сбросить ответы
                </Button>
                <div className="flex flex-wrap gap-2">
                  {stages.quiz ? (
                    <Button
                      type="button"
                      onClick={() => setActiveStage("code")}
                      className="gap-2 bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 hover:from-cyan-300 hover:to-emerald-300"
                    >
                      К практике <ArrowRight className="h-4 w-4" />
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      onClick={handleQuizCheck}
                      disabled={savingStage !== null}
                      className="gap-2 bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 hover:from-cyan-300 hover:to-emerald-300"
                    >
                      {savingStage === "quiz" ? (
                        <LoaderCircle className="h-4 w-4 animate-spin" />
                      ) : (
                        <Check className="h-4 w-4" />
                      )}
                      Проверить ответы
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ) : null}

        {activeStage === "code" ? (
          <Card className="border border-white/10 bg-slate-900/60 py-0 text-white ring-1 ring-white/5">
            <CardContent className="space-y-6 p-6 sm:p-8">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300">
                  <Code2 className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">
                    {content.code.title}
                  </h2>
                  <p className="text-sm text-slate-400">
                    {content.code.prompt}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Что проверяем
                </div>
                <ul className="space-y-1.5">
                  {content.code.requirements.map((requirement) => (
                    <li
                      key={requirement}
                      className="flex items-start gap-2 text-sm text-slate-300"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
                      {requirement}
                    </li>
                  ))}
                </ul>
              </div>

              <textarea
                value={code}
                onChange={(event) => {
                  setCode(event.target.value);
                  setCodeResult(null);
                }}
                spellCheck={false}
                rows={12}
                className="w-full resize-y rounded-xl border border-white/10 bg-[#07070f] p-4 font-mono text-sm leading-relaxed text-slate-100 outline-none transition focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20"
              />

              {codeResult ? (
                <div
                  className={cn(
                    "rounded-xl border p-4",
                    codeResult.passed
                      ? "border-emerald-400/30 bg-emerald-400/10"
                      : "border-red-400/30 bg-red-400/10"
                  )}
                >
                  <div
                    className={cn(
                      "text-sm font-semibold",
                      codeResult.passed ? "text-emerald-200" : "text-red-200"
                    )}
                  >
                    {codeResult.passed
                      ? "Все проверки пройдены. Код принят."
                      : "Проверка не пройдена. Исправьте код и попробуйте снова."}
                  </div>
                  <ul className="mt-2 space-y-1">
                    {codeResult.checks.map((check) => (
                      <li
                        key={check.id}
                        className="flex items-center gap-2 text-sm text-slate-300"
                      >
                        {check.passed ? (
                          <Check className="h-4 w-4 text-emerald-300" />
                        ) : (
                          <X className="h-4 w-4 text-red-300" />
                        )}
                        {check.label}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setCode(content.code.starterCode);
                    setCodeResult(null);
                  }}
                  className="gap-2 border-white/15 bg-white/[0.03] text-slate-300 hover:bg-white/10"
                >
                  <RotateCcw className="h-4 w-4" />
                  Сбросить код
                </Button>
                <Button
                  type="button"
                  onClick={handleCodeCheck}
                  disabled={savingStage !== null}
                  className="gap-2 bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 hover:from-cyan-300 hover:to-emerald-300"
                >
                  {savingStage === "code" ? (
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                  ) : (
                    <Check className="h-4 w-4" />
                  )}
                  Проверить код
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : null}

        <p className="text-center text-xs text-slate-500">
          Пройдено этапов: {completedCount} из {TASK_STAGES.length}. Задание
          засчитывается только после всех трёх этапов.
        </p>
      </div>
    </div>
  );
}
