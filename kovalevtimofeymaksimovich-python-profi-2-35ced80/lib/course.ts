export const TASK_STAGE_IDS = ["read", "quiz", "code"] as const;

export type TaskStageId = (typeof TASK_STAGE_IDS)[number];

export interface TaskStageInfo {
  id: TaskStageId;
  label: string;
  shortLabel: string;
}

export const TASK_STAGES: readonly TaskStageInfo[] = [
  { id: "read", label: "Прочитать материал", shortLabel: "Прочитать" },
  { id: "quiz", label: "Пройти викторину", shortLabel: "Викторина" },
  { id: "code", label: "Написать код", shortLabel: "Написать код" },
];

export type TaskStageProgress = Record<TaskStageId, boolean>;

export type TaskStatus = "not_started" | "in_progress" | "completed";

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  not_started: "Не начато",
  in_progress: "В процессе",
  completed: "Завершено",
};

export interface CourseTask {
  id: string;
  number: number;
  title: string;
  moduleId: string;
  topicId: string;
  stages: readonly TaskStageId[];
}

export interface CourseTopic {
  id: string;
  title: string;
  moduleId: string;
  tasks: CourseTask[];
}

export interface CourseModule {
  id: string;
  title: string;
  description: string;
  topics: CourseTopic[];
}

interface TopicConfig {
  id: string;
  title: string;
  taskCount: number;
}

interface ModuleConfig {
  id: string;
  title: string;
  description: string;
  topics: TopicConfig[];
}

const moduleConfigs: ModuleConfig[] = [
  {
    id: "basics",
    title: "Основы Python",
    description:
      "Стартовый блок программы: синтаксис, функции и работа со списками.",
    topics: [
      { id: "semantics", title: "Семантика языка", taskCount: 94 },
      { id: "functions", title: "Функции", taskCount: 93 },
      { id: "lists", title: "Списки", taskCount: 93 },
    ],
  },
  {
    id: "products",
    title: "Сайты, боты, игры и алгоритмы",
    description:
      "Первые прикладные проекты и алгоритмическое мышление на практике.",
    topics: [
      { id: "sites", title: "Сайты", taskCount: 70 },
      { id: "bots", title: "Боты", taskCount: 70 },
      { id: "games", title: "Игры", taskCount: 70 },
      { id: "algorithms", title: "Алгоритмы", taskCount: 70 },
    ],
  },
  {
    id: "data",
    title: "Базы данных, API и веб-разработка",
    description:
      "Связываем приложения с данными, внешними сервисами и веб-интерфейсом.",
    topics: [
      { id: "databases", title: "Базы данных", taskCount: 74 },
      { id: "api", title: "API", taskCount: 73 },
      { id: "web", title: "Веб-разработка", taskCount: 73 },
    ],
  },
  {
    id: "ai",
    title: "Машинное обучение, нейросети и AI",
    description:
      "Погружение в машинное обучение, нейросети и современные AI-инструменты.",
    topics: [
      { id: "ml", title: "Машинное обучение", taskCount: 74 },
      { id: "neural", title: "Нейросети", taskCount: 73 },
      { id: "ai", title: "AI", taskCount: 73 },
    ],
  },
];

let taskNumber = 0;

export const courseModules: CourseModule[] = moduleConfigs.map((module) => ({
  id: module.id,
  title: module.title,
  description: module.description,
  topics: module.topics.map((topic) => {
    const tasks: CourseTask[] = Array.from(
      { length: topic.taskCount },
      (_, index) => {
        taskNumber += 1;
        return {
          id: `task-${String(taskNumber).padStart(4, "0")}`,
          number: taskNumber,
          title: `${topic.title}: практика ${index + 1}`,
          moduleId: module.id,
          topicId: topic.id,
          stages: TASK_STAGE_IDS,
        };
      }
    );

    return {
      id: topic.id,
      title: topic.title,
      moduleId: module.id,
      tasks,
    };
  }),
}));

export const allCourseTasks: CourseTask[] = courseModules.flatMap((module) =>
  module.topics.flatMap((topic) => topic.tasks)
);

export const TOTAL_COURSE_TASKS = allCourseTasks.length;

const courseTaskMap = new Map(
  allCourseTasks.map((task) => [task.id, task] as const)
);

export function getCourseTaskById(id: string): CourseTask | null {
  return courseTaskMap.get(id) ?? null;
}

export function emptyTaskStages(): TaskStageProgress {
  return { read: false, quiz: false, code: false };
}

export function getTaskStatus(stages: Partial<TaskStageProgress>): TaskStatus {
  const completedStages = TASK_STAGE_IDS.filter((stage) => stages[stage]);

  if (completedStages.length === 0) {
    return "not_started";
  }

  if (completedStages.length === TASK_STAGE_IDS.length) {
    return "completed";
  }

  return "in_progress";
}
