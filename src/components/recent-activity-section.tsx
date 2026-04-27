import { CheckCheck, CheckCircle2, CheckSquare2, Clock3 } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  formatRelativeActivityDate,
  getActivityLabel,
  getActivitySummary,
  sortActivities,
} from "@/lib/activity-helpers";
import { type ActivityEvent } from "@/lib/types";

function pluralize(value: number, singular: string, plural: string) {
  return `${value} ${value === 1 ? singular : plural}`;
}

function ActivityIcon({ type }: { type: ActivityEvent["type"] }) {
  switch (type) {
    case "pomodoro_completed":
      return <Clock3 className="size-4 text-primary" />;
    case "subtask_completed":
      return <CheckCheck className="size-4 text-primary" />;
    case "task_completed":
      return <CheckCircle2 className="size-4 text-primary" />;
    case "habit_completed":
      return <CheckSquare2 className="size-4 text-primary" />;
  }
}

export function RecentActivitySection({
  activities,
  stacked = false,
}: {
  activities: ActivityEvent[];
  stacked?: boolean;
}) {
  const summary = getActivitySummary(activities);
  const recentActivities = sortActivities(activities).slice(0, 6);

  return (
    <section
      className={
        stacked
          ? "space-y-4"
          : "grid gap-4 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]"
      }
    >
      <Card className="border-border/70 bg-card/88 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Resumo</CardTitle>
        </CardHeader>
        <CardContent
          className={
            stacked
              ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-1"
              : "grid gap-4 sm:grid-cols-2 xl:grid-cols-1"
          }
        >
          <SummaryBlock
            label="Hoje"
            pomodoros={summary.today.pomodoros}
            tasksAdvanced={summary.today.tasksAdvanced}
            tasksCompleted={summary.today.tasksCompleted}
          />
        </CardContent>
      </Card>

      <Card className="border-border/70 bg-card/88 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Atividade recente</CardTitle>
        </CardHeader>
        <CardContent>
          {recentActivities.length ? (
            <div className="space-y-3">
              {recentActivities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start gap-3 rounded-2xl border border-border/60 bg-background/55 px-4 py-3"
                >
                  <div className="mt-0.5">
                    <ActivityIcon type={activity.type} />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-sm text-foreground">{getActivityLabel(activity)}</p>
                    {activity.type === "subtask_completed" && activity.taskTitle ? (
                      <p className="text-xs text-muted-foreground">{activity.taskTitle}</p>
                    ) : null}
                    <p className="text-xs text-muted-foreground">
                      {formatRelativeActivityDate(activity.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm leading-6 text-muted-foreground">
              Seus pomodoros, hábitos e conclusões vão aparecer aqui conforme você avança.
            </p>
          )}
        </CardContent>
      </Card>
    </section>
  );
}

function SummaryBlock({
  label,
  pomodoros,
  tasksAdvanced,
  tasksCompleted,
}: {
  label: string;
  pomodoros: number;
  tasksAdvanced: number;
  tasksCompleted: number;
}) {
  return (
    <div className="rounded-[24px] border border-border/65 bg-background/55 px-4 py-4">
      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{label}</p>
      <div className="mt-3 space-y-2 text-sm text-foreground">
        <p>{pluralize(pomodoros, "pomodoro", "pomodoros")}</p>
        <p>{pluralize(tasksAdvanced, "task avançada", "tasks avançadas")}</p>
        <p>{pluralize(tasksCompleted, "task concluída", "tasks concluídas")}</p>
      </div>
    </div>
  );
}
