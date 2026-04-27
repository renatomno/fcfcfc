import { ListTodo } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { TaskCard } from "@/components/task-card";
import { type Area, type Task } from "@/lib/types";

export function TaskList({
  tasks,
  areasById,
  onOpenDetails,
  onStartFocus,
  onToggleSubtask,
  showCompletedState = false,
}: {
  tasks: Task[];
  areasById: Record<string, Area>;
  onOpenDetails: (task: Task) => void;
  onStartFocus: (taskId: string, subtaskId?: string) => void;
  onToggleSubtask?: (taskId: string, subtaskId: string, completed?: boolean) => void;
  showCompletedState?: boolean;
}) {
  if (!tasks.length) {
    return (
      <EmptyState
        title="Nenhuma task por aqui"
        description="Crie uma task para começar. A ideia é deixar o primeiro passo visível e simples."
        icon={<ListTodo className="size-4" />}
      />
    );
  }

  return (
    <div className="columns-1 [column-gap:1rem] md:columns-2 xl:columns-3">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          area={areasById[task.areaId] ?? null}
          task={task}
          showCompletedState={showCompletedState}
          onOpenDetails={() => onOpenDetails(task)}
          onStartFocus={(subtaskId) => onStartFocus(task.id, subtaskId)}
          onToggleSubtask={(subtaskId, completed) =>
            onToggleSubtask?.(task.id, subtaskId, completed)
          }
        />
      ))}
    </div>
  );
}
