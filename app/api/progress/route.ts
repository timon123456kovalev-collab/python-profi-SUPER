import { NextRequest, NextResponse } from "next/server";
import { getCourseTaskById, getTaskStatus } from "@/lib/course";
import { isDatabaseAvailable } from "@/lib/db";
import {
  saveUserTaskProgress,
  toPublicUser,
  type TaskProgressRecord,
  type TaskStageProgressRecord,
} from "@/lib/models";
import { getCurrentUser } from "@/lib/session";
import { registerActivity } from "@/lib/streak";
import { completeTaskProgressSchema } from "@/lib/validation/progress";

export async function POST(request: NextRequest) {
  if (!(await isDatabaseAvailable())) {
    return NextResponse.json(
      { error: "Сохранение прогресса временно недоступно. Попробуйте позже." },
      { status: 503 }
    );
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Войдите в аккаунт, чтобы сохранять прогресс." },
      { status: 401 }
    );
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Некорректный запрос. Проверьте данные." },
      { status: 400 }
    );
  }

  const parsed = completeTaskProgressSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          "Задание засчитывается только после всех трёх этапов. Проверьте данные.",
        details: parsed.error.flatten(),
      },
      { status: 400 }
    );
  }

  const task = getCourseTaskById(parsed.data.taskId);
  if (!task) {
    return NextResponse.json({ error: "Задание не найдено." }, { status: 404 });
  }

  const { taskId, stages } = parsed.data;

  const nextStages: TaskStageProgressRecord = {
    read: stages.read,
    quiz: stages.quiz,
    code: stages.code,
  };

  const status = getTaskStatus(nextStages);
  const completedTaskIds = new Set(user.completedTaskIds ?? []);
  completedTaskIds.add(taskId);

  const taskProgress: TaskProgressRecord = {
    ...(user.taskProgress ?? {}),
    [taskId]: nextStages,
  };

  try {
    const activityDates = registerActivity(user.activityDates);
    const updated = await saveUserTaskProgress(
      user.id,
      taskProgress,
      [...completedTaskIds],
      activityDates
    );

    if (!updated) {
      return NextResponse.json(
        { error: "Не удалось сохранить прогресс. Попробуйте позже." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      user: toPublicUser(updated),
      task: {
        id: taskId,
        status,
        stages: nextStages,
      },
    });
  } catch (error) {
    console.error("Ошибка сохранения прогресса:", error);
    return NextResponse.json(
      { error: "Не удалось сохранить прогресс. Попробуйте позже." },
      { status: 500 }
    );
  }
}
