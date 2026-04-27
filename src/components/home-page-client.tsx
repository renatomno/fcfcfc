"use client";

import { ArrowRight, BookText, CheckSquare2, ListTodo } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

import { AreaBadge } from "@/components/area-badge";
import { EmptyState } from "@/components/empty-state";
import { RecentActivitySection } from "@/components/recent-activity-section";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getLocalDateKey } from "@/lib/date-helpers";
import { useFocusTasks } from "@/lib/focus-tasks-store";
import {
  getHabitCompletionSummary,
  getHabitsForDate,
  isHabitCompletedOnDate,
  sortHabits,
} from "@/lib/habit-helpers";
import { sortNotes } from "@/lib/note-helpers";
import { sortTasks } from "@/lib/task-helpers";
import { type Area } from "@/lib/types";
import { cn } from "@/lib/utils";

export function HomePageClient() {
  const { state, isHydrated, toggleHabitCheckin } = useFocusTasks();

  const areasById = useMemo(
    () =>
      Object.fromEntries(state.areas.map((area) => [area.id, area])) as Record<string, Area>,
    [state.areas],
  );
  const openTasks = useMemo(
    () => sortTasks(state.tasks).filter((task) => task.status !== "completed").slice(0, 4),
    [state.tasks],
  );
  const todaysHabits = useMemo(
    () => sortHabits(getHabitsForDate(state.habits), state.habitCheckins).slice(0, 5),
    [state.habitCheckins, state.habits],
  );
  const todaySummary = useMemo(
    () => getHabitCompletionSummary(state.habits, state.habitCheckins),
    [state.habitCheckins, state.habits],
  );
  const recentNotes = useMemo(() => sortNotes(state.notes).slice(0, 3), [state.notes]);
  const todayKey = getLocalDateKey();

  if (!isHydrated) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-6xl items-center justify-center px-6 py-16">
        <EmptyState
          title="Preparando seu espaço"
          description="Carregando a visão de hoje com tasks, hábitos e atividade recente."
        />
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(circle_at_top_left,_rgba(61,90,64,0.18),_transparent_48%),radial-gradient(circle_at_top_right,_rgba(201,106,74,0.10),_transparent_42%)]" />
      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-6 sm:px-8 sm:py-8">
        <header className="rounded-[32px] border border-border/70 bg-card/88 px-6 py-6 shadow-sm">
          <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">Hoje</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Uma visão leve do que pede atenção.
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground">
            Veja o que está aberto, feche seus hábitos do dia e siga para o próximo bloco sem
            transformar isso em um dashboard pesado.
          </p>
        </header>

        <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <Card className="border-border/70 bg-card/88 shadow-sm">
            <CardHeader className="flex flex-row items-start justify-between gap-4 pb-3">
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  Tasks
                </p>
                <CardTitle className="text-xl">{openTasks.length} em aberto</CardTitle>
              </div>
              <Link
                className={cn(buttonVariants({ variant: "ghost" }), "inline-flex")}
                href="/tasks"
              >
                Ver tasks
                <ArrowRight />
              </Link>
            </CardHeader>
            <CardContent>
              {openTasks.length ? (
                <div className="space-y-3">
                  {openTasks.map((task) => (
                    <div
                      key={task.id}
                      className="rounded-[24px] border border-border/65 bg-background/55 px-4 py-4"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        {areasById[task.areaId] ? (
                          <AreaBadge area={areasById[task.areaId]} />
                        ) : null}
                      </div>
                      <p className="mt-3 text-base font-medium text-foreground">{task.title}</p>
                      {task.description ? (
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                          {task.description}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  className="bg-transparent"
                  title="Sem tasks abertas"
                  description="Tudo limpo por aqui. Quando surgir um novo bloco, ele aparece nesta visão."
                  icon={<ListTodo className="size-4" />}
                />
              )}
            </CardContent>
          </Card>

          <Card className="border-border/70 bg-card/88 shadow-sm">
            <CardHeader className="flex flex-row items-start justify-between gap-4 pb-3">
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  Hábitos de hoje
                </p>
                <CardTitle className="text-xl">
                  {todaySummary.completed}/{todaySummary.total} concluídos
                </CardTitle>
              </div>
              <Link
                className={cn(buttonVariants({ variant: "ghost" }), "inline-flex")}
                href="/habits"
              >
                Ver hábitos
                <ArrowRight />
              </Link>
            </CardHeader>
            <CardContent>
              {todaysHabits.length ? (
                <div className="space-y-3">
                  {todaysHabits.map((habit) => {
                    const completed = isHabitCompletedOnDate(
                      habit.id,
                      state.habitCheckins,
                      todayKey,
                    );

                    return (
                      <button
                        key={habit.id}
                        className="flex w-full items-center justify-between gap-3 rounded-[24px] border border-border/65 bg-background/55 px-4 py-4 text-left transition-colors hover:bg-background/80"
                        onClick={() => toggleHabitCheckin(habit.id, todayKey)}
                        type="button"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-base font-medium text-foreground">{habit.name}</p>
                          {habit.description ? (
                            <p className="mt-1 text-sm leading-6 text-muted-foreground">
                              {habit.description}
                            </p>
                          ) : null}
                        </div>
                        <span
                          className={
                            completed
                              ? "rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary"
                              : "rounded-full border border-border/70 px-3 py-1 text-xs text-muted-foreground"
                          }
                        >
                          {completed ? "Feito" : "Marcar"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <EmptyState
                  className="bg-transparent"
                  title="Nada programado para hoje"
                  description="Você pode criar hábitos diários ou para dias específicos e eles aparecem aqui."
                  icon={<CheckSquare2 className="size-4" />}
                />
              )}
            </CardContent>
          </Card>
        </section>

        <Card className="border-border/70 bg-card/88 shadow-sm">
          <CardHeader className="flex flex-row items-start justify-between gap-4 pb-3">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                Caderno
              </p>
              <CardTitle className="text-xl">{state.notes.length} notas salvas</CardTitle>
            </div>
            <Link
              className={cn(buttonVariants({ variant: "ghost" }), "inline-flex")}
              href="/notes"
            >
              Ver caderno
              <ArrowRight />
            </Link>
          </CardHeader>
          <CardContent>
            {recentNotes.length ? (
              <div className="grid gap-3 lg:grid-cols-3">
                {recentNotes.map((note) => (
                  <div
                    key={note.id}
                    className="rounded-[24px] border border-border/65 bg-background/55 px-4 py-4"
                  >
                    <p className="text-base font-medium text-foreground">{note.title}</p>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      {note.content || "Abra a nota para começar a preencher."}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                className="bg-transparent"
                title="Seu caderno está vazio"
                description="Crie notas simples para listas, ideias e referências rápidas."
                icon={<BookText className="size-4" />}
              />
            )}
          </CardContent>
        </Card>

        <RecentActivitySection activities={state.activities} />
      </div>
    </main>
  );
}
