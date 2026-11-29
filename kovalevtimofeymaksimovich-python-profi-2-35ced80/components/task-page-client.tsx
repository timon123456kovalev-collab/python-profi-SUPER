"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { TaskWorkspace } from "@/components/task-workspace";
import { getBrowserAuthSnapshot, type BrowserUser } from "@/lib/browser-auth";
import { subscribeBrowserStorage } from "@/lib/browser-storage";
import type { TaskStageProgress } from "@/lib/course";
import type { TaskContent } from "@/lib/task-content";

const SERVER_SNAPSHOT = "__server__";

interface TaskPageClientProps {
  task: {
    id: string;
    number: number;
    title: string;
  };
  moduleTitle: string;
  topicTitle: string;
  content: TaskContent;
}

function resolveInitialStages(
  taskId: string,
  user: BrowserUser | null
): TaskStageProgress {
  if (user?.completedTaskIds?.includes(taskId)) {
    return { read: true, quiz: true, code: true };
  }

  return { read: false, quiz: false, code: false };
}

export function TaskPageClient({
  task,
  moduleTitle,
  topicTitle,
  content,
}: TaskPageClientProps) {
  const router = useRouter();
  const authSnapshot = useSyncExternalStore(
    subscribeBrowserStorage,
    getBrowserAuthSnapshot,
    () => SERVER_SNAPSHOT
  );
  const hydrated = authSnapshot !== SERVER_SNAPSHOT;

  const user = useMemo<BrowserUser | null>(() => {
    if (!hydrated || !authSnapshot) {
      return null;
    }

    try {
      return JSON.parse(authSnapshot) as BrowserUser;
    } catch {
      return null;
    }
  }, [authSnapshot, hydrated]);

  useEffect(() => {
    if (hydrated && !user) {
      router.replace("/login");
    }
  }, [hydrated, user, router]);

  const initialStages = useMemo(
    () => resolveInitialStages(task.id, user),
    [task.id, user]
  );

  if (!hydrated || !user) {
    return (
      <div className="relative flex min-h-[60vh] items-center justify-center bg-[#05050b] text-white">
        <div className="flex items-center gap-3 text-slate-300">
          <Loader2 className="h-5 w-5 animate-spin text-cyan-300" />
          Загружаем задание…
        </div>
      </div>
    );
  }

  return (
    <TaskWorkspace
      task={task}
      moduleTitle={moduleTitle}
      topicTitle={topicTitle}
      content={content}
      initialStages={initialStages}
    />
  );
}
