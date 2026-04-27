"use client";

import { PencilLine, Trash2 } from "lucide-react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/task-helpers";
import { type Note } from "@/lib/types";

export function NoteCard({
  note,
  onOpen,
  onDelete,
}: {
  note: Note;
  onOpen: () => void;
  onDelete: () => void;
}) {
  return (
    <article className="mb-4 break-inside-avoid rounded-[28px] border border-border/70 bg-card/90 shadow-sm">
      <div className="space-y-4 px-5 py-5">
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
            {formatDateTime(note.updatedAt)}
          </p>
          <h3 className="text-lg font-medium tracking-tight text-foreground">{note.title}</h3>
        </div>

        {note.content ? (
          <p className="whitespace-pre-wrap text-sm leading-7 text-muted-foreground">
            {note.content}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">Sem conteúdo ainda.</p>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border/70 px-5 py-4">
        <Button className="rounded-full" variant="outline" onClick={onOpen}>
          <PencilLine />
          Abrir
        </Button>

        <ConfirmDialog
          confirmLabel="Excluir nota"
          description="Essa ação remove a nota do seu caderno."
          onConfirm={onDelete}
          title="Excluir nota?"
          trigger={
            <Button className="rounded-full" variant="ghost">
              <Trash2 />
              Excluir
            </Button>
          }
        />
      </div>
    </article>
  );
}
