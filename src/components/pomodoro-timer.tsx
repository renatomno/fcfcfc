import { Pause, Play, SquareCheckBig, StopCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function formatTime(totalSeconds: number) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");

  return `${minutes}:${seconds}`;
}

export function PomodoroTimer({
  phase,
  status,
  remainingSeconds,
  onPause,
  onResume,
  onComplete,
  onCancel,
  align = "center",
}: {
  phase: "focus" | "break";
  status: "idle" | "running" | "paused";
  remainingSeconds: number;
  onPause: () => void;
  onResume: () => void;
  onComplete: () => void;
  onCancel: () => void;
  align?: "center" | "left";
}) {
  const isRunning = status === "running";

  return (
    <div className="space-y-8">
      <div className={cn("space-y-4", align === "center" ? "text-center" : "text-left")}>
        <div
          className={cn(
            "max-w-2xl rounded-[48px] border border-border/80 bg-card/90 px-10 py-16 shadow-[0_20px_60px_-36px_rgba(30,30,30,0.45)]",
            align === "center" ? "mx-auto" : "mr-auto",
            phase === "break" && "bg-primary/8",
          )}
        >
          <div
            className="text-center font-mono text-[5.5rem] font-semibold tracking-[-0.08em] text-foreground sm:text-[8rem] lg:text-[9rem]"
          >
            {formatTime(remainingSeconds)}
          </div>
        </div>
      </div>

      <div
        className={cn(
          "flex flex-wrap items-center gap-3",
          align === "center"
            ? "justify-center"
            : "mr-auto w-full max-w-2xl justify-center",
        )}
      >
        {isRunning ? (
          <Button variant="outline" size="lg" onClick={onPause}>
            <Pause />
            Pausar
          </Button>
        ) : (
          <Button size="lg" onClick={onResume}>
            <Play />
            {status === "idle" ? "Iniciar" : "Continuar"}
          </Button>
        )}
        <Button variant="secondary" size="lg" onClick={onComplete}>
          <SquareCheckBig />
          Concluir sessão
        </Button>
        <Button variant="ghost" size="lg" onClick={onCancel}>
          <StopCircle />
          Encerrar
        </Button>
      </div>
    </div>
  );
}
