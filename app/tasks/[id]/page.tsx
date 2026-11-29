import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TaskPageClient } from "@/components/task-page-client";
import { courseModules, getCourseTaskById } from "@/lib/course";
import { getTaskContent } from "@/lib/task-content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Задание — Питон-профи",
  description: "Задание из трёх этапов: чтение, викторина и код.",
};

export default async function TaskPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const task = getCourseTaskById(id);
  if (!task) {
    notFound();
  }

  const courseModule = courseModules.find(
    (module) => module.id === task.moduleId
  );
  const topic = courseModule?.topics.find((item) => item.id === task.topicId);

  return (
    <TaskPageClient
      task={{ id: task.id, number: task.number, title: task.title }}
      moduleTitle={courseModule?.title ?? "Курс"}
      topicTitle={topic?.title ?? "Тема"}
      content={getTaskContent(task)}
    />
  );
}
