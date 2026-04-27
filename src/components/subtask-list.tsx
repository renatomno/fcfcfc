"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { SubtaskItem } from "@/components/subtask-item";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { taskHasAllSubtasksCompleted } from "@/lib/task-helpers";
import { type Task } from "@/lib/types";

export function SubtaskList({
  task,
  onAdd,
  onToggle,
  onUpdate,
  onDelete,
  onSuggestComplete,
  hideHeader = false,
}: {
  task: Task;
  onAdd: (title: string) => void;
  onToggle: (subtaskId: string, completed?: boolean) => void;
  onUpdate: (subtaskId: string, title: string) => void;
  onDelete: (subtaskId: string) => void;
  onSuggestComplete: () => void;
  hideHeader?: boolean;
}) {
  const [title, setTitle] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmed = title.trim();
    if (!trimmed) {
      return;
    }

    onAdd(trimmed);
    setTitle("");
  }

  return (
    <div className="space-y-4">
      {!hideHeader ? (
        <div className="space-y-1">
          <h3 className="font-medium text-foreground">Subtasks</h3>
          <p className="text-sm text-muted-foreground">
            Defina o próximo passo com o menor atrito possível.
          </p>
        </div>
      ) : null}

      <form className="flex gap-2" onSubmit={handleSubmit}>
        <Input
          className={hideHeader ? "rounded-2xl bg-background/80" : undefined}
          placeholder={hideHeader ? "Adicionar nova subtask" : "Adicionar próximo passo"}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
        <Button size={hideHeader ? "sm" : "default"} type="submit" variant="outline">
          <Plus />
          Adicionar
        </Button>
      </form>

      {task.subtasks.length ? (
        <div className="space-y-2">
          {task.subtasks.map((subtask) => (
            <SubtaskItem
              key={subtask.id}
              subtask={subtask}
              onDelete={() => onDelete(subtask.id)}
              onToggle={(checked) => onToggle(subtask.id, Boolean(checked))}
              onUpdate={(nextTitle) => onUpdate(subtask.id, nextTitle)}
            />
          ))}
        </div>
      ) : null}

      {task.status !== "completed" && taskHasAllSubtasksCompleted(task) ? (
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-primary/20 bg-primary/10 px-4 py-3">
          <div>
            <p className="font-medium text-foreground">Tudo pronto por aqui.</p>
            <p className="text-sm text-muted-foreground">
              Você pode marcar a task como concluída quando quiser.
            </p>
          </div>
          <Button type="button" onClick={onSuggestComplete}>
            Concluir task
          </Button>
        </div>
      ) : null}
    </div>
  );
}
