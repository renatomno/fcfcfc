"use client";

import { Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";

import { AreaBadge } from "@/components/area-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { type Area } from "@/lib/types";

export function TaskForm({
  areas,
  defaultAreaId,
  onSubmit,
  submitLabel = "Criar task",
  titleId = "new-task-title",
  descriptionId = "new-task-description",
  estimateId = "new-task-estimate",
  areaId = "new-task-area",
}: {
  areas: Area[];
  defaultAreaId: string;
  onSubmit: (input: {
    title: string;
    description?: string;
    estimatedPomodoros?: number;
    subtasks?: string[];
    areaId?: string;
  }) => void;
  submitLabel?: string;
  titleId?: string;
  descriptionId?: string;
  estimateId?: string;
  areaId?: string;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [estimatedPomodoros, setEstimatedPomodoros] = useState("");
  const [selectedAreaId, setSelectedAreaId] = useState(defaultAreaId);
  const [subtaskDraft, setSubtaskDraft] = useState("");
  const [subtasks, setSubtasks] = useState<string[]>([]);

  const selectedArea = useMemo(
    () => areas.find((area) => area.id === selectedAreaId) ?? areas[0],
    [areas, selectedAreaId],
  );

  function addSubtask() {
    const trimmed = subtaskDraft.trim();
    if (!trimmed) {
      return;
    }

    setSubtasks((current) => [...current, trimmed]);
    setSubtaskDraft("");
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      return;
    }

    onSubmit({
      title: trimmedTitle,
      description: description.trim() || undefined,
      estimatedPomodoros: estimatedPomodoros ? Number(estimatedPomodoros) : undefined,
      subtasks,
      areaId: selectedAreaId,
    });

    setTitle("");
    setDescription("");
    setEstimatedPomodoros("");
    setSelectedAreaId(defaultAreaId);
    setSubtasks([]);
    setSubtaskDraft("");
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="space-y-2">
        <Label htmlFor={titleId}>Título</Label>
        <Input
          id={titleId}
          placeholder="O que precisa entrar em foco?"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor={descriptionId}>Descrição</Label>
        <Textarea
          id={descriptionId}
          placeholder="Contexto opcional para você retomar depois."
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor={areaId}>Área</Label>
        <select
          id={areaId}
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
        <Label htmlFor={estimateId}>Pomodoros estimados</Label>
        <Input
          id={estimateId}
          type="number"
          min="1"
          inputMode="numeric"
          placeholder="Ex: 3"
          value={estimatedPomodoros}
          onChange={(event) => setEstimatedPomodoros(event.target.value)}
        />
      </div>

      <div className="space-y-3">
        <div className="space-y-1">
          <Label htmlFor="subtask-draft">Subtasks iniciais</Label>
          <p className="text-sm text-muted-foreground">
            Já deixe os próximos passos prontos para entrar em foco mais rápido.
          </p>
        </div>
        <div className="flex gap-2">
          <Input
            id="subtask-draft"
            placeholder="Adicionar próxima subtask"
            value={subtaskDraft}
            onChange={(event) => setSubtaskDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addSubtask();
              }
            }}
          />
          <Button type="button" variant="outline" onClick={addSubtask}>
            <Plus />
            Adicionar
          </Button>
        </div>
        {subtasks.length ? (
          <div className="space-y-2">
            {subtasks.map((subtask, index) => (
              <div
                key={`${subtask}-${index}`}
                className="flex items-center gap-3 rounded-2xl border border-border/70 bg-background/70 px-3 py-2.5"
              >
                <span className="min-w-0 flex-1 text-sm text-foreground">
                  {subtask}
                </span>
                <Button
                  aria-label={`Remover subtask ${subtask}`}
                  size="icon-sm"
                  type="button"
                  variant="ghost"
                  onClick={() =>
                    setSubtasks((current) =>
                      current.filter((_, currentIndex) => currentIndex !== index),
                    )
                  }
                >
                  <Trash2 />
                </Button>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <div className="flex justify-end">
        <Button type="submit">
          <Plus />
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
