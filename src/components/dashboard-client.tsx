"use client";

import { ChevronDown } from "lucide-react";
import { useMemo, useState } from "react";

import { AreaFilterPanel } from "@/components/area-filter-panel";
import { CreateTaskSheet } from "@/components/create-task-sheet";
import { EmptyState } from "@/components/empty-state";
import { TaskDetailSheet } from "@/components/task-detail-sheet";
import { TaskList } from "@/components/task-list";
import { DEFAULT_AREA_ID } from "@/lib/areas";
import { useFocusTasks } from "@/lib/focus-tasks-store";
import { sortTasks } from "@/lib/task-helpers";
import { type Area } from "@/lib/types";

type ActiveAreaId = "all" | string;

export function DashboardClient() {
  const {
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
    createArea,
    updateArea,
    deleteArea,
  } = useFocusTasks();
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [showCompleted, setShowCompleted] = useState(false);
  const [activeAreaId, setActiveAreaId] = useState<ActiveAreaId>("all");

  const tasks = useMemo(() => sortTasks(state.tasks), [state.tasks]);
  const selectedTask =
    state.tasks.find((task) => task.id === selectedTaskId) ?? null;
  const areasById = useMemo(
    () =>
      Object.fromEntries(state.areas.map((area) => [area.id, area])) as Record<string, Area>,
    [state.areas],
  );
  const effectiveActiveAreaId =
    activeAreaId === "all" || state.areas.some((area) => area.id === activeAreaId)
      ? activeAreaId
      : "all";

  if (!isHydrated) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-6xl items-center justify-center px-6 py-16">
        <EmptyState
          title="Preparando suas tasks"
          description="Carregando tasks, subtasks e sessões salvas localmente."
        />
      </main>
    );
  }

  const filteredTasks =
    effectiveActiveAreaId === "all"
      ? tasks
      : tasks.filter((task) => task.areaId === effectiveActiveAreaId);
  const openTasks = filteredTasks.filter((task) => task.status !== "completed");
  const completedTasks = filteredTasks.filter((task) => task.status === "completed");

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(circle_at_top_left,_rgba(61,90,64,0.18),_transparent_48%),radial-gradient(circle_at_top_right,_rgba(201,106,74,0.10),_transparent_42%)]" />
      <div className="relative mx-auto flex w-full max-w-[1400px] flex-col gap-6 px-5 py-6 sm:px-8 sm:py-8 xl:grid xl:grid-cols-[280px_minmax(0,1fr)] xl:items-start xl:gap-8">
        <aside className="rounded-[32px] border border-border/70 bg-card/90 p-6 shadow-[0_24px_80px_-48px_rgba(30,30,30,0.5)] xl:sticky xl:top-8">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
              Tasks
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">
              Seu fluxo de execução.
            </h1>
          </div>

          <AreaFilterPanel
            activeAreaId={effectiveActiveAreaId}
            areas={state.areas}
            tasks={state.tasks}
            onActiveAreaChange={setActiveAreaId}
            onCreateArea={createArea}
            onDeleteArea={deleteArea}
            onUpdateArea={updateArea}
          />

          <div className="mt-8">
            <CreateTaskSheet
              areas={state.areas}
              defaultAreaId={DEFAULT_AREA_ID}
              onSubmit={createTask}
            />
          </div>
        </aside>

        <section className="space-y-6 rounded-[36px] border border-border/60 bg-muted/35 p-3 sm:p-4">
          <header className="flex flex-col gap-2 rounded-[28px] border border-border/70 bg-card/85 px-6 py-5 shadow-sm">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                Agora
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                {effectiveActiveAreaId === "all"
                  ? "Tasks atuais"
                  : areasById[effectiveActiveAreaId]?.name ?? "Tasks atuais"}
              </h2>
            </div>
          </header>

          <TaskList
            areasById={areasById}
            tasks={openTasks}
            onOpenDetails={(task) => setSelectedTaskId(task.id)}
            onStartFocus={(taskId) => {
              const task = state.tasks.find((candidate) => candidate.id === taskId);
              if (task && task.status === "pending") {
                markTaskStatus(taskId, "in_progress");
              }
            }}
            onToggleSubtask={(taskId, subtaskId, completed) => {
              toggleSubtask(taskId, subtaskId, completed);
            }}
          />

          <section className="rounded-[28px] border border-border/70 bg-card/85 px-6 py-5 shadow-sm">
            <button
              aria-expanded={showCompleted}
              className="flex w-full items-center justify-between gap-3 text-left"
              onClick={() => setShowCompleted((current) => !current)}
              type="button"
            >
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  Concluídas
                </p>
                <p className="text-sm text-muted-foreground">
                  {completedTasks.length} tasks já finalizadas
                </p>
              </div>
              <ChevronDown
                className={
                  showCompleted ? "rotate-180 transition-transform" : "transition-transform"
                }
              />
            </button>

            {showCompleted ? (
              <div className="mt-5">
                {completedTasks.length ? (
                  <TaskList
                    areasById={areasById}
                    tasks={completedTasks}
                    showCompletedState
                    onOpenDetails={(task) => setSelectedTaskId(task.id)}
                    onStartFocus={() => undefined}
                    onToggleSubtask={(taskId, subtaskId, completed) => {
                      toggleSubtask(taskId, subtaskId, completed);
                    }}
                  />
                ) : (
                  <EmptyState
                    className="bg-transparent"
                    title="Nada concluído ainda"
                    description="As tasks finalizadas vão aparecer aqui quando você fechar os primeiros blocos."
                  />
                )}
              </div>
            ) : null}
          </section>
        </section>
      </div>

      <TaskDetailSheet
        areas={state.areas}
        sessions={state.sessions}
        task={selectedTask}
        open={Boolean(selectedTask)}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedTaskId(null);
          }
        }}
        onAddSubtask={addSubtask}
        onDeleteSubtask={deleteSubtask}
        onDeleteTask={deleteTask}
        onMarkTaskStatus={markTaskStatus}
        onSave={(taskId, updates) => {
          updateTask(taskId, updates);
        }}
        onToggleSubtask={toggleSubtask}
        onUpdateSubtask={updateSubtask}
      />
    </main>
  );
}
