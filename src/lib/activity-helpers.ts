import { createId } from "@/lib/task-helpers";
import {
  type ActivityEvent,
  type ActivityEventType,
  type AppState,
  type Habit,
  type Task,
} from "@/lib/types";

const RECENT_EVENT_WINDOW_MS = 15_000;

export function createActivityEvent(input: {
  type: ActivityEventType;
  createdAt: string;
  task?: Pick<Task, "id" | "title"> | null;
  subtask?: { id: string; title: string } | null;
  habit?: Pick<Habit, "id" | "name"> | null;
}): ActivityEvent {
  return {
    id: createId(),
    type: input.type,
    taskId: input.task?.id,
    subtaskId: input.subtask?.id,
    habitId: input.habit?.id,
    taskTitle: input.task?.title,
    subtaskTitle: input.subtask?.title,
    habitName: input.habit?.name,
    createdAt: input.createdAt,
  };
}

export function shouldAppendActivityEvent(
  activities: ActivityEvent[],
  candidate: Omit<ActivityEvent, "id">,
) {
  const candidateTimestamp = new Date(candidate.createdAt).getTime();

  return !activities.some((event) => {
    if (
      event.type !== candidate.type ||
      event.taskId !== candidate.taskId ||
      event.subtaskId !== candidate.subtaskId ||
      event.habitId !== candidate.habitId
    ) {
      return false;
    }

    const eventTimestamp = new Date(event.createdAt).getTime();
    return Math.abs(candidateTimestamp - eventTimestamp) < RECENT_EVENT_WINDOW_MS;
  });
}

export function appendActivityEvent(
  state: AppState,
  candidate: Omit<ActivityEvent, "id">,
) {
  if (!shouldAppendActivityEvent(state.activities, candidate)) {
    return state.activities;
  }

  return [{ ...candidate, id: createId() }, ...state.activities].slice(0, 120);
}

export function sortActivities(activities: ActivityEvent[]) {
  return [...activities].sort(
    (left, right) =>
      new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime(),
  );
}

export function getActivityLabel(event: ActivityEvent) {
  switch (event.type) {
    case "pomodoro_completed":
      return `Pomodoro concluído em ${event.taskTitle ?? "task"}`;
    case "subtask_completed":
      return event.subtaskTitle ?? "Subtask";
    case "task_completed":
      return `Task concluída: ${event.taskTitle ?? "Task"}`;
    case "habit_completed":
      return `Hábito concluído: ${event.habitName ?? "Hábito"}`;
  }
}

export function formatRelativeActivityDate(value: string, now = new Date()) {
  const date = new Date(value);
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60_000);

  if (diffMinutes < 1) {
    return "agora";
  }

  if (diffMinutes < 60) {
    return `há ${diffMinutes} min`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `há ${diffHours}h`;
  }

  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const startOfYesterday = new Date(startOfToday);
  startOfYesterday.setDate(startOfYesterday.getDate() - 1);

  if (date >= startOfYesterday && date < startOfToday) {
    return "ontem";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getStartOfWeek(reference = new Date()) {
  const date = new Date(reference);
  const day = date.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  date.setDate(date.getDate() + diff);
  date.setHours(0, 0, 0, 0);
  return date;
}

export function getActivitySummary(activities: ActivityEvent[], now = new Date()) {
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const startOfWeek = getStartOfWeek(now);

  const todayActivities = activities.filter(
    (event) => new Date(event.createdAt).getTime() >= startOfToday.getTime(),
  );
  const weekActivities = activities.filter(
    (event) => new Date(event.createdAt).getTime() >= startOfWeek.getTime(),
  );

  return {
    today: summarizeActivityBucket(todayActivities),
    week: summarizeActivityBucket(weekActivities),
  };
}

function summarizeActivityBucket(activities: ActivityEvent[]) {
  const uniqueTaskIds = new Set(
    activities
      .map((event) => event.taskId)
      .filter((taskId): taskId is string => Boolean(taskId)),
  );

  return {
    pomodoros: activities.filter((event) => event.type === "pomodoro_completed").length,
    tasksAdvanced: uniqueTaskIds.size,
    tasksCompleted: activities.filter((event) => event.type === "task_completed").length,
  };
}
