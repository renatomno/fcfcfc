"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { TaskForm } from "@/components/task-form";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { type Area } from "@/lib/types";

export function CreateTaskSheet({
  areas,
  defaultAreaId,
  onSubmit,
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
}) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button className="w-full justify-center rounded-full lg:w-full" size="lg">
            <Plus />
            Nova task
          </Button>
        }
      />
      <SheetContent className="w-full max-w-none gap-0 border-l-border/70 p-0 sm:max-w-lg">
        <SheetHeader className="border-b border-border/70 px-5 py-5">
          <SheetTitle>Criar nova task</SheetTitle>
          <SheetDescription>
            Adicione um novo bloco de trabalho com o mínimo de contexto necessário.
          </SheetDescription>
        </SheetHeader>
        <div className="px-5 py-5">
          <TaskForm
            areaId="sheet-task-area"
            areas={areas}
            defaultAreaId={defaultAreaId}
            descriptionId="sheet-task-description"
            estimateId="sheet-task-estimate"
            onSubmit={(input) => {
              onSubmit(input);
              setOpen(false);
            }}
            submitLabel="Adicionar task"
            titleId="sheet-task-title"
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
