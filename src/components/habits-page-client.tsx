"use client";

import {
  Archive,
  CheckSquare2,
  PencilLine,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { HabitForm } from "@/components/habit-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatLocalDateKey, getLocalDateKey } from "@/lib/date-helpers";
import {
  useFocusTasks,
  type CreateHabitInput,
  type UpdateHabitInput,
} from "@/lib/focus-tasks-store";
import {
  formatHabitFrequency,
  getHabitCompletionSummary,
  getHabitsForDate,
  isHabitCompletedOnDate,
  sortHabits,
} from "@/lib/habit-helpers";
import { type Habit } from "@/lib/types";

export function HabitsPageClient() {
  const {
    state,
    isHydrated,
    createHabit,
    updateHabit,
    deleteHabit,
    archiveHabit,
    toggleHabitCheckin,
  } = useFocusTasks();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [showArchived, setShowArchived] = useState(false);

  const activeHabits = useMemo(
    () => state.habits.filter((habit) => !habit.archivedAt),
    [state.habits],
  );
  const todaysHabits = useMemo(
    () => sortHabits(getHabitsForDate(activeHabits), state.habitCheckins),
    [activeHabits, state.habitCheckins],
  );
  const laterHabits = useMemo(() => {
    const todaysIds = new Set(todaysHabits.map((habit) => habit.id));
    return activeHabits.filter((habit) => !todaysIds.has(habit.id));
  }, [activeHabits, todaysHabits]);
  const archivedHabits = useMemo(
    () => state.habits.filter((habit) => habit.archivedAt),
    [state.habits],
  );
  const todaySummary = useMemo(
    () => getHabitCompletionSummary(activeHabits, state.habitCheckins),
    [activeHabits, state.habitCheckins],
  );
  const todayKey = getLocalDateKey();

  if (!isHydrated) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-6xl items-center justify-center px-6 py-16">
        <EmptyState
          title="Preparando hábitos"
          description="Carregando os hábitos e check-ins salvos localmente."
        />
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(circle_at_top_left,_rgba(61,90,64,0.18),_transparent_48%),radial-gradient(circle_at_top_right,_rgba(201,106,74,0.10),_transparent_42%)]" />
      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-6 sm:px-8 sm:py-8">
        <header className="flex flex-col gap-4 rounded-[32px] border border-border/70 bg-card/88 px-6 py-6 shadow-sm sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
              Hábitos
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Constância sem poluição visual.
            </h1>
            <p className="max-w-2xl text-sm leading-7 text-muted-foreground">
              Marque o que foi feito hoje e mantenha o ritmo com o mínimo de atrito.
            </p>
          </div>

          <Button
            className="rounded-full px-5"
            onClick={() => {
              setEditingHabit(null);
              setEditorOpen(true);
            }}
          >
            <Plus />
            Novo hábito
          </Button>
        </header>

        <section className="grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(280px,0.75fr)]">
          <Card className="border-border/70 bg-card/88 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                    Hoje
                  </p>
                  <CardTitle className="text-xl">
                    {todaySummary.completed}/{todaySummary.total} concluídos
                  </CardTitle>
                </div>
                <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                  {formatLocalDateKey(todayKey)}
                </p>
              </div>
            </CardHeader>
            <CardContent>
              {todaysHabits.length ? (
                <div className="space-y-3">
                  {todaysHabits.map((habit) => (
                    <HabitRow
                      key={habit.id}
                      habit={habit}
                      completed={isHabitCompletedOnDate(
                        habit.id,
                        state.habitCheckins,
                        todayKey,
                      )}
                      onArchive={() => archiveHabit(habit.id)}
                      onDelete={() => deleteHabit(habit.id)}
                      onEdit={() => {
                        setEditingHabit(habit);
                        setEditorOpen(true);
                      }}
                      onToggleToday={() => toggleHabitCheckin(habit.id, todayKey)}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  className="bg-transparent"
                  title="Nada programado para hoje"
                  description="Crie um hábito diário ou escolha dias específicos para ele entrar neste bloco."
                  icon={<CheckSquare2 className="size-4" />}
                />
              )}
            </CardContent>
          </Card>

          <Card className="border-border/70 bg-card/88 shadow-sm">
            <CardHeader className="pb-3">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                Ritmo
              </p>
              <CardTitle className="text-xl">
                {todaySummary.remaining} ainda pedem atenção
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>{todaySummary.total} hábitos entram na sua rotina de hoje.</p>
              <p>Os concluídos descem naturalmente para você manter o foco no que resta.</p>
              <p>Os hábitos de outros dias continuam disponíveis logo abaixo para ajuste.</p>
            </CardContent>
          </Card>
        </section>

        <Card className="border-border/70 bg-card/88 shadow-sm">
          <CardHeader className="pb-3">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              Outros dias
            </p>
            <CardTitle className="text-xl">Ainda não entram hoje</CardTitle>
          </CardHeader>
          <CardContent>
            {laterHabits.length ? (
              <div className="space-y-3">
                {laterHabits.map((habit) => (
                  <HabitRow
                    key={habit.id}
                    habit={habit}
                    disabledToday
                    onArchive={() => archiveHabit(habit.id)}
                    onDelete={() => deleteHabit(habit.id)}
                    onEdit={() => {
                      setEditingHabit(habit);
                      setEditorOpen(true);
                    }}
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                className="bg-transparent"
                title="Tudo que você tem aparece hoje"
                description="Quando existir um hábito de dias específicos fora da agenda de hoje, ele fica listado aqui."
              />
            )}
          </CardContent>
        </Card>

        {archivedHabits.length ? (
          <Card className="border-border/70 bg-card/88 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between gap-4 pb-3">
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  Arquivados
                </p>
                <CardTitle className="text-xl">{archivedHabits.length} guardados</CardTitle>
              </div>
              <Button variant="ghost" onClick={() => setShowArchived((current) => !current)}>
                {showArchived ? "Ocultar" : "Mostrar"}
              </Button>
            </CardHeader>
            {showArchived ? (
              <CardContent>
                <div className="space-y-3">
                  {archivedHabits.map((habit) => (
                    <HabitRow
                      key={habit.id}
                      habit={habit}
                      archived
                      onDelete={() => deleteHabit(habit.id)}
                      onRestore={() => updateHabit(habit.id, { archivedAt: null })}
                    />
                  ))}
                </div>
              </CardContent>
            ) : null}
          </Card>
        ) : null}
      </div>

      <HabitEditorDialog
        habit={editingHabit}
        open={editorOpen}
        onOpenChange={setEditorOpen}
        onSubmit={(input) => {
          if (editingHabit) {
            updateHabit(editingHabit.id, input as UpdateHabitInput);
          } else {
            createHabit(input as CreateHabitInput);
          }

          setEditorOpen(false);
          setEditingHabit(null);
        }}
      />
    </main>
  );
}

function HabitRow({
  habit,
  completed = false,
  archived = false,
  disabledToday = false,
  onEdit,
  onToggleToday,
  onArchive,
  onDelete,
  onRestore,
}: {
  habit: Habit;
  completed?: boolean;
  archived?: boolean;
  disabledToday?: boolean;
  onEdit?: () => void;
  onToggleToday?: () => void;
  onArchive?: () => void;
  onDelete?: () => void;
  onRestore?: () => void;
}) {
  return (
    <div className="rounded-[24px] border border-border/65 bg-background/55 px-4 py-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-base font-medium text-foreground">{habit.name}</p>
            <span className="rounded-full border border-border/70 px-2.5 py-1 text-[11px] text-muted-foreground">
              {formatHabitFrequency(habit)}
            </span>
            {archived ? (
              <span className="rounded-full border border-border/70 px-2.5 py-1 text-[11px] text-muted-foreground">
                Arquivado
              </span>
            ) : null}
          </div>
          {habit.description ? (
            <p className="text-sm leading-6 text-muted-foreground">{habit.description}</p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {disabledToday ? (
            <span className="rounded-full border border-border/70 px-3 py-2 text-xs text-muted-foreground">
              Não entra hoje
            </span>
          ) : onToggleToday ? (
            <Button
              className="rounded-full"
              variant={completed ? "outline" : "default"}
              onClick={onToggleToday}
            >
              {completed ? "Feito hoje" : "Marcar hoje"}
            </Button>
          ) : null}

          {onEdit ? (
            <Button className="rounded-full" variant="outline" onClick={onEdit}>
              <PencilLine />
              Editar
            </Button>
          ) : null}

          {onArchive ? (
            <Button className="rounded-full" variant="ghost" onClick={onArchive}>
              <Archive />
              Arquivar
            </Button>
          ) : null}

          {onRestore ? (
            <Button className="rounded-full" variant="ghost" onClick={onRestore}>
              <RotateCcw />
              Reativar
            </Button>
          ) : null}

          {onDelete ? (
            <ConfirmDialog
              confirmLabel="Excluir hábito"
              description="Essa ação remove o hábito e seus check-ins salvos."
              onConfirm={onDelete}
              title="Excluir hábito?"
              trigger={
                <Button className="rounded-full" variant="ghost">
                  <Trash2 />
                  Excluir
                </Button>
              }
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}

function HabitEditorDialog({
  habit,
  open,
  onOpenChange,
  onSubmit,
}: {
  habit: Habit | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (input: CreateHabitInput | UpdateHabitInput) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl rounded-[30px] bg-card p-0">
        <div className="space-y-5 px-6 py-6">
          <DialogHeader>
            <DialogTitle>{habit ? "Editar hábito" : "Novo hábito"}</DialogTitle>
            <DialogDescription>
              Crie algo que você quer repetir com constância, sem transformar isso em uma task.
            </DialogDescription>
          </DialogHeader>

          <HabitForm
            initialValue={
              habit
                ? {
                    name: habit.name,
                    description: habit.description,
                    frequencyType: habit.frequencyType,
                    weekdays: habit.weekdays,
                  }
                : undefined
            }
            submitLabel={habit ? "Salvar hábito" : "Criar hábito"}
            onSubmit={onSubmit}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
