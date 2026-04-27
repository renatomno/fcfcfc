"use client";

import { Clock3, Focus, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, type ReactElement } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { type Task } from "@/lib/types";

export function FocusStartDialog({
  task,
  trigger,
  onStart,
}: {
  task: Task;
  trigger: ReactElement;
  onStart: (subtaskId?: string) => void;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [selectedSubtaskId, setSelectedSubtaskId] = useState<string | undefined>(
    task.subtasks.find((subtask) => !subtask.completed)?.id,
  );

  const availableSubtasks = useMemo(
    () => task.subtasks.filter((subtask) => !subtask.completed),
    [task.subtasks],
  );

  function handleStart() {
    onStart(selectedSubtaskId);
    const query = selectedSubtaskId ? `?subtaskId=${selectedSubtaskId}` : "";
    router.push(`/focus/${task.id}${query}`);
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      <DialogContent className="max-w-xl rounded-[28px] bg-popover p-6 shadow-[0_28px_90px_-40px_rgba(0,0,0,0.42)]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg">
            <Focus className="size-5" />
            Entrar em modo foco
          </DialogTitle>
          <DialogDescription className="leading-6 sm:whitespace-nowrap">
            Um ciclo de 25 minutos para avançar com calma.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-3xl border border-border/70 bg-muted/40 px-4 py-4">
            <p className="font-medium text-foreground">{task.title}</p>
            {task.description ? (
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {task.description}
              </p>
            ) : null}
          </div>

          {availableSubtasks.length ? (
            <div className="space-y-2">
              <p className="text-sm font-medium text-foreground">
                Escolha uma subtask para guiar este bloco
              </p>
              <div className="space-y-2">
                <button
                  className={`w-full rounded-2xl border px-4 py-3 text-left text-sm transition-colors ${
                    !selectedSubtaskId
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-border/70 bg-background text-muted-foreground"
                  }`}
                  onClick={() => setSelectedSubtaskId(undefined)}
                  type="button"
                >
                  Focar na task como um todo
                </button>
                {availableSubtasks.map((subtask) => (
                  <button
                    key={subtask.id}
                    className={`w-full rounded-2xl border px-4 py-3 text-left text-sm transition-colors ${
                      selectedSubtaskId === subtask.id
                        ? "border-primary bg-primary/10 text-foreground"
                        : "border-border/70 bg-background text-muted-foreground"
                    }`}
                    onClick={() => setSelectedSubtaskId(subtask.id)}
                    type="button"
                  >
                    {subtask.title}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="grid gap-3 rounded-3xl border border-border/70 bg-card/70 px-4 py-4 text-sm text-muted-foreground sm:grid-cols-2">
            <div className="flex items-center gap-2">
              <Clock3 className="size-4" />
              25 minutos de foco
            </div>
            <div className="flex items-center gap-2">
              <Sparkles className="size-4" />
              Pausa curta de 5 minutos
            </div>
          </div>
        </div>

        <DialogFooter className="mx-0 mb-0 items-center border-none bg-transparent p-0 pt-3 sm:justify-end">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Agora não
          </Button>
          <Button className="rounded-full px-5" onClick={handleStart}>
            Iniciar foco
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
