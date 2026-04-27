"use client";

import { ThemeProvider } from "next-themes";

import { TooltipProvider } from "@/components/ui/tooltip";
import { FocusTasksProvider } from "@/lib/focus-tasks-store";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <TooltipProvider>
        <FocusTasksProvider>{children}</FocusTasksProvider>
      </TooltipProvider>
    </ThemeProvider>
  );
}

