"use client";

import { BookText, Plus } from "lucide-react";
import { useMemo, useState } from "react";

import { EmptyState } from "@/components/empty-state";
import { NoteCard } from "@/components/note-card";
import { NoteForm } from "@/components/note-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useFocusTasks } from "@/lib/focus-tasks-store";
import { sortNotes } from "@/lib/note-helpers";
import { type Note } from "@/lib/types";

export function NotesPageClient() {
  const { state, isHydrated, createNote, updateNote, deleteNote } = useFocusTasks();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);

  const notes = useMemo(() => sortNotes(state.notes), [state.notes]);

  if (!isHydrated) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-6xl items-center justify-center px-6 py-16">
        <EmptyState
          title="Preparando seu caderno"
          description="Carregando as anotações salvas localmente."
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
              Caderno
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Guarde ideias sem virar task.
            </h1>
            <p className="max-w-2xl text-sm leading-7 text-muted-foreground">
              Crie cards simples para listas, referências rápidas e qualquer coisa que você só
              quer manter por perto.
            </p>
          </div>

          <Button
            className="rounded-full px-5"
            onClick={() => {
              setEditingNote(null);
              setEditorOpen(true);
            }}
          >
            <Plus />
            Nova nota
          </Button>
        </header>

        {notes.length ? (
          <section className="columns-1 [column-gap:1rem] md:columns-2 xl:columns-3">
            {notes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onDelete={() => deleteNote(note.id)}
                onOpen={() => {
                  setEditingNote(note);
                  setEditorOpen(true);
                }}
              />
            ))}
          </section>
        ) : (
          <EmptyState
            title="Seu caderno ainda está vazio"
            description="Crie uma nota para guardar listas, ideias e referências rápidas."
            icon={<BookText className="size-4" />}
          />
        )}
      </div>

      <Dialog
        open={editorOpen}
        onOpenChange={(open) => {
          setEditorOpen(open);
          if (!open) {
            setEditingNote(null);
          }
        }}
      >
        <DialogContent className="max-w-2xl rounded-[30px] bg-card p-0">
          <div className="space-y-5 px-6 py-6">
            <DialogHeader>
              <DialogTitle>{editingNote ? "Editar nota" : "Nova nota"}</DialogTitle>
              <DialogDescription>
                Um card simples para registrar o que precisa ficar acessível.
              </DialogDescription>
            </DialogHeader>

            <NoteForm
              initialValue={
                editingNote
                  ? { title: editingNote.title, content: editingNote.content }
                  : undefined
              }
              submitLabel={editingNote ? "Salvar nota" : "Criar nota"}
              onSubmit={(input) => {
                if (editingNote) {
                  updateNote(editingNote.id, input);
                } else {
                  createNote(input);
                }

                setEditorOpen(false);
                setEditingNote(null);
              }}
            />
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}
