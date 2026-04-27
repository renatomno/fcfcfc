"use client";

import { BookText, CheckSquare2, House, ListTodo } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

const navigationItems = [
  { href: "/", label: "Home", icon: House },
  { href: "/tasks", label: "Tasks", icon: ListTodo },
  { href: "/habits", label: "Hábitos", icon: CheckSquare2 },
  { href: "/notes", label: "Caderno", icon: BookText },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex min-h-screen w-full max-w-[1700px]">
        <aside className="hidden w-[132px] shrink-0 border-r border-border/60 bg-card/55 px-5 py-6 xl:flex xl:flex-col xl:justify-between">
          <div className="space-y-8">
            <div className="space-y-1">
              <p className="text-[11px] uppercase tracking-[0.24em] text-muted-foreground">
                fcfcfc.
              </p>
            </div>

            <nav className="space-y-2">
              {navigationItems.map((item) => {
                const isActive =
                  item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    className={cn(
                      "flex flex-col items-center gap-2 rounded-[24px] border px-3 py-4 text-center transition-colors",
                      isActive
                        ? "border-border bg-background text-foreground shadow-sm"
                        : "border-transparent text-muted-foreground hover:border-border/60 hover:bg-background/70 hover:text-foreground",
                    )}
                    href={item.href}
                  >
                    <Icon className="size-4" />
                    <span className="text-xs font-medium">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex justify-center">
            <ThemeToggle />
          </div>
        </aside>

        <div className="min-w-0 flex-1 pb-24 xl:pb-0">{children}</div>
      </div>

      <nav className="fixed inset-x-4 bottom-4 z-40 xl:hidden">
        <div className="mx-auto flex max-w-md items-center justify-between rounded-[28px] border border-border/80 bg-card/92 px-3 py-2 shadow-[0_18px_48px_-28px_rgba(30,30,30,0.45)] backdrop-blur">
          {navigationItems.map((item) => {
            const isActive =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                className={cn(
                  "flex min-w-[88px] flex-col items-center gap-1 rounded-[20px] px-3 py-2 text-xs font-medium transition-colors",
                  isActive
                    ? "bg-background text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
                href={item.href}
              >
                <Icon className="size-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
