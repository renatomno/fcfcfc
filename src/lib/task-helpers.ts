import { type Task, type TaskStatus } from "@/lib/types";

export function createId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `ft-${Math.random().toString(36).slice(2, 10)}`;
}

export function nowIso() {
  return new Date().toISOString();
}

export function countCompletedSubtasks(task: Task) {
  return task.subtasks.filter((subtask) => subtask.completed).length;
}

export function getSubtaskProgress(task: Task) {
  const total = task.subtasks.length;
  const completed = countCompletedSubtasks(task);

  return {
    total,
    completed,
    percentage: total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}

export function getPomodoroProgress(task: Task) {
  const completed = task.completedPomodoros;
  const estimated = task.estimatedPomodoros ?? 0;
  const hasEstimate = estimated > 0;
  const percentage = hasEstimate
    ? Math.min(100, Math.round((completed / estimated) * 100))
    : completed > 0
      ? 100
      : 0;
  const markerTotal = hasEstimate ? estimated : Math.max(1, Math.min(5, completed || 1));

  return {
    completed,
    estimated,
    hasEstimate,
    percentage,
    markerTotal,
    completedMarkers: Math.min(completed, markerTotal),
  };
}

export function getTaskProgressSnapshot(task: Task) {
  return {
    subtasks: getSubtaskProgress(task),
    pomodoros: getPomodoroProgress(task),
  };
}

export function sortTasks(tasks: Task[]) {
  const statusOrder: Record<TaskStatus, number> = {
    in_progress: 0,
    pending: 1,
    completed: 2,
  };

  return [...tasks].sort((left, right) => {
    const statusDelta = statusOrder[left.status] - statusOrder[right.status];
    if (statusDelta !== 0) {
      return statusDelta;
    }

    return (
      new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime()
    );
  });
}

export function getTaskStatusLabel(status: TaskStatus) {
  switch (status) {
    case "pending":
      return "Pendente";
    case "in_progress":
      return "Em andamento";
    case "completed":
      return "Concluída";
  }
}

export function taskHasAllSubtasksCompleted(task: Task) {
  return task.subtasks.length > 0 && task.subtasks.every((subtask) => subtask.completed);
}

export function getTaskPreviewSubtasks(task: Task, limit = 3) {
  const sorted = task.subtasks
    .filter((subtask) => !subtask.completed)
    .sort(
      (left, right) =>
        new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime(),
    );

  return {
    items: sorted.slice(0, limit),
    remaining: Math.max(0, sorted.length - limit),
  };
}

export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function formatDurationMinutes(minutes: number) {
  if (minutes < 60) {
    return `${minutes} min`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (remainingMinutes === 0) {
    return `${hours}h`;
  }

  return `${hours}h ${remainingMinutes}min`;
}

export function getPomodoroProgressLabel(task: Task) {
  const progress = getPomodoroProgress(task);

  if (progress.hasEstimate) {
    return `${progress.completed}/${progress.estimated} pomodoros`;
  }

  return progress.completed === 1
    ? "1 pomodoro concluído"
    : `${progress.completed} pomodoros concluídos`;
}
