import { Progress } from "@/components/ui/progress";
import { getPomodoroProgressLabel, getTaskProgressSnapshot } from "@/lib/task-helpers";
import { type Task } from "@/lib/types";
import { cn } from "@/lib/utils";

import { ProgressDots } from "./progress-dots";

export function TaskProgressPanel({
  task,
  compact = false,
  className,
}: {
  task: Task;
  compact?: boolean;
  className?: string;
}) {
  const progress = getTaskProgressSnapshot(task);

  return (
    <div className={cn("space-y-3", className)}>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="text-muted-foreground">
            {progress.subtasks.completed}/{progress.subtasks.total} subtasks
          </span>
          {!compact ? (
            <span className="text-xs text-muted-foreground">
              {progress.subtasks.percentage}%
            </span>
          ) : null}
        </div>
        <Progress
          aria-label="Progresso das subtasks"
          className="gap-0"
          value={progress.subtasks.percentage}
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="text-muted-foreground">{getPomodoroProgressLabel(task)}</span>
        </div>
        <ProgressDots
          completed={progress.pomodoros.completedMarkers}
          total={progress.pomodoros.markerTotal}
        />
      </div>
    </div>
  );
}
