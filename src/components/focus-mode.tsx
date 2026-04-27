"use client";

import { ArrowLeft, CheckCheck, ListTodo, Maximize2, Minimize2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { EmptyState } from "@/components/empty-state";
import { PomodoroTimer } from "@/components/pomodoro-timer";
import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { usePomodoroTimer } from "@/hooks/usePomodoroTimer";
import { useFocusTasks } from "@/lib/focus-tasks-store";
import { cn } from "@/lib/utils";

export function FocusMode({
  taskId,
  initialSubtaskId,
}: {
  taskId: string;
  initialSubtaskId?: string;
}) {
  const containerRef = useRef<HTMLElement | null>(null);
  const router = useRouter();
  const { state, isHydrated, markTaskStatus, toggleSubtask, recordFocusSession } =
    useFocusTasks();
  const task = state.tasks.find((candidate) => candidate.id === taskId);
  const [completionOpen, setCompletionOpen] = useState(false);
  const [selectedSubtaskId, setSelectedSubtaskId] = useState(initialSubtaskId);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const canUseFullscreen =
    typeof document !== "undefined" &&
    (typeof document.fullscreenEnabled === "boolean"
      ? document.fullscreenEnabled
      : "fullscreenEnabled" in document);

  const resolvedSelectedSubtaskId = (() => {
    if (!task?.subtasks.length) {
      return undefined;
    }

    const explicitSelection = task.subtasks.find(
      (subtask) => subtask.id === selectedSubtaskId,
    );

    if (explicitSelection && !explicitSelection.completed) {
      return explicitSelection.id;
    }

    return task.subtasks.find((subtask) => !subtask.completed)?.id;
  })();

  const selectedSubtask = task?.subtasks.find(
    (subtask) => subtask.id === resolvedSelectedSubtaskId,
  );

  const timer = usePomodoroTimer({
    autoStart: true,
    onFocusComplete: () => {
      setCompletionOpen(true);
    },
  });

  useEffect(() => {
    if (task && task.status === "pending") {
      markTaskStatus(task.id, "in_progress");
    }
  }, [markTaskStatus, task]);

  useEffect(() => {
    if (typeof document === "undefined") {
      return;
    }

    const syncFullscreen = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    };

    syncFullscreen();
    document.addEventListener("fullscreenchange", syncFullscreen);

    return () => document.removeEventListener("fullscreenchange", syncFullscreen);
  }, []);

  if (!isHydrated) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-4xl items-center justify-center px-6 py-16">
        <EmptyState
          title="Carregando foco"
          description="Recuperando a task e o histórico local desta sessão."
        />
      </main>
    );
  }

  if (!task) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-4xl items-center justify-center px-6 py-16">
        <EmptyState
          title="Task não encontrada"
          description="Ela pode ter sido excluída. Volte para as tasks para escolher outra frente."
          icon={<ListTodo className="size-4" />}
        />
      </main>
    );
  }

  const resolvedTask = task;

  function commitSession(next: "break" | "dashboard" | "another") {
    const completedAt = new Date().toISOString();
    recordFocusSession({
      taskId: resolvedTask.id,
      subtaskId: resolvedSelectedSubtaskId,
      durationMinutes: timer.focusDurationMinutes,
      completed: true,
      startedAt: timer.startedAt ?? completedAt,
      endedAt: completedAt,
    });

    setCompletionOpen(false);

    if (next === "break") {
      timer.startBreak();
      return;
    }

    if (next === "another") {
      timer.restartFocus();
      return;
    }

    router.push("/tasks");
  }

  function completeCurrentSubtask() {
    if (!resolvedSelectedSubtaskId || selectedSubtask?.completed) {
      return;
    }

    toggleSubtask(resolvedTask.id, resolvedSelectedSubtaskId, true);
  }

  async function toggleFullscreen() {
    if (!containerRef.current || typeof document === "undefined") {
      return;
    }

    try {
      if (document.fullscreenElement === containerRef.current) {
        await document.exitFullscreen();
        return;
      }

      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen();
      }
    } catch {
      setIsFullscreen(Boolean(document.fullscreenElement));
    }
  }

  return (
    <main
      ref={containerRef}
      className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top,_rgba(61,90,64,0.14),_transparent_40%),linear-gradient(180deg,var(--background),color-mix(in_oklch,var(--background)_88%,white))]"
    >
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-5 py-6 sm:px-8 sm:py-8">
        <div className="flex items-center justify-between gap-3">
          <Link
            className={cn(buttonVariants({ variant: "ghost" }), "inline-flex")}
            href="/tasks"
          >
            <ArrowLeft />
            Voltar
          </Link>
          <div className="flex items-center gap-2">
            {canUseFullscreen ? (
              <Button size="sm" type="button" variant="outline" onClick={toggleFullscreen}>
                {isFullscreen ? <Minimize2 /> : <Maximize2 />}
                {isFullscreen ? "Sair da tela cheia" : "Tela cheia"}
              </Button>
            ) : null}
            <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
              Modo foco
            </p>
          </div>
        </div>

        <div className="flex flex-1 items-center py-8">
          <div className="mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.85fr)] lg:items-center">
            <section className="flex w-full flex-col gap-6 text-center lg:text-left">
              <div className="space-y-3">
                <p className="text-sm uppercase tracking-[0.28em] text-muted-foreground">
                  {timer.phase === "focus" ? "Focando agora" : "Respire por um instante"}
                </p>
                <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
                  {resolvedTask.title}
                </h1>
                {selectedSubtask ? (
                  <p className="mx-auto max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base lg:mx-0">
                    Subtask atual: <span className="text-foreground">{selectedSubtask.title}</span>
                  </p>
                ) : null}
              </div>

              <PomodoroTimer
                align="left"
                phase={timer.phase}
                remainingSeconds={timer.remainingSeconds}
                status={timer.status}
                onCancel={() => router.push("/tasks")}
                onComplete={() => setCompletionOpen(true)}
                onPause={timer.pause}
                onResume={() => {
                  if (timer.status === "idle") {
                    timer.start();
                    return;
                  }

                  timer.resume();
                }}
              />
            </section>

            <section className="w-full">
              <div className="rounded-[32px] border border-border/80 bg-card/90 px-5 py-5 shadow-sm">
                <div className="mb-4 flex items-center gap-2 text-sm font-medium text-foreground">
                  <CheckCheck className="size-4" />
                  Próximos passos
                </div>
                <div className="space-y-2 lg:max-h-[420px] lg:overflow-y-auto lg:pr-1">
                  {resolvedTask.subtasks.length ? (
                    resolvedTask.subtasks.map((subtask) => (
                      <button
                        key={subtask.id}
                        className={`w-full rounded-2xl border px-4 py-3 text-left text-sm transition-colors ${
                          resolvedSelectedSubtaskId === subtask.id
                            ? "border-primary bg-primary/10 text-foreground"
                            : "border-border/70 bg-background/70 text-muted-foreground"
                        }`}
                        disabled={subtask.completed}
                        onClick={() => setSelectedSubtaskId(subtask.id)}
                        type="button"
                      >
                        {subtask.completed ? "Concluída" : "Disponível"} • {subtask.title}
                      </button>
                    ))
                  ) : (
                    <p className="text-sm leading-6 text-muted-foreground">
                      Esta task ainda não tem subtasks. Use este bloco para avançar na task como um todo.
                    </p>
                  )}
                </div>
                {selectedSubtask && !selectedSubtask.completed ? (
                  <div className="mt-4 flex justify-end">
                    <Button variant="outline" onClick={completeCurrentSubtask}>
                      Concluir subtask atual
                    </Button>
                  </div>
                ) : null}
              </div>
            </section>
          </div>
        </div>
      </div>

      <Dialog open={completionOpen} onOpenChange={setCompletionOpen}>
        <DialogContent className="max-w-xl overflow-hidden rounded-[32px] border border-border/80 bg-card p-0 shadow-[0_24px_80px_-48px_rgba(30,30,30,0.55)]">
          <div className="space-y-6 p-6 sm:p-7">
            <DialogHeader>
              <DialogTitle className="text-xl">Pomodoro concluído</DialogTitle>
              <DialogDescription className="leading-6">
                Feche este bloco e escolha como seguir.
              </DialogDescription>
            </DialogHeader>

            {selectedSubtask ? (
              <div className="rounded-2xl border border-border/70 bg-background/70 px-4 py-4">
                <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                  Subtask atual
                </p>
                <p className="mt-2 text-sm font-medium text-foreground">
                  {selectedSubtask.title}
                </p>
                {!selectedSubtask.completed ? (
                  <div className="mt-4">
                    <Button variant="outline" onClick={completeCurrentSubtask}>
                      Concluir subtask atual
                    </Button>
                  </div>
                ) : (
                  <div className="mt-3 inline-flex items-center gap-2 text-sm text-primary">
                    <Checkbox checked disabled />
                    Subtask concluída
                  </div>
                )}
              </div>
            ) : null}
          </div>

          <DialogFooter className="flex-wrap items-center justify-between gap-3 bg-muted/40 sm:flex-wrap">
            <Button
              className="order-3 w-full max-w-full sm:order-1 sm:w-auto"
              variant="ghost"
              onClick={() => commitSession("dashboard")}
            >
              Voltar às tasks
            </Button>
            <div className="order-1 flex w-full flex-col gap-2 sm:order-2 sm:w-auto sm:flex-row">
              <Button
                className="w-full max-w-full sm:w-auto"
                variant="outline"
                onClick={() => commitSession("break")}
              >
                Iniciar pausa
              </Button>
              <Button
                className="w-full max-w-full sm:w-auto"
                onClick={() => commitSession("another")}
              >
                Começar outro Pomodoro
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
