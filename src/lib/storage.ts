import {
  createDefaultArea,
  DEFAULT_AREA_ID,
  getAreaColorOption,
} from "@/lib/areas";
import { normalizeHabitWeekdays } from "@/lib/habit-helpers";
import { createId, nowIso } from "@/lib/task-helpers";
import {
  type ActivityEvent,
  type AppState,
  type Area,
  type Habit,
  type HabitCheckin,
  type Note,
  type Task,
} from "@/lib/types";

export const STORAGE_KEY = "focus-tasks:v1";
export const STORAGE_VERSION = 1;

function createSeedTask(input: {
  title: string;
  description?: string;
  areaId: string;
  status: AppState["tasks"][number]["status"];
  estimatedPomodoros?: number;
  completedPomodoros: number;
  subtasks: Array<{ title: string; completed: boolean }>;
}) {
  const timestamp = nowIso();

  return {
    id: createId(),
    title: input.title,
    description: input.description,
    areaId: input.areaId,
    status: input.status,
    estimatedPomodoros: input.estimatedPomodoros,
    completedPomodoros: input.completedPomodoros,
    createdAt: timestamp,
    updatedAt: timestamp,
    subtasks: input.subtasks.map((subtask) => ({
      id: createId(),
      title: subtask.title,
      completed: subtask.completed,
      createdAt: timestamp,
      updatedAt: timestamp,
    })),
  };
}

function createSeedHabit(input: {
  name: string;
  description?: string;
  frequencyType: Habit["frequencyType"];
  weekdays?: number[];
}) {
  const timestamp = nowIso();

  return {
    id: createId(),
    name: input.name,
    description: input.description,
    frequencyType: input.frequencyType,
    weekdays:
      input.frequencyType === "weekly_days"
        ? normalizeHabitWeekdays(input.weekdays ?? [])
        : [],
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export function getSeedState(): AppState {
  const timestamp = nowIso();
  const defaultArea = createDefaultArea(timestamp);
  const studyArea: Area = {
    id: createId(),
    name: "Estudo",
    colorId: "blue",
    createdAt: timestamp,
    updatedAt: timestamp,
  };
  const productArea: Area = {
    id: createId(),
    name: "Produto",
    colorId: "terracotta",
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  return {
    version: STORAGE_VERSION,
    areas: [defaultArea, studyArea, productArea],
    activities: [],
    tasks: [
      createSeedTask({
        title: "Estudar Economia",
        description: "Fechar o bloco da manhã com leitura, resumo e questões.",
        areaId: studyArea.id,
        status: "in_progress",
        estimatedPomodoros: 4,
        completedPomodoros: 1,
        subtasks: [
          { title: "Ler capítulo 2", completed: true },
          { title: "Fazer resumo", completed: false },
          { title: "Resolver questões", completed: false },
        ],
      }),
      createSeedTask({
        title: "Criar wireframe do app",
        description: "Esboçar as telas principais antes da implementação visual.",
        areaId: productArea.id,
        status: "pending",
        estimatedPomodoros: 3,
        completedPomodoros: 0,
        subtasks: [
          { title: "Rascunhar tela inicial", completed: false },
          { title: "Rascunhar modo foco", completed: false },
          { title: "Revisar fluxo", completed: false },
        ],
      }),
      createSeedTask({
        title: "Planejar revisão semanal",
        description: "Organizar prioridades da próxima semana.",
        areaId: defaultArea.id,
        status: "completed",
        estimatedPomodoros: 2,
        completedPomodoros: 2,
        subtasks: [
          { title: "Listar entregas", completed: true },
          { title: "Definir próximos passos", completed: true },
        ],
      }),
    ],
    habits: [
      createSeedHabit({
        name: "Academia",
        description: "Mover o corpo e ganhar consistência sem complicar.",
        frequencyType: "weekly_days",
        weekdays: [1, 3, 5],
      }),
      createSeedHabit({
        name: "Ler 10 páginas",
        description: "Um bloco curto para manter o ritmo da leitura.",
        frequencyType: "daily",
      }),
      createSeedHabit({
        name: "Meditar",
        description: "Cinco minutos para desacelerar antes do trabalho.",
        frequencyType: "daily",
      }),
    ],
    habitCheckins: [],
    notes: [],
    sessions: [],
  };
}

function normalizeAreas(value: unknown, defaultArea: Area) {
  const normalizedAreas = Array.isArray(value)
    ? value
        .filter((entry): entry is Partial<Area> => Boolean(entry && typeof entry === "object"))
        .map((entry) => ({
          id: typeof entry.id === "string" && entry.id.trim() ? entry.id : createId(),
          name:
            typeof entry.name === "string" && entry.name.trim()
              ? entry.name.trim()
              : "Nova área",
          colorId: getAreaColorOption(
            typeof entry.colorId === "string" ? entry.colorId : undefined,
          ).id,
          createdAt:
            typeof entry.createdAt === "string" && entry.createdAt
              ? entry.createdAt
              : defaultArea.createdAt,
          updatedAt:
            typeof entry.updatedAt === "string" && entry.updatedAt
              ? entry.updatedAt
              : defaultArea.updatedAt,
        }))
    : [];

  const dedupedAreas = normalizedAreas.filter(
    (area, index, collection) =>
      collection.findIndex((candidate) => candidate.id === area.id) === index,
  );

  return dedupedAreas.some((area) => area.id === DEFAULT_AREA_ID)
    ? dedupedAreas
    : [defaultArea, ...dedupedAreas];
}

function normalizeTasks(
  tasks: unknown,
  areaIds: Set<string>,
  fallbackAreaId: string,
): Task[] {
  if (!Array.isArray(tasks)) {
    return [];
  }

  return tasks.map((task) => {
    const candidate = task as Task;

    return {
      ...candidate,
      areaId:
        typeof candidate.areaId === "string" && areaIds.has(candidate.areaId)
          ? candidate.areaId
          : fallbackAreaId,
    };
  });
}

function normalizeHabits(value: unknown): Habit[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((entry): entry is Partial<Habit> => Boolean(entry && typeof entry === "object"))
    .map((entry): Habit => ({
      id: typeof entry.id === "string" && entry.id ? entry.id : createId(),
      name:
        typeof entry.name === "string" && entry.name.trim()
          ? entry.name.trim()
          : "Novo hábito",
      description:
        typeof entry.description === "string" && entry.description.trim()
          ? entry.description.trim()
          : undefined,
      frequencyType:
        entry.frequencyType === "weekly_days" ? "weekly_days" : "daily",
      weekdays: normalizeHabitWeekdays(Array.isArray(entry.weekdays) ? entry.weekdays : []),
      createdAt:
        typeof entry.createdAt === "string" && entry.createdAt
          ? entry.createdAt
          : nowIso(),
      updatedAt:
        typeof entry.updatedAt === "string" && entry.updatedAt
          ? entry.updatedAt
          : nowIso(),
      archivedAt:
        typeof entry.archivedAt === "string" && entry.archivedAt
          ? entry.archivedAt
          : undefined,
    }))
    .slice(0, 200);
}

function normalizeHabitCheckins(value: unknown): HabitCheckin[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter(
      (entry): entry is Partial<HabitCheckin> =>
        Boolean(
          entry &&
            typeof entry === "object" &&
            typeof entry.habitId === "string" &&
            typeof entry.date === "string",
        ),
    )
    .map((entry): HabitCheckin => ({
      id: typeof entry.id === "string" && entry.id ? entry.id : createId(),
      habitId: entry.habitId ?? "",
      date: entry.date ?? "",
      createdAt:
        typeof entry.createdAt === "string" && entry.createdAt
          ? entry.createdAt
          : nowIso(),
    }))
    .slice(0, 4000);
}

function normalizeNotes(value: unknown): Note[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((entry): entry is Partial<Note> => Boolean(entry && typeof entry === "object"))
    .map((entry): Note => ({
      id: typeof entry.id === "string" && entry.id ? entry.id : createId(),
      title:
        typeof entry.title === "string" && entry.title.trim()
          ? entry.title.trim()
          : "Nova nota",
      content: typeof entry.content === "string" ? entry.content : "",
      createdAt:
        typeof entry.createdAt === "string" && entry.createdAt
          ? entry.createdAt
          : nowIso(),
      updatedAt:
        typeof entry.updatedAt === "string" && entry.updatedAt
          ? entry.updatedAt
          : nowIso(),
    }))
    .slice(0, 500);
}

function normalizeActivities(value: unknown): ActivityEvent[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter(
      (
        entry,
      ): entry is Partial<ActivityEvent> & Pick<ActivityEvent, "createdAt"> =>
        Boolean(entry && typeof entry === "object" && typeof entry.createdAt === "string"),
    )
    .map((entry) => ({
      id: typeof entry.id === "string" && entry.id ? entry.id : createId(),
      type:
        entry.type === "pomodoro_completed" ||
        entry.type === "task_completed" ||
        entry.type === "subtask_completed" ||
        entry.type === "habit_completed"
          ? entry.type
          : "pomodoro_completed",
      taskId: typeof entry.taskId === "string" ? entry.taskId : undefined,
      subtaskId: typeof entry.subtaskId === "string" ? entry.subtaskId : undefined,
      habitId: typeof entry.habitId === "string" ? entry.habitId : undefined,
      taskTitle: typeof entry.taskTitle === "string" ? entry.taskTitle : undefined,
      subtaskTitle:
        typeof entry.subtaskTitle === "string" ? entry.subtaskTitle : undefined,
      habitName: typeof entry.habitName === "string" ? entry.habitName : undefined,
      createdAt: entry.createdAt,
    }))
    .slice(0, 120);
}

function normalizeState(value: unknown): AppState | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const candidate = value as Partial<AppState> & {
    distractions?: unknown;
    areas?: unknown;
    activities?: unknown;
    habits?: unknown;
    habitCheckins?: unknown;
    notes?: unknown;
  };

  if (!Array.isArray(candidate.tasks) || !Array.isArray(candidate.sessions)) {
    return null;
  }

  const timestamp = nowIso();
  const defaultArea = createDefaultArea(timestamp);
  const areas = normalizeAreas(candidate.areas, defaultArea);
  const areaIds = new Set(areas.map((area) => area.id));

  return {
    version: STORAGE_VERSION,
    areas,
    tasks: normalizeTasks(candidate.tasks, areaIds, defaultArea.id),
    habits: normalizeHabits(candidate.habits),
    habitCheckins: normalizeHabitCheckins(candidate.habitCheckins),
    notes: normalizeNotes(candidate.notes),
    sessions: candidate.sessions,
    activities: normalizeActivities(candidate.activities),
  };
}

export function loadState(storage: Storage | null | undefined = undefined): AppState {
  const target =
    storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);

  if (!target) {
    return getSeedState();
  }

  const raw = target.getItem(STORAGE_KEY);
  if (!raw) {
    return getSeedState();
  }

  try {
    const parsed = JSON.parse(raw) as unknown;
    return normalizeState(parsed) ?? getSeedState();
  } catch {
    return getSeedState();
  }
}

export function saveState(
  state: AppState,
  storage: Storage | null | undefined = undefined,
) {
  const target =
    storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);

  if (!target) {
    return;
  }

  target.setItem(STORAGE_KEY, JSON.stringify(state));
}
