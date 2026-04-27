import { Circle } from "lucide-react";

import { AreaBadge } from "@/components/area-badge";
import { FocusStartDialog } from "@/components/focus-start-dialog";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getTaskPreviewSubtasks } from "@/lib/task-helpers";
import { type Area, type Task } from "@/lib/types";
import { cn } from "@/lib/utils";

export function TaskCard({
  task,
  area,
  onOpenDetails,
  onStartFocus,
  onToggleSubtask,
  showCompletedState = false,
}: {
  task: Task;
  area: Area | null;
  onOpenDetails: () => void;
  onStartFocus: (subtaskId?: string) => void;
  onToggleSubtask?: (subtaskId: string, completed?: boolean) => void;
  showCompletedState?: boolean;
}) {
  const isCompleted = task.status === "completed";
  const previewSubtasks = getTaskPreviewSubtasks(task, 4);

  return (
    <Card
      className={cn(
        "mb-4 inline-flex w-full break-inside-avoid border-border/80 bg-card/90 shadow-sm transition-transform duration-200 hover:-translate-y-0.5",
        isCompleted && "bg-card/60",
      )}
    >
      <CardHeader className="gap-2">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            {area ? <AreaBadge area={area} /> : null}
            {showCompletedState ? (
              <span className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                Concluída
              </span>
            ) : null}
          </div>
          <CardTitle className="text-lg">{task.title}</CardTitle>
          {task.description ? (
            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
              {task.description}
            </p>
          ) : null}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2">
          {previewSubtasks.items.length ? (
            <>
              {previewSubtasks.items.map((subtask) => (
                <button
                  key={subtask.id}
                  type="button"
                  onClick={() => onToggleSubtask?.(subtask.id, !subtask.completed)}
                  className="flex items-center gap-2 rounded-2xl border border-border/60 bg-background/70 px-3 py-2"
                >
                  <div className="flex size-4.5 items-center justify-center rounded-full border border-border/70">
                    <Circle className="size-3 fill-current" />
                  </div>
                  <span className="min-w-0 flex-1 text-left text-sm leading-6 text-foreground">
                    {subtask.title}
                  </span>
                </button>
              ))}
              {previewSubtasks.remaining ? (
                <div className="text-sm text-muted-foreground">
                  +{previewSubtasks.remaining} subtasks
                </div>
              ) : null}
            </>
          ) : null}
        </div>
      </CardContent>
      <CardFooter className="flex flex-wrap items-center justify-between gap-3">
        <div />
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={onOpenDetails}>
            Abrir
          </Button>
          {!isCompleted ? (
            <FocusStartDialog
              task={task}
              onStart={onStartFocus}
              trigger={<Button>Focar</Button>}
            />
          ) : null}
        </div>
      </CardFooter>
    </Card>
  );
}
