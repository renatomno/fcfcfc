"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import {
  createDefaultArea,
  getAreaColorOption,
  getFallbackAreaId,
  getRandomAreaColorId,
} from "@/lib/areas";
import { appendActivityEvent, createActivityEvent } from "@/lib/activity-helpers";
import { getLocalDateKey } from "@/lib/date-helpers";
import { normalizeHabitWeekdays } from "@/lib/habit-helpers";
import { createId, nowIso } from "@/lib/task-helpers";
import { loadState, saveState } from "@/lib/storage";
import {
  type AppState,
  type Area,
  type FocusSession,
  type Habit,
  type HabitCheckin,
  type HabitFrequencyType,
  type Note,
  type Subtask,
  type Task,
  type TaskStatus,
} from "@/lib/types";

export type CreateTaskInput = {
  title: string;
  description?: string;
  estimatedPomodoros?: number;
  subtasks?: string[];
  areaId?: string;
};

export type UpdateTaskInput = {
  title?: string;
  description?: string;
  estimatedPomodoros?: number | null;
  areaId?: string;
};

export type CreateHabitInput = {
  name: string;
  description?: string;
  frequencyType: HabitFrequencyType;
  weekdays?: number[];
};

export type UpdateHabitInput = {
  name?: string;
  description?: string;
  frequencyType?: HabitFrequencyType;
  weekdays?: number[];
  archivedAt?: string | null;
};

export type CreateNoteInput = {
  title: string;
  content: string;
};

export type UpdateNoteInput = {
  title?: string;
  content?: string;
};

type CreateAreaInput = {
  name: string;
  colorId?: string;
};

type UpdateAreaInput = {
  name?: string;
  colorId?: string;
};

type RecordFocusSessionInput = Omit<FocusSession, "id">;

type StateAction =
  | { type: "HYDRATE_STATE"; payload: AppState }
  | { type: "CREATE_TASK"; payload: CreateTaskInput }
  | { type: "UPDATE_TASK"; payload: { taskId: string; updates: UpdateTaskInput } }
  | { type: "DELETE_TASK"; payload: { taskId: string } }
  | { type: "MARK_TASK_STATUS"; payload: { taskId: string; status: TaskStatus } }
  | { type: "ADD_SUBTASK"; payload: { taskId: string; title: string } }
  | { type: "UPDATE_SUBTASK"; payload: { taskId: string; subtaskId: string; title: string } }
  | { type: "TOGGLE_SUBTASK"; payload: { taskId: string; subtaskId: string; completed?: boolean } }
  | { type: "DELETE_SUBTASK"; payload: { taskId: string; subtaskId: string } }
  | { type: "RECORD_FOCUS_SESSION"; payload: RecordFocusSessionInput }
  | { type: "CREATE_AREA"; payload: CreateAreaInput }
  | { type: "UPDATE_AREA"; payload: { areaId: string; updates: UpdateAreaInput } }
  | { type: "DELETE_AREA"; payload: { areaId: string } }
  | { type: "CREATE_HABIT"; payload: CreateHabitInput }
  | { type: "UPDATE_HABIT"; payload: { habitId: string; updates: UpdateHabitInput } }
  | { type: "DELETE_HABIT"; payload: { habitId: string } }
  | { type: "ARCHIVE_HABIT"; payload: { habitId: string } }
  | { type: "TOGGLE_HABIT_CHECKIN"; payload: { habitId: string; date?: string } }
  | { type: "CREATE_NOTE"; payload: CreateNoteInput }
  | { type: "UPDATE_NOTE"; payload: { noteId: string; updates: UpdateNoteInput } }
  | { type: "DELETE_NOTE"; payload: { noteId: string } };

const initialEmptyState: AppState = {
  version: 1,
  areas: [createDefaultArea()],
  tasks: [],
  habits: [],
  habitCheckins: [],
  notes: [],
  sessions: [],
  activities: [],
};

function updateTaskCollection(
  state: AppState,
  taskId: string,
  updater: (task: Task) => Task,
) {
  return {
    ...state,
    tasks: state.tasks.map((task) => (task.id === taskId ? updater(task) : task)),
  };
}

function updateHabitCollection(
  state: AppState,
  habitId: string,
  updater: (habit: Habit) => Habit,
) {
  return {
    ...state,
    habits: state.habits.map((habit) => (habit.id === habitId ? updater(habit) : habit)),
  };
}

function updateNoteCollection(
  state: AppState,
  noteId: string,
  updater: (note: Note) => Note,
) {
  return {
    ...state,
    notes: state.notes.map((note) => (note.id === noteId ? updater(note) : note)),
  };
}

function resolveAreaId(state: AppState, requestedAreaId?: string) {
  if (requestedAreaId && state.areas.some((area) => area.id === requestedAreaId)) {
    return requestedAreaId;
  }

  return getFallbackAreaId(state.areas);
}

function markTaskCompletedWithActivity(state: AppState, taskId: string, completedAt: string) {
  const task = state.tasks.find((candidate) => candidate.id === taskId);
  if (!task || task.status === "completed") {
    return state;
  }

  const nextState = updateTaskCollection(state, taskId, (currentTask) => ({
    ...currentTask,
    status: "completed",
    updatedAt: completedAt,
  }));

  return {
    ...nextState,
    activities: appendActivityEvent(
      nextState,
      createActivityEvent({
        type: "task_completed",
        createdAt: completedAt,
        task,
      }),
    ),
  };
}

function buildHabit(
  payload: CreateHabitInput,
  timestamp: string,
): Habit {
  return {
    id: createId(),
    name: payload.name.trim(),
    description: payload.description?.trim() || undefined,
    frequencyType: payload.frequencyType,
    weekdays:
      payload.frequencyType === "weekly_days"
        ? normalizeHabitWeekdays(payload.weekdays ?? [])
        : [],
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

function buildNote(payload: CreateNoteInput, timestamp: string): Note {
  return {
    id: createId(),
    title: payload.title.trim(),
    content: payload.content.trim(),
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export function focusTasksReducer(state: AppState, action: StateAction): AppState {
  switch (action.type) {
    case "HYDRATE_STATE":
      return action.payload;
    case "CREATE_TASK": {
      const timestamp = nowIso();
      const task: Task = {
        id: createId(),
        title: action.payload.title.trim(),
        description: action.payload.description?.trim() || undefined,
        areaId: resolveAreaId(state, action.payload.areaId),
        status: "pending",
        subtasks:
          action.payload.subtasks?.map((title) => ({
            id: createId(),
            title: title.trim(),
            completed: false,
            createdAt: timestamp,
            updatedAt: timestamp,
          })) ?? [],
        estimatedPomodoros: action.payload.estimatedPomodoros,
        completedPomodoros: 0,
        createdAt: timestamp,
        updatedAt: timestamp,
      };

      return {
        ...state,
        tasks: [task, ...state.tasks],
      };
    }
    case "UPDATE_TASK":
      return updateTaskCollection(state, action.payload.taskId, (task) => ({
        ...task,
        ...action.payload.updates,
        title: action.payload.updates.title?.trim() ?? task.title,
        description:
          action.payload.updates.description !== undefined
            ? action.payload.updates.description.trim() || undefined
            : task.description,
        areaId:
          action.payload.updates.areaId !== undefined
            ? resolveAreaId(state, action.payload.updates.areaId)
            : task.areaId,
        estimatedPomodoros:
          action.payload.updates.estimatedPomodoros === null
            ? undefined
            : action.payload.updates.estimatedPomodoros ?? task.estimatedPomodoros,
        updatedAt: nowIso(),
      }));
    case "DELETE_TASK":
      return {
        ...state,
        tasks: state.tasks.filter((task) => task.id !== action.payload.taskId),
        sessions: state.sessions.filter(
          (session) => session.taskId !== action.payload.taskId,
        ),
        activities: state.activities.filter(
          (activity) => activity.taskId !== action.payload.taskId,
        ),
      };
    case "MARK_TASK_STATUS":
      if (action.payload.status === "completed") {
        return markTaskCompletedWithActivity(state, action.payload.taskId, nowIso());
      }

      return updateTaskCollection(state, action.payload.taskId, (task) => ({
        ...task,
        status: action.payload.status,
        updatedAt: nowIso(),
      }));
    case "ADD_SUBTASK": {
      const timestamp = nowIso();
      const subtask: Subtask = {
        id: createId(),
        title: action.payload.title.trim(),
        completed: false,
        createdAt: timestamp,
        updatedAt: timestamp,
      };

      return updateTaskCollection(state, action.payload.taskId, (task) => ({
        ...task,
        subtasks: [...task.subtasks, subtask],
        updatedAt: timestamp,
      }));
    }
    case "UPDATE_SUBTASK":
      return updateTaskCollection(state, action.payload.taskId, (task) => ({
        ...task,
        subtasks: task.subtasks.map((subtask) =>
          subtask.id === action.payload.subtaskId
            ? {
                ...subtask,
                title: action.payload.title.trim(),
                updatedAt: nowIso(),
              }
            : subtask,
        ),
        updatedAt: nowIso(),
      }));
    case "TOGGLE_SUBTASK": {
      const task = state.tasks.find((candidate) => candidate.id === action.payload.taskId);
      const targetSubtask = task?.subtasks.find(
        (subtask) => subtask.id === action.payload.subtaskId,
      );

      if (!task || !targetSubtask) {
        return state;
      }

      const nextCompleted = action.payload.completed ?? !targetSubtask.completed;
      const completedAt = nowIso();
      let nextState = updateTaskCollection(state, action.payload.taskId, (currentTask) => ({
        ...currentTask,
        subtasks: currentTask.subtasks.map((subtask) =>
          subtask.id === action.payload.subtaskId
            ? {
                ...subtask,
                completed: nextCompleted,
                updatedAt: completedAt,
              }
            : subtask,
        ),
        updatedAt: completedAt,
      }));

      if (!targetSubtask.completed && nextCompleted) {
        nextState = {
          ...nextState,
          activities: appendActivityEvent(
            nextState,
            createActivityEvent({
              type: "subtask_completed",
              createdAt: completedAt,
              task,
              subtask: targetSubtask,
            }),
          ),
        };
      }

      return nextState;
    }
    case "DELETE_SUBTASK":
      return updateTaskCollection(state, action.payload.taskId, (task) => ({
        ...task,
        subtasks: task.subtasks.filter(
          (subtask) => subtask.id !== action.payload.subtaskId,
        ),
        updatedAt: nowIso(),
      }));
    case "RECORD_FOCUS_SESSION": {
      const session: FocusSession = {
        id: createId(),
        ...action.payload,
      };

      const nextState = updateTaskCollection(state, action.payload.taskId, (task) => ({
        ...task,
        completedPomodoros: task.completedPomodoros + (action.payload.completed ? 1 : 0),
        status: task.status === "pending" ? "in_progress" : task.status,
        updatedAt: action.payload.endedAt ?? nowIso(),
      }));

      return {
        ...nextState,
        activities: action.payload.completed
          ? appendActivityEvent(
              nextState,
              createActivityEvent({
                type: "pomodoro_completed",
                createdAt: action.payload.endedAt ?? nowIso(),
                task: state.tasks.find(
                  (candidate) => candidate.id === action.payload.taskId,
                ),
                subtask: action.payload.subtaskId
                  ? state.tasks
                      .find((candidate) => candidate.id === action.payload.taskId)
                      ?.subtasks.find(
                        (subtask) => subtask.id === action.payload.subtaskId,
                      ) ?? null
                  : null,
              }),
            )
          : nextState.activities,
        sessions: [session, ...state.sessions],
      };
    }
    case "CREATE_AREA": {
      const timestamp = nowIso();
      const area: Area = {
        id: createId(),
        name: action.payload.name.trim(),
        colorId: getAreaColorOption(action.payload.colorId ?? getRandomAreaColorId()).id,
        createdAt: timestamp,
        updatedAt: timestamp,
      };

      return {
        ...state,
        areas: [...state.areas, area],
      };
    }
    case "UPDATE_AREA":
      return {
        ...state,
        areas: state.areas.map((area) =>
          area.id === action.payload.areaId
            ? {
                ...area,
                name: action.payload.updates.name?.trim() || area.name,
                colorId:
                  action.payload.updates.colorId !== undefined
                    ? getAreaColorOption(action.payload.updates.colorId).id
                    : area.colorId,
                updatedAt: nowIso(),
              }
            : area,
        ),
      };
    case "DELETE_AREA": {
      if (state.areas.length <= 1) {
        return state;
      }

      const remainingAreas = state.areas.filter(
        (area) => area.id !== action.payload.areaId,
      );
      const fallbackAreaId = getFallbackAreaId(remainingAreas);

      return {
        ...state,
        areas: remainingAreas,
        tasks: state.tasks.map((task) =>
          task.areaId === action.payload.areaId
            ? { ...task, areaId: fallbackAreaId, updatedAt: nowIso() }
            : task,
        ),
      };
    }
    case "CREATE_HABIT": {
      const timestamp = nowIso();
      const habit = buildHabit(action.payload, timestamp);

      return {
        ...state,
        habits: [habit, ...state.habits],
      };
    }
    case "UPDATE_HABIT":
      return updateHabitCollection(state, action.payload.habitId, (habit) => ({
        ...habit,
        name: action.payload.updates.name?.trim() || habit.name,
        description:
          action.payload.updates.description !== undefined
            ? action.payload.updates.description.trim() || undefined
            : habit.description,
        frequencyType: action.payload.updates.frequencyType ?? habit.frequencyType,
        weekdays:
          (action.payload.updates.frequencyType ?? habit.frequencyType) === "weekly_days"
            ? normalizeHabitWeekdays(
                action.payload.updates.weekdays ?? habit.weekdays,
              )
            : [],
        archivedAt:
          action.payload.updates.archivedAt === null
            ? undefined
            : action.payload.updates.archivedAt ?? habit.archivedAt,
        updatedAt: nowIso(),
      }));
    case "ARCHIVE_HABIT":
      return updateHabitCollection(state, action.payload.habitId, (habit) => ({
        ...habit,
        archivedAt: nowIso(),
        updatedAt: nowIso(),
      }));
    case "DELETE_HABIT":
      return {
        ...state,
        habits: state.habits.filter((habit) => habit.id !== action.payload.habitId),
        habitCheckins: state.habitCheckins.filter(
          (checkin) => checkin.habitId !== action.payload.habitId,
        ),
        activities: state.activities.filter(
          (activity) => activity.habitId !== action.payload.habitId,
        ),
      };
    case "TOGGLE_HABIT_CHECKIN": {
      const targetDate = action.payload.date ?? getLocalDateKey();
      const existingCheckin = state.habitCheckins.find(
        (checkin) =>
          checkin.habitId === action.payload.habitId && checkin.date === targetDate,
      );

      if (existingCheckin) {
        return {
          ...state,
          habitCheckins: state.habitCheckins.filter(
            (checkin) => checkin.id !== existingCheckin.id,
          ),
        };
      }

      const habit = state.habits.find((candidate) => candidate.id === action.payload.habitId);
      if (!habit) {
        return state;
      }

      const createdAt = nowIso();
      const checkin: HabitCheckin = {
        id: createId(),
        habitId: habit.id,
        date: targetDate,
        createdAt,
      };

      const nextState = {
        ...state,
        habitCheckins: [checkin, ...state.habitCheckins],
      };

      return {
        ...nextState,
        activities: appendActivityEvent(
          nextState,
          createActivityEvent({
            type: "habit_completed",
            createdAt,
            habit,
          }),
        ),
      };
    }
    case "CREATE_NOTE": {
      const timestamp = nowIso();
      const note = buildNote(action.payload, timestamp);

      return {
        ...state,
        notes: [note, ...state.notes],
      };
    }
    case "UPDATE_NOTE":
      return updateNoteCollection(state, action.payload.noteId, (note) => ({
        ...note,
        title: action.payload.updates.title?.trim() || note.title,
        content:
          action.payload.updates.content !== undefined
            ? action.payload.updates.content.trim()
            : note.content,
        updatedAt: nowIso(),
      }));
    case "DELETE_NOTE":
      return {
        ...state,
        notes: state.notes.filter((note) => note.id !== action.payload.noteId),
      };
    default:
      return state;
  }
}

type FocusTasksContextValue = {
  state: AppState;
  isHydrated: boolean;
  createTask: (input: CreateTaskInput) => void;
  updateTask: (taskId: string, updates: UpdateTaskInput) => void;
  deleteTask: (taskId: string) => void;
  markTaskStatus: (taskId: string, status: TaskStatus) => void;
  addSubtask: (taskId: string, title: string) => void;
  updateSubtask: (taskId: string, subtaskId: string, title: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string, completed?: boolean) => void;
  deleteSubtask: (taskId: string, subtaskId: string) => void;
  recordFocusSession: (input: RecordFocusSessionInput) => void;
  createArea: (input: CreateAreaInput) => void;
  updateArea: (areaId: string, updates: UpdateAreaInput) => void;
  deleteArea: (areaId: string) => void;
  createHabit: (input: CreateHabitInput) => void;
  updateHabit: (habitId: string, updates: UpdateHabitInput) => void;
  deleteHabit: (habitId: string) => void;
  archiveHabit: (habitId: string) => void;
  toggleHabitCheckin: (habitId: string, date?: string) => void;
  createNote: (input: CreateNoteInput) => void;
  updateNote: (noteId: string, updates: UpdateNoteInput) => void;
  deleteNote: (noteId: string) => void;
};

const FocusTasksContext = createContext<FocusTasksContextValue | null>(null);

export function FocusTasksProvider({
  children,
  initialState,
  disablePersistence = false,
}: {
  children: ReactNode;
  initialState?: AppState;
  disablePersistence?: boolean;
}) {
  const [state, dispatch] = useReducer(
    focusTasksReducer,
    initialState ?? initialEmptyState,
    (baseState) =>
      initialState ?? (typeof window !== "undefined" ? loadState() : baseState),
  );
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const isHydrated = Boolean(initialState) || isClient;

  useEffect(() => {
    if (!isHydrated || disablePersistence) {
      return;
    }

    saveState(state);
  }, [disablePersistence, isHydrated, state]);

  const createTask = useCallback((input: CreateTaskInput) => {
    dispatch({ type: "CREATE_TASK", payload: input });
  }, []);

  const updateTask = useCallback((taskId: string, updates: UpdateTaskInput) => {
    dispatch({ type: "UPDATE_TASK", payload: { taskId, updates } });
  }, []);

  const deleteTask = useCallback((taskId: string) => {
    dispatch({ type: "DELETE_TASK", payload: { taskId } });
  }, []);

  const markTaskStatus = useCallback((taskId: string, status: TaskStatus) => {
    dispatch({ type: "MARK_TASK_STATUS", payload: { taskId, status } });
  }, []);

  const addSubtask = useCallback((taskId: string, title: string) => {
    dispatch({ type: "ADD_SUBTASK", payload: { taskId, title } });
  }, []);

  const updateSubtask = useCallback(
    (taskId: string, subtaskId: string, title: string) => {
      dispatch({ type: "UPDATE_SUBTASK", payload: { taskId, subtaskId, title } });
    },
    [],
  );

  const toggleSubtask = useCallback(
    (taskId: string, subtaskId: string, completed?: boolean) => {
      dispatch({
        type: "TOGGLE_SUBTASK",
        payload: { taskId, subtaskId, completed },
      });
    },
    [],
  );

  const deleteSubtask = useCallback((taskId: string, subtaskId: string) => {
    dispatch({ type: "DELETE_SUBTASK", payload: { taskId, subtaskId } });
  }, []);

  const recordFocusSession = useCallback((input: RecordFocusSessionInput) => {
    dispatch({ type: "RECORD_FOCUS_SESSION", payload: input });
  }, []);

  const createArea = useCallback((input: CreateAreaInput) => {
    dispatch({ type: "CREATE_AREA", payload: input });
  }, []);

  const updateArea = useCallback((areaId: string, updates: UpdateAreaInput) => {
    dispatch({ type: "UPDATE_AREA", payload: { areaId, updates } });
  }, []);

  const deleteArea = useCallback((areaId: string) => {
    dispatch({ type: "DELETE_AREA", payload: { areaId } });
  }, []);

  const createHabit = useCallback((input: CreateHabitInput) => {
    dispatch({ type: "CREATE_HABIT", payload: input });
  }, []);

  const updateHabit = useCallback((habitId: string, updates: UpdateHabitInput) => {
    dispatch({ type: "UPDATE_HABIT", payload: { habitId, updates } });
  }, []);

  const deleteHabit = useCallback((habitId: string) => {
    dispatch({ type: "DELETE_HABIT", payload: { habitId } });
  }, []);

  const archiveHabit = useCallback((habitId: string) => {
    dispatch({ type: "ARCHIVE_HABIT", payload: { habitId } });
  }, []);

  const toggleHabitCheckin = useCallback((habitId: string, date?: string) => {
    dispatch({ type: "TOGGLE_HABIT_CHECKIN", payload: { habitId, date } });
  }, []);

  const createNote = useCallback((input: CreateNoteInput) => {
    dispatch({ type: "CREATE_NOTE", payload: input });
  }, []);

  const updateNote = useCallback((noteId: string, updates: UpdateNoteInput) => {
    dispatch({ type: "UPDATE_NOTE", payload: { noteId, updates } });
  }, []);

  const deleteNote = useCallback((noteId: string) => {
    dispatch({ type: "DELETE_NOTE", payload: { noteId } });
  }, []);

  const value = useMemo<FocusTasksContextValue>(
    () => ({
      state,
      isHydrated,
      createTask,
      updateTask,
      deleteTask,
      markTaskStatus,
      addSubtask,
      updateSubtask,
      toggleSubtask,
      deleteSubtask,
      recordFocusSession,
      createArea,
      updateArea,
      deleteArea,
      createHabit,
      updateHabit,
      deleteHabit,
      archiveHabit,
      toggleHabitCheckin,
      createNote,
      updateNote,
      deleteNote,
    }),
    [
      addSubtask,
      archiveHabit,
      createArea,
      createHabit,
      createNote,
      createTask,
      deleteArea,
      deleteHabit,
      deleteNote,
      deleteSubtask,
      deleteTask,
      isHydrated,
      markTaskStatus,
      recordFocusSession,
      state,
      toggleHabitCheckin,
      toggleSubtask,
      updateArea,
      updateHabit,
      updateNote,
      updateSubtask,
      updateTask,
    ],
  );

  return (
    <FocusTasksContext.Provider value={value}>
      {children}
    </FocusTasksContext.Provider>
  );
}

export function useFocusTasks() {
  const context = useContext(FocusTasksContext);

  if (!context) {
    throw new Error("useFocusTasks must be used within FocusTasksProvider");
  }

  return context;
}
