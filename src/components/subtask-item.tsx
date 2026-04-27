"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { type Subtask } from "@/lib/types";
import { cn } from "@/lib/utils";

export function SubtaskItem({
  subtask,
  onToggle,
  onUpdate,
  onDelete,
}: {
  subtask: Subtask;
  onToggle: (checked: boolean) => void;
  onUpdate: (title: string) => void;
  onDelete: () => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(subtask.title);

  function commit() {
    const trimmed = draft.trim();
    if (!trimmed) {
      setDraft(subtask.title);
      setIsEditing(false);
      return;
    }

    onUpdate(trimmed);
    setIsEditing(false);
  }

  return (
    <div className="group flex items-center gap-3 rounded-2xl border border-border/70 bg-background/80 px-3 py-3">
      <Checkbox
        checked={subtask.completed}
        onCheckedChange={(checked) => onToggle(Boolean(checked))}
      />
      <div className="min-w-0 flex-1">
        {isEditing ? (
          <Input
            autoFocus
            value={draft}
            onBlur={commit}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                commit();
              }
              if (event.key === "Escape") {
                setDraft(subtask.title);
                setIsEditing(false);
              }
            }}
          />
        ) : (
          <button
            className={cn(
              "w-full text-left text-sm leading-6 text-foreground transition-colors",
              subtask.completed && "text-muted-foreground line-through",
            )}
            onClick={() => setIsEditing(true)}
            type="button"
          >
            {subtask.title}
          </button>
        )}
      </div>
      <div className="flex items-center gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={() => setIsEditing(true)}
          aria-label="Editar subtask"
        >
          <Pencil />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onDelete}
          aria-label="Excluir subtask"
        >
          <Trash2 />
        </Button>
      </div>
    </div>
  );
}
