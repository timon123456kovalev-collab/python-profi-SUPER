import {
  TASK_STAGES,
  courseModules,
  getTaskStatus,
  type TaskStageId,
  type TaskStageProgress,
  type TaskStatus,
} from "./course";
import type { TaskProgressRecord } from "./models";

export interface ProfileTaskStageView {
  id: TaskStageId;
  label: string;
  shortLabel: string;
  completed: boolean;
}

export interface ProfileTaskView {
  id: string;
  number: number;
  title: string;
  status: TaskStatus;
  stages: ProfileTaskStageView[];
}

export interface ProfileTopicView {
  id: string;
  title: string;
  total: number;
  completed: number;
  tasks: ProfileTaskView[];
}

export interface ProfileModuleView {
  id: string;
  title: string;
  description: string;
  total: number;
  completed: number;
  topics: ProfileTopicView[];
}

export interface CourseProgressView {
  modules: ProfileModuleView[];
  total: number;
  completed: number;
  inProgress: number;
  notStarted: number;
  percent: number;
}

export interface ProgressSource {
  taskProgress?: TaskProgressRecord;
  completedTaskIds?: string[];
}

function resolveTaskStages(
  source: ProgressSource,
  taskId: string
): TaskStageProgress {
  if (source.completedTaskIds?.includes(taskId)) {
    return { read: true, quiz: true, code: true };
  }

  const entry = source.taskProgress?.[taskId];

  return {
    read: Boolean(entry?.read),
    quiz: Boolean(entry?.quiz),
    code: Boolean(entry?.code),
  };
}

export function buildCourseProgress(
  source: ProgressSource
): CourseProgressView {
  let completed = 0;
  let inProgress = 0;
  let total = 0;

  const modules: ProfileModuleView[] = courseModules.map((module) => {
    let moduleCompleted = 0;
    let moduleTotal = 0;

    const topics: ProfileTopicView[] = module.topics.map((topic) => {
      let topicCompleted = 0;

      const tasks: ProfileTaskView[] = topic.tasks.map((task) => {
        const stages = resolveTaskStages(source, task.id);
        const status = getTaskStatus(stages);

        total += 1;
        moduleTotal += 1;

        if (status === "completed") {
          completed += 1;
          moduleCompleted += 1;
          topicCompleted += 1;
        } else if (status === "in_progress") {
          inProgress += 1;
        }

        return {
          id: task.id,
          number: task.number,
          title: task.title,
          status,
          stages: TASK_STAGES.map((stage) => ({
            id: stage.id,
            label: stage.label,
            shortLabel: stage.shortLabel,
            completed: stages[stage.id],
          })),
        };
      });

      return {
        id: topic.id,
        title: topic.title,
        total: tasks.length,
        completed: topicCompleted,
        tasks,
      };
    });

    return {
      id: module.id,
      title: module.title,
      description: module.description,
      total: moduleTotal,
      completed: moduleCompleted,
      topics,
    };
  });

  const notStarted = total - completed - inProgress;

  return {
    modules,
    total,
    completed,
    inProgress,
    notStarted,
    percent:
      total === 0 ? 0 : Math.min(100, Math.round((completed / total) * 100)),
  };
}
