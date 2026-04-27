import { Badge } from "@/components/ui/badge";
import { getAreaColorOption } from "@/lib/areas";
import { type Area } from "@/lib/types";
import { cn } from "@/lib/utils";

export function AreaBadge({
  area,
  className,
}: {
  area: Pick<Area, "name" | "colorId">;
  className?: string;
}) {
  const color = getAreaColorOption(area.colorId);

  return (
    <Badge
      className={cn(
        "gap-1.5 border px-2.5 py-1 text-[11px] font-medium tracking-[0.04em]",
        color.badgeClassName,
        className,
      )}
      variant="outline"
    >
      <span className={cn("size-2 rounded-full", color.dotClassName)} />
      {area.name}
    </Badge>
  );
}
