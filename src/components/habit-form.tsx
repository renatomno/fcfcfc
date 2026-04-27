"use client";

import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { WEEKDAY_OPTIONS } from "@/lib/date-helpers";
import { normalizeHabitWeekdays } from "@/lib/habit-helpers";
import { type HabitFrequencyType } from "@/lib/types";
import { cn } from "@/lib/utils";

export function HabitForm({
  initialValue,
  submitLabel,
  onSubmit,
}: {
  initialValue?: {
    name: string;
    description?: string;
    frequencyType: HabitFrequencyType;
    weekdays: number[];
  };
  submitLabel: string;
  onSubmit: (input: {
    name: string;
    description?: string;
    frequencyType: HabitFrequencyType;
    weekdays?: number[];
  }) => void;
}) {
  const [name, setName] = useState(initialValue?.name ?? "");
  const [description, setDescription] = useState(initialValue?.description ?? "");
  const [frequencyType, setFrequencyType] = useState<HabitFrequencyType>(
    initialValue?.frequencyType ?? "daily",
  );
  const [weekdays, setWeekdays] = useState<number[]>(
    initialValue?.weekdays ?? [],
  );

  const normalizedWeekdays = useMemo(
    () => normalizeHabitWeekdays(weekdays),
    [weekdays],
  );

  function toggleWeekday(value: number) {
    setWeekdays((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value],
    );
  }

  const isWeeklyInvalid =
    frequencyType === "weekly_days" && normalizedWeekdays.length === 0;

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        const trimmedName = name.trim();

        if (!trimmedName || isWeeklyInvalid) {
          return;
        }

        onSubmit({
          name: trimmedName,
          description: description.trim() || undefined,
          frequencyType,
          weekdays: frequencyType === "weekly_days" ? normalizedWeekdays : [],
        });
      }}
    >
      <div className="space-y-2">
        <Label htmlFor="habit-name">Nome</Label>
        <Input
          id="habit-name"
          placeholder="Ex: Academia"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="habit-description">Descrição</Label>
        <Textarea
          id="habit-description"
          placeholder="Uma frase curta para lembrar a intenção desse hábito."
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </div>

      <div className="space-y-3">
        <Label>Recorrência</Label>
        <div className="flex flex-wrap gap-2">
          <Button
            className="rounded-full"
            type="button"
            variant={frequencyType === "daily" ? "default" : "outline"}
            onClick={() => setFrequencyType("daily")}
          >
            Todo dia
          </Button>
          <Button
            className="rounded-full"
            type="button"
            variant={frequencyType === "weekly_days" ? "default" : "outline"}
            onClick={() => setFrequencyType("weekly_days")}
          >
            Dias específicos
          </Button>
        </div>
      </div>

      {frequencyType === "weekly_days" ? (
        <div className="space-y-3">
          <div className="space-y-1">
            <Label>Dias da semana</Label>
            <p className="text-sm text-muted-foreground">
              Escolha em quais dias esse hábito deve aparecer.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {WEEKDAY_OPTIONS.map((option) => {
              const active = normalizedWeekdays.includes(option.value);

              return (
                <button
                  key={option.value}
                  className={cn(
                    "rounded-full border px-3 py-2 text-sm transition-colors",
                    active
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border/70 bg-background text-muted-foreground hover:text-foreground",
                  )}
                  onClick={() => toggleWeekday(option.value)}
                  type="button"
                >
                  {option.shortLabel}
                </button>
              );
            })}
          </div>
          {isWeeklyInvalid ? (
            <p className="text-sm text-destructive">
              Escolha pelo menos um dia da semana.
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="flex justify-end">
        <Button className="rounded-full px-5" type="submit">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
