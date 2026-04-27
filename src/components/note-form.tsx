"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function NoteForm({
  initialValue,
  submitLabel,
  onSubmit,
}: {
  initialValue?: {
    title: string;
    content: string;
  };
  submitLabel: string;
  onSubmit: (input: { title: string; content: string }) => void;
}) {
  const [title, setTitle] = useState(initialValue?.title ?? "");
  const [content, setContent] = useState(initialValue?.content ?? "");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (!trimmedTitle && !trimmedContent) {
      return;
    }

    onSubmit({
      title: trimmedTitle || "Nova nota",
      content: trimmedContent,
    });
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="space-y-2">
        <Label htmlFor="note-title">Título</Label>
        <Input
          id="note-title"
          placeholder="Ex: Mercado"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="note-content">Conteúdo</Label>
        <Textarea
          id="note-content"
          className="min-h-40 resize-none"
          placeholder="Anote aqui o que precisa guardar sem transformar em task."
          value={content}
          onChange={(event) => setContent(event.target.value)}
        />
      </div>

      <div className="flex justify-end">
        <Button type="submit">{submitLabel}</Button>
      </div>
    </form>
  );
}
