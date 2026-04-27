import { DEFAULT_AREA_ID } from "@/lib/areas";
import { getSeedState, loadState, saveState, STORAGE_KEY } from "@/lib/storage";

describe("storage", () => {
  it("returns the seed state with areas when storage is empty", () => {
    const state = loadState(window.localStorage);

    expect(state.areas.length).toBeGreaterThanOrEqual(1);
    expect(state.tasks).toHaveLength(3);
    expect(state.tasks[0]?.areaId).toBeTruthy();
    expect(state.notes).toEqual([]);
    expect(state.activities).toEqual([]);
  });

  it("persists and reloads a saved snapshot", () => {
    const seeded = getSeedState();
    const snapshot = {
      ...seeded,
      tasks: [
        {
          ...seeded.tasks[0],
          title: "Task persistida",
        },
      ],
      notes: [
        {
          id: "note-1",
          title: "Mercado",
          content: "Café e aveia",
          createdAt: new Date("2026-04-24T09:00:00.000Z").toISOString(),
          updatedAt: new Date("2026-04-24T09:05:00.000Z").toISOString(),
        },
      ],
      sessions: [],
      activities: [
        {
          id: "activity-1",
          type: "pomodoro_completed" as const,
          taskId: seeded.tasks[0]?.id,
          taskTitle: seeded.tasks[0]?.title,
          createdAt: new Date("2026-04-24T09:25:00.000Z").toISOString(),
        },
      ],
    };

    saveState(snapshot, window.localStorage);
    const loaded = loadState(window.localStorage);

    expect(window.localStorage.getItem(STORAGE_KEY)).toContain("Task persistida");
    expect(loaded.tasks).toHaveLength(1);
    expect(loaded.tasks[0]?.title).toBe("Task persistida");
    expect(loaded.areas).toHaveLength(snapshot.areas.length);
    expect(loaded.notes[0]?.title).toBe("Mercado");
    expect(loaded.activities).toHaveLength(1);
    expect(loaded.activities[0]?.type).toBe("pomodoro_completed");
  });

  it("migrates an older snapshot with distractions and no areas", () => {
    const legacyTasks = getSeedState().tasks.map((task) => {
      const legacyTask = { ...task } as Omit<typeof task, "areaId"> & { areaId?: string };
      delete legacyTask.areaId;
      return legacyTask;
    });

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        tasks: legacyTasks,
        sessions: [],
        distractions: [
          {
            id: "legacy",
            text: "Comprar pilha",
          },
        ],
      }),
    );

    const loaded = loadState(window.localStorage);

    expect(loaded.tasks).toHaveLength(3);
    expect(loaded.areas.some((area) => area.id === DEFAULT_AREA_ID)).toBe(true);
    expect(loaded.tasks.every((task) => task.areaId === DEFAULT_AREA_ID)).toBe(true);
    expect(loaded.notes).toEqual([]);
    expect("distractions" in loaded).toBe(false);
    expect(loaded.activities).toEqual([]);
  });
});
