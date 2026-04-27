export type TaskStatus = "pending" | "in_progress" | "completed";
export type ActivityEventType =
  | "pomodoro_completed"
  | "task_completed"
  | "subtask_completed"
  | "habit_completed";
export type HabitFrequencyType = "daily" | "weekly_days";

export interface Area {
  id: string;
  name: string;
  colorId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  areaId: string;
  status: TaskStatus;
  subtasks: Subtask[];
  estimatedPomodoros?: number;
  completedPomodoros: number;
  createdAt: string;
  updatedAt: string;
}

export interface Habit {
  id: string;
  name: string;
  description?: string;
  frequencyType: HabitFrequencyType;
  weekdays: number[];
  createdAt: string;
  updatedAt: string;
  archivedAt?: string;
}

export interface HabitCheckin {
  id: string;
  habitId: string;
  date: string;
  createdAt: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface FocusSession {
  id: string;
  taskId: string;
  subtaskId?: string;
  durationMinutes: number;
  completed: boolean;
  startedAt: string;
  endedAt?: string;
  summary?: string;
}

export interface ActivityEvent {
  id: string;
  type: ActivityEventType;
  taskId?: string;
  subtaskId?: string;
  habitId?: string;
  taskTitle?: string;
  subtaskTitle?: string;
  habitName?: string;
  createdAt: string;
}

export interface AppState {
  version: number;
  areas: Area[];
  tasks: Task[];
  habits: Habit[];
  habitCheckins: HabitCheckin[];
  notes: Note[];
  sessions: FocusSession[];
  activities: ActivityEvent[];
}
