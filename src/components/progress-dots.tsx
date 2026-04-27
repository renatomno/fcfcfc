import { cn } from "@/lib/utils";

export function ProgressDots({
  completed,
  total,
  className,
}: {
  completed: number;
  total: number;
  className?: string;
}) {
  if (total <= 0) {
    return null;
  }

  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      {Array.from({ length: total }).map((_, index) => {
        const isComplete = index < completed;

        return (
          <span
            key={index}
            aria-hidden="true"
            className={cn(
              "size-2 rounded-full border transition-colors",
              isComplete
                ? "border-primary bg-primary"
                : "border-border/80 bg-transparent",
            )}
          />
        );
      })}
    </div>
  );
}
