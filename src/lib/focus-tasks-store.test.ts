import { AREA_COLOR_OPTIONS, DEFAULT_AREA_ID } from "@/lib/areas";
import { focusTasksReducer } from "@/lib/focus-tasks-store";
import { getSeedState } from "@/lib/storage";
import { vi } from "vitest";

describe("focusTasksReducer", () => {
  it("creates tasks with the fallback area and manages subtasks", () => {
    const seeded = getSeedState();

    const created = focusTasksReducer(seeded, {
      type: "CREATE_TASK",
      payload: { title: "Revisar edital" },
    });
    const createdTask = created.tasks[0];

    expect(createdTask?.title).toBe("Revisar edital");
    expect(createdTask?.status).toBe("pending");
    expect(createdTask?.areaId).toBe(DEFAULT_AREA_ID);

    const withSubtask = focusTasksReducer(created, {
      type: "ADD_SUBTASK",
      payload: { taskId: createdTask!.id, title: "Separar tópicos" },
    });

    const subtask = withSubtask.tasks[0]?.subtasks[0];
    expect(subtask?.title).toBe("Separar tópicos");

    const toggled = focusTasksReducer(withSubtask, {
      type: "TOGGLE_SUBTASK",
      payload: { taskId: createdTask!.id, subtaskId: subtask!.id, completed: true },
    });

    expect(toggled.tasks[0]?.subtasks[0]?.completed).toBe(true);
    expect(toggled.activities[0]?.type).toBe("subtask_completed");
    expect(toggled.activities[0]?.subtaskTitle).toBe("Separar tópicos");
  });

  it("creates and updates areas with palette colors", () => {
    const seeded = getSeedState();
    const randomSpy = vi.spyOn(Math, "random").mockReturnValue(0.2);

    const withArea = focusTasksReducer(seeded, {
      type: "CREATE_AREA",
      payload: { name: "Pesquisa" },
    });

    const createdArea = withArea.areas.at(-1);
    expect(createdArea?.name).toBe("Pesquisa");
    expect(AREA_COLOR_OPTIONS.map((option) => option.id)).toContain(createdArea?.colorId);

    const updated = focusTasksReducer(withArea, {
      type: "UPDATE_AREA",
      payload: {
        areaId: createdArea!.id,
        updates: { name: "Pesquisa profunda", colorId: "rose" },
      },
    });

    expect(updated.areas.find((area) => area.id === createdArea!.id)?.name).toBe(
      "Pesquisa profunda",
    );
    expect(updated.areas.find((area) => area.id === createdArea!.id)?.colorId).toBe(
      "rose",
    );

    randomSpy.mockRestore();
  });

  it("reassigns tasks to Geral when an area is deleted", () => {
    const seeded = getSeedState();
    const studyArea = seeded.areas.find((area) => area.name === "Estudo")!;
    const studyTask = seeded.tasks.find((task) => task.areaId === studyArea.id)!;

    const updated = focusTasksReducer(seeded, {
      type: "DELETE_AREA",
      payload: { areaId: studyArea.id },
    });

    expect(updated.areas.some((area) => area.id === studyArea.id)).toBe(false);
    expect(updated.tasks.find((task) => task.id === studyTask.id)?.areaId).toBe(
      DEFAULT_AREA_ID,
    );
  });

  it("allows deleting Geral and reassigns its tasks to another area", () => {
    const seeded = getSeedState();
    const defaultTask = seeded.tasks.find((task) => task.areaId === DEFAULT_AREA_ID)!;
    const fallbackArea = seeded.areas.find((area) => area.id !== DEFAULT_AREA_ID)!;

    const updated = focusTasksReducer(seeded, {
      type: "DELETE_AREA",
      payload: { areaId: DEFAULT_AREA_ID },
    });

    expect(updated.areas.some((area) => area.id === DEFAULT_AREA_ID)).toBe(false);
    expect(updated.tasks.find((task) => task.id === defaultTask.id)?.areaId).toBe(
      fallbackArea.id,
    );
  });

  it("records completed pomodoros into history and increments the task count", () => {
    const seeded = getSeedState();
    const task = seeded.tasks[0]!;

    const updated = focusTasksReducer(seeded, {
      type: "RECORD_FOCUS_SESSION",
      payload: {
        taskId: task.id,
        durationMinutes: 25,
        completed: true,
        startedAt: new Date("2026-04-24T09:00:00.000Z").toISOString(),
        endedAt: new Date("2026-04-24T09:25:00.000Z").toISOString(),
        summary: "Fechou o resumo",
      },
    });

    const nextTask = updated.tasks.find((candidate) => candidate.id === task.id);

    expect(updated.sessions).toHaveLength(1);
    expect(updated.sessions[0]?.summary).toBe("Fechou o resumo");
    expect(nextTask?.completedPomodoros).toBe(task.completedPomodoros + 1);
    expect(updated.activities[0]?.type).toBe("pomodoro_completed");
    expect(updated.activities[0]?.taskTitle).toBe(task.title);
  });

  it("records task completion only once when closing the same task again", () => {
    const seeded = getSeedState();
    const task = seeded.tasks.find((candidate) => candidate.status !== "completed")!;

    const completed = focusTasksReducer(seeded, {
      type: "MARK_TASK_STATUS",
      payload: { taskId: task.id, status: "completed" },
    });

    const repeated = focusTasksReducer(completed, {
      type: "MARK_TASK_STATUS",
      payload: { taskId: task.id, status: "completed" },
    });

    expect(completed.activities[0]?.type).toBe("task_completed");
    expect(completed.activities[0]?.taskTitle).toBe(task.title);
    expect(repeated.activities).toHaveLength(completed.activities.length);
  });

  it("creates, updates and deletes notes", () => {
    const seeded = getSeedState();

    const created = focusTasksReducer(seeded, {
      type: "CREATE_NOTE",
      payload: { title: "Mercado", content: "Café e frutas" },
    });

    expect(created.notes[0]?.title).toBe("Mercado");

    const updated = focusTasksReducer(created, {
      type: "UPDATE_NOTE",
      payload: {
        noteId: created.notes[0]!.id,
        updates: { content: "Café, frutas e aveia" },
      },
    });

    expect(updated.notes[0]?.content).toBe("Café, frutas e aveia");

    const removed = focusTasksReducer(updated, {
      type: "DELETE_NOTE",
      payload: { noteId: updated.notes[0]!.id },
    });

    expect(removed.notes).toHaveLength(0);
  });
});
