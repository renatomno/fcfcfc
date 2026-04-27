"use client";

import { PencilLine, Plus, Tag, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AREA_COLOR_OPTIONS, getRandomAreaColorId } from "@/lib/areas";
import { type Area, type Task } from "@/lib/types";
import { cn } from "@/lib/utils";

type ActiveAreaId = "all" | string;

export function AreaFilterPanel({
  areas,
  tasks,
  activeAreaId,
  onActiveAreaChange,
  onCreateArea,
  onUpdateArea,
  onDeleteArea,
}: {
  areas: Area[];
  tasks: Task[];
  activeAreaId: ActiveAreaId;
  onActiveAreaChange: (areaId: ActiveAreaId) => void;
  onCreateArea: (input: { name: string; colorId?: string }) => void;
  onUpdateArea: (areaId: string, updates: { name?: string; colorId?: string }) => void;
  onDeleteArea: (areaId: string) => void;
}) {
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingArea, setEditingArea] = useState<Area | null>(null);
  const [draftName, setDraftName] = useState("");
  const [draftColorId, setDraftColorId] = useState<string>(getRandomAreaColorId());

  const counts = useMemo(
    () =>
      tasks.reduce<Record<string, number>>((accumulator, task) => {
        accumulator[task.areaId] = (accumulator[task.areaId] ?? 0) + 1;
        return accumulator;
      }, {}),
    [tasks],
  );
  const canDeleteArea = areas.length > 1;

  function openCreateDialog() {
    setEditingArea(null);
    setDraftName("");
    setDraftColorId(getRandomAreaColorId());
    setEditorOpen(true);
  }

  function openEditDialog(area: Area) {
    setEditingArea(area);
    setDraftName(area.name);
    setDraftColorId(area.colorId);
    setEditorOpen(true);
  }

  function resetEditor() {
    setEditorOpen(false);
    setEditingArea(null);
    setDraftName("");
    setDraftColorId(getRandomAreaColorId());
  }

  return (
    <>
      <section className="mt-8 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
              Áreas
            </p>
            <p className="text-sm text-muted-foreground">
              Filtre o que entra na sua timeline.
            </p>
          </div>
          <Button
            aria-label="Criar área"
            className="rounded-full"
            size="icon-sm"
            type="button"
            variant="outline"
            onClick={openCreateDialog}
          >
            <Plus />
          </Button>
        </div>

        <div className="space-y-2">
          <button
            type="button"
            className={cn(
              "flex w-full items-center justify-between rounded-2xl border px-3 py-2.5 text-left transition-colors",
              activeAreaId === "all"
                ? "border-border bg-foreground/5 text-foreground"
                : "border-border/65 bg-background/70 text-foreground hover:bg-background",
            )}
            onClick={() => onActiveAreaChange("all")}
          >
            <span className="inline-flex items-center gap-2 text-sm font-medium">
              <Tag className="size-4 text-muted-foreground" />
              Todas
            </span>
            <span className="text-xs text-muted-foreground">{tasks.length}</span>
          </button>

          {areas.map((area) => {
            const color = AREA_COLOR_OPTIONS.find((option) => option.id === area.colorId)!;
            const isActive = activeAreaId === area.id;

            return (
              <div key={area.id} className="flex items-center gap-2">
                <button
                  type="button"
                  className={cn(
                    "flex min-w-0 flex-1 items-center justify-between rounded-2xl border px-3 py-2.5 text-left transition-colors",
                    isActive
                      ? color.selectedClassName
                      : "border-border/65 bg-background/70 text-foreground hover:bg-background",
                  )}
                  onClick={() => onActiveAreaChange(area.id)}
                >
                  <span className="inline-flex min-w-0 items-center gap-2">
                    <span className={cn("size-2.5 rounded-full", color.dotClassName)} />
                    <span className="truncate text-sm font-medium">{area.name}</span>
                  </span>
                  <span className="text-xs text-muted-foreground">{counts[area.id] ?? 0}</span>
                </button>

                <Button
                  aria-label={`Editar área ${area.name}`}
                  className="shrink-0 rounded-full"
                  size="icon-sm"
                  type="button"
                  variant="ghost"
                  onClick={() => openEditDialog(area)}
                >
                  <PencilLine />
                </Button>

                {canDeleteArea ? (
                  <ConfirmDialog
                    confirmLabel="Excluir área"
                    description="As tasks dessa área serão movidas para outra área existente."
                    onConfirm={() => onDeleteArea(area.id)}
                    title="Excluir área?"
                    trigger={
                      <Button
                        aria-label={`Excluir área ${area.name}`}
                        className="shrink-0 rounded-full"
                        size="icon-sm"
                        type="button"
                        variant="ghost"
                      >
                        <Trash2 />
                      </Button>
                    }
                  />
                ) : null}
              </div>
            );
          })}
        </div>
      </section>

      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent className="max-w-md rounded-[28px] bg-popover p-0 shadow-[0_28px_90px_-40px_rgba(0,0,0,0.42)]">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const trimmedName = draftName.trim();
              if (!trimmedName) {
                return;
              }

              if (editingArea) {
                onUpdateArea(editingArea.id, {
                  name: trimmedName,
                  colorId: draftColorId,
                });
              } else {
                onCreateArea({
                  name: trimmedName,
                  colorId: draftColorId,
                });
              }

              resetEditor();
            }}
          >
            <DialogHeader className="border-b border-border/70 bg-popover px-6 py-5">
              <DialogTitle>{editingArea ? "Editar área" : "Nova área"}</DialogTitle>
              <DialogDescription>
                Organize suas tasks por contexto sem perder o visual limpo da dashboard.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-5 bg-popover px-6 py-5">
              <div className="space-y-2">
                <Label htmlFor="area-name">Nome da área</Label>
                <Input
                  id="area-name"
                  placeholder="Ex: Estudo"
                  value={draftName}
                  onChange={(event) => setDraftName(event.target.value)}
                />
              </div>

              <div className="space-y-3">
                <div className="space-y-1">
                  <Label>Cor</Label>
                  <p className="text-sm text-muted-foreground">
                    A mesma área preserva o tom no claro e no escuro.
                  </p>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {AREA_COLOR_OPTIONS.map((option) => (
                    <button
                      key={option.id}
                      aria-label={`Selecionar cor ${option.label}`}
                      type="button"
                      className={cn(
                        "rounded-2xl border px-3 py-3 transition-transform hover:-translate-y-0.5",
                        option.badgeClassName,
                        draftColorId === option.id ? "ring-2 ring-foreground/15" : "ring-0",
                      )}
                      onClick={() => setDraftColorId(option.id)}
                    >
                      <span className="flex items-center gap-2 text-sm font-medium">
                        <span className={cn("size-3 rounded-full", option.dotClassName)} />
                        {option.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <DialogFooter className="mx-0 mb-0 rounded-b-[28px] border-t border-border/70 bg-popover px-6 py-4 sm:justify-between">
              <div>
                {editingArea && canDeleteArea ? (
                  <ConfirmDialog
                    confirmLabel="Excluir área"
                    description="As tasks dessa área serão movidas para outra área existente."
                    onConfirm={() => {
                      onDeleteArea(editingArea.id);
                      resetEditor();
                    }}
                    title="Excluir área?"
                    trigger={
                      <Button type="button" variant="outline">
                        <Trash2 />
                        Excluir área
                      </Button>
                    }
                  />
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button type="button" variant="ghost" onClick={resetEditor}>
                  Cancelar
                </Button>
                <Button className="rounded-full px-5" type="submit">
                  {editingArea ? "Salvar área" : "Criar área"}
                </Button>
              </div>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
