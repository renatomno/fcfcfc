"use client";

import { Clock3, History, Trash2, X } from "lucide-react";
import { useMemo, useState } from "react";

import { AreaBadge } from "@/components/area-badge";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { SubtaskList } from "@/components/subtask-list";
import { TaskProgressPanel } from "@/components/task-progress-panel";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  countCompletedSubtasks,
  formatDateTime,
  formatDurationMinutes,
  getTaskStatusLabel,
} from "@/lib/task-helpers";
import { type Area, type FocusSession, type Task, type TaskStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const statuses: TaskStatus[] = ["pending", "in_progress", "completed"];

export function TaskDetailSheet({
  task,
  areas,
  sessions,
  open,
  onOpenChange,
  onSave,
  onDeleteTask,
  onAddSubtask,
  onUpdateSubtask,
  onToggleSubtask,
  onDeleteSubtask,
  onMarkTaskStatus,
}: {
  task: Task | null;
  areas: Area[];
  sessions: FocusSession[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (
    taskId: string,
    updates: {
      title: string;
      description?: string;
      estimatedPomodoros?: number | null;
      areaId?: string;
    },
  ) => void;
  onDeleteTask: (taskId: string) => void;
  onAddSubtask: (taskId: string, title: string) => void;
  onUpdateSubtask: (taskId: string, subtaskId: string, title: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string, completed?: boolean) => void;
  onDeleteSubtask: (taskId: string, subtaskId: string) => void;
  onMarkTaskStatus: (taskId: string, status: TaskStatus) => void;
}) {
  if (!task) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="w-[min(1180px,calc(100vw-1rem))] max-w-[min(1180px,calc(100vw-1rem))] overflow-hidden rounded-[32px] bg-card p-0 text-card-foreground ring-1 ring-foreground/10 sm:w-[min(1180px,calc(100vw-3rem))] sm:max-w-[min(1180px,calc(100vw-3rem))]"
        showCloseButton={false}
      >
        <TaskDetailPanel
          areas={areas}
          task={task}
          sessions={sessions}
          onAddSubtask={onAddSubtask}
          onDeleteSubtask={onDeleteSubtask}
          onDeleteTask={onDeleteTask}
          onMarkTaskStatus={onMarkTaskStatus}
          onSave={onSave}
          onToggleSubtask={onToggleSubtask}
          onUpdateSubtask={onUpdateSubtask}
          panelClassName="max-h-[calc(100vh-1.5rem)] w-full"
          onClose={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function TaskDetailPanel({
  task,
  areas,
  sessions,
  onSave,
  onDeleteTask,
  onAddSubtask,
  onUpdateSubtask,
  onToggleSubtask,
  onDeleteSubtask,
  onMarkTaskStatus,
  onClose,
  panelClassName,
}: {
  task: Task;
  areas: Area[];
  sessions: FocusSession[];
  onSave: (
    taskId: string,
    updates: {
      title: string;
      description?: string;
      estimatedPomodoros?: number | null;
      areaId?: string;
    },
  ) => void;
  onDeleteTask: (taskId: string) => void;
  onAddSubtask: (taskId: string, title: string) => void;
  onUpdateSubtask: (taskId: string, subtaskId: string, title: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string, completed?: boolean) => void;
  onDeleteSubtask: (taskId: string, subtaskId: string) => void;
  onMarkTaskStatus: (taskId: string, status: TaskStatus) => void;
  onClose: () => void;
  panelClassName?: string;
}) {
  const taskSessions = useMemo(
    () => sessions.filter((session) => session.taskId === task.id).slice(0, 4),
    [sessions, task.id],
  );

  const completedSubtasks = countCompletedSubtasks(task);
  const totalSubtasks = task.subtasks.length;
  const pomodoroMeta = task.estimatedPomodoros
    ? `${task.completedPomodoros}/${task.estimatedPomodoros} pomodoros`
    : `${task.completedPomodoros} pomodoros concluídos`;
  const taskArea = areas.find((area) => area.id === task.areaId) ?? null;

  return (
    <section
      className={cn(
        "flex h-full min-h-[560px] flex-col overflow-hidden bg-card",
        panelClassName,
      )}
    >
      <div className="sr-only">
        <DialogTitle>Detalhes da task</DialogTitle>
        <DialogDescription>
          Edite contexto, subtasks e status da task selecionada.
        </DialogDescription>
      </div>

      <header className="border-b border-border/70 px-6 py-5 sm:px-7">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-2">
            <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
              Task selecionada
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm text-muted-foreground">
                {getTaskStatusLabel(task.status)}
              </p>
              {taskArea ? <AreaBadge area={taskArea} /> : null}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ConfirmDialog
              confirmLabel="Excluir task"
              description="Essa ação não pode ser desfeita."
              onConfirm={() => {
                onDeleteTask(task.id);
                onClose();
              }}
              title="Excluir task?"
              trigger={
                <Button aria-label="Excluir task" size="sm" type="button" variant="destructive">
                  <Trash2 />
                  Excluir
                </Button>
              }
            />
            <Button
              aria-label="Fechar detalhes"
              size="icon-sm"
              type="button"
              variant="ghost"
              onClick={onClose}
            >
              <X />
            </Button>
          </div>
        </div>

        <TaskDetailForm
          key={task.id}
          areas={areas}
          task={task}
          onMarkTaskStatus={onMarkTaskStatus}
          onSave={onSave}
        />
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6 sm:px-7">
        <div className="grid gap-6 md:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.9fr)] md:items-start">
          <section className="space-y-4">
            <div className="flex items-end justify-between gap-4">
              <div className="space-y-1">
                <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                  Subtasks {completedSubtasks}/{totalSubtasks}
                </p>
                <h3 className="text-lg font-medium text-foreground">
                  Próximos passos
                </h3>
              </div>
              <div className="rounded-full border border-border/70 bg-background/80 px-3 py-1 text-xs text-muted-foreground">
                {pomodoroMeta}
              </div>
            </div>

            <div className="rounded-[28px] border border-border/70 bg-background/72 px-4 py-4">
              <SubtaskList
                hideHeader
                task={task}
                onAdd={(nextTitle) => onAddSubtask(task.id, nextTitle)}
                onDelete={(subtaskId) => onDeleteSubtask(task.id, subtaskId)}
                onSuggestComplete={() => onMarkTaskStatus(task.id, "completed")}
                onToggle={(subtaskId, completed) =>
                  onToggleSubtask(task.id, subtaskId, completed)
                }
                onUpdate={(subtaskId, nextTitle) =>
                  onUpdateSubtask(task.id, subtaskId, nextTitle)
                }
              />
            </div>
          </section>

          <div className="space-y-4">
            <section className="rounded-[28px] border border-border/60 bg-background/55 px-5 py-4">
              <div className="space-y-1">
                <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                  Resumo
                </p>
                <div className="pt-3">
                  <TaskProgressPanel task={task} />
                </div>
                <div className="grid gap-3 pt-4 sm:grid-cols-2 md:grid-cols-1">
                  <div className="rounded-2xl border border-border/60 bg-card/72 px-4 py-3">
                    <p className="text-xs text-muted-foreground">Status</p>
                    <p className="mt-1 text-sm font-medium text-foreground">
                      {getTaskStatusLabel(task.status)}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border/60 bg-card/72 px-4 py-3">
                    <p className="text-xs text-muted-foreground">Pomodoros</p>
                    <p className="mt-1 text-sm font-medium text-foreground">{pomodoroMeta}</p>
                  </div>
                  <div className="rounded-2xl border border-border/60 bg-card/72 px-4 py-3 sm:col-span-2 md:col-span-1">
                    <p className="text-xs text-muted-foreground">Subtasks</p>
                    <p className="mt-1 text-sm font-medium text-foreground">
                      {completedSubtasks} de {totalSubtasks} concluídas
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-[28px] border border-border/60 bg-background/55 px-5 py-4">
              <div className="mb-4 flex items-center gap-2 text-sm font-medium text-foreground">
                <History className="size-4" />
                Sessões recentes
              </div>

              {taskSessions.length ? (
                <div className="space-y-3">
                  {taskSessions.map((session) => (
                    <div
                      key={session.id}
                      className="rounded-2xl border border-border/60 bg-card/70 px-4 py-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-medium text-foreground">
                          {formatDateTime(session.startedAt)}
                        </p>
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock3 className="size-3.5" />
                          {formatDurationMinutes(session.durationMinutes)}
                        </span>
                      </div>
                      {session.summary ? (
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                          {session.summary}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm leading-6 text-muted-foreground">
                  Nenhuma sessão registrada ainda.
                </p>
              )}
            </section>
          </div>
        </div>
      </div>
    </section>
  );
}

function TaskDetailForm({
  task,
  areas,
  onSave,
  onMarkTaskStatus,
}: {
  task: Task;
  areas: Area[];
  onSave: (
    taskId: string,
    updates: {
      title: string;
      description?: string;
      estimatedPomodoros?: number | null;
      areaId?: string;
    },
  ) => void;
  onMarkTaskStatus: (taskId: string, status: TaskStatus) => void;
}) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description ?? "");
  const [estimatedPomodoros, setEstimatedPomodoros] = useState(
    task.estimatedPomodoros?.toString() ?? "",
  );
  const [selectedAreaId, setSelectedAreaId] = useState(task.areaId);

  const selectedArea = areas.find((area) => area.id === selectedAreaId) ?? areas[0];

  return (
    <section className="mt-4 space-y-4">
      <div className="space-y-2">
        <Label className="sr-only" htmlFor="task-title">
          Título
        </Label>
        <Input
          id="task-title"
          className="h-auto border-0 bg-transparent px-0 text-3xl font-semibold tracking-tight shadow-none focus-visible:ring-0"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {statuses.map((status) => (
          <Button
            key={status}
            className="rounded-full"
            size="sm"
            type="button"
            variant={task.status === status ? "default" : "outline"}
            onClick={() => onMarkTaskStatus(task.id, status)}
          >
            {getTaskStatusLabel(status)}
          </Button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_220px]">
        <div className="space-y-2">
          <Label className="sr-only" htmlFor="task-description">
            Notas
          </Label>
          <Textarea
            id="task-description"
            className="min-h-24 resize-none rounded-[24px] border-border/70 bg-background/75 px-4 py-3"
            placeholder="Notas, contexto ou um lembrete rápido."
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>

        <div className="space-y-3">
          <div className="space-y-2">
            <Label
              className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground"
              htmlFor="task-area"
            >
              Área
            </Label>
            <select
              id="task-area"
              className="flex h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20"
              value={selectedAreaId}
              onChange={(event) => setSelectedAreaId(event.target.value)}
            >
              {areas.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.name}
                </option>
              ))}
            </select>
            {selectedArea ? <AreaBadge area={selectedArea} /> : null}
          </div>

          <div className="space-y-2">
            <Label
              className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground"
              htmlFor="task-estimate"
            >
              Pomodoros estimados
            </Label>
            <Input
              id="task-estimate"
              type="number"
              min="1"
              inputMode="numeric"
              value={estimatedPomodoros}
              onChange={(event) => setEstimatedPomodoros(event.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 lg:justify-end">
        <Button
          className="rounded-full"
          variant="outline"
          onClick={() => onMarkTaskStatus(task.id, "completed")}
        >
          Concluir task
        </Button>
        <Button
          className="rounded-full"
          onClick={() => {
            if (!title.trim()) {
              return;
            }

            onSave(task.id, {
              title: title.trim(),
              description: description || undefined,
              estimatedPomodoros: estimatedPomodoros ? Number(estimatedPomodoros) : null,
              areaId: selectedAreaId,
            });
          }}
        >
          Salvar alterações
        </Button>
      </div>
    </section>
  );
}
