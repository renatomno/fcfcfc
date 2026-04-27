import { nowIso } from "@/lib/task-helpers";
import { type Area } from "@/lib/types";

export const DEFAULT_AREA_ID = "area-geral";
export const DEFAULT_AREA_NAME = "Geral";
export const DEFAULT_AREA_COLOR_ID = "sage";

export const AREA_COLOR_OPTIONS = [
  {
    id: "olive",
    label: "Oliva",
    badgeClassName:
      "border-[#D6E2C9] bg-[#EEF5E7] text-[#4B6541] dark:border-[#526744] dark:bg-[#243122] dark:text-[#D8E7CC]",
    dotClassName: "bg-[#6A8A57] dark:bg-[#8FB078]",
    selectedClassName:
      "border-[#BFD2AE] bg-[#E6EFDC] text-[#3E5735] dark:border-[#5E7650] dark:bg-[#2B3927] dark:text-[#D8E7CC]",
    swatchClassName: "bg-[#6A8A57] dark:bg-[#8FB078]",
  },
  {
    id: "sage",
    label: "Sálvia",
    badgeClassName:
      "border-[#D4DDD5] bg-[#EDF2EE] text-[#456053] dark:border-[#4C6358] dark:bg-[#243029] dark:text-[#D6E5DB]",
    dotClassName: "bg-[#65856E] dark:bg-[#88A692]",
    selectedClassName:
      "border-[#BCCCBD] bg-[#E4ECE5] text-[#3F584D] dark:border-[#587367] dark:bg-[#2A372F] dark:text-[#D6E5DB]",
    swatchClassName: "bg-[#65856E] dark:bg-[#88A692]",
  },
  {
    id: "slate",
    label: "Ardósia",
    badgeClassName:
      "border-[#D3D8DE] bg-[#EDF1F5] text-[#475868] dark:border-[#4C5D6C] dark:bg-[#222B31] dark:text-[#D8E2EA]",
    dotClassName: "bg-[#667A8C] dark:bg-[#8FA5B7]",
    selectedClassName:
      "border-[#BFC9D3] bg-[#E5EBF1] text-[#3E5160] dark:border-[#596B7A] dark:bg-[#283239] dark:text-[#D8E2EA]",
    swatchClassName: "bg-[#667A8C] dark:bg-[#8FA5B7]",
  },
  {
    id: "terracotta",
    label: "Terracota",
    badgeClassName:
      "border-[#E6CFC8] bg-[#F8EDE8] text-[#8A5A4A] dark:border-[#7C564B] dark:bg-[#342521] dark:text-[#F0D2C6]",
    dotClassName: "bg-[#B67059] dark:bg-[#D08A73]",
    selectedClassName:
      "border-[#E0BFB4] bg-[#F3E2DB] text-[#7C5244] dark:border-[#8A6155] dark:bg-[#3A2A25] dark:text-[#F0D2C6]",
    swatchClassName: "bg-[#B67059] dark:bg-[#D08A73]",
  },
  {
    id: "amber",
    label: "Âmbar",
    badgeClassName:
      "border-[#E8D8B5] bg-[#F8F1E1] text-[#876437] dark:border-[#7A6540] dark:bg-[#322A1D] dark:text-[#F0DEB1]",
    dotClassName: "bg-[#BD9550] dark:bg-[#D4AE6A]",
    selectedClassName:
      "border-[#E0CB9E] bg-[#F4EACF] text-[#78592E] dark:border-[#8A7448] dark:bg-[#392F21] dark:text-[#F0DEB1]",
    swatchClassName: "bg-[#BD9550] dark:bg-[#D4AE6A]",
  },
  {
    id: "blue",
    label: "Azul",
    badgeClassName:
      "border-[#CADBEB] bg-[#EAF2F8] text-[#426482] dark:border-[#4C6780] dark:bg-[#212D36] dark:text-[#D2E4F3]",
    dotClassName: "bg-[#5D86AB] dark:bg-[#7FA6C8]",
    selectedClassName:
      "border-[#B5CCE1] bg-[#E0ECF5] text-[#3C5A75] dark:border-[#58728A] dark:bg-[#24313B] dark:text-[#D2E4F3]",
    swatchClassName: "bg-[#5D86AB] dark:bg-[#7FA6C8]",
  },
  {
    id: "rose",
    label: "Rosa",
    badgeClassName:
      "border-[#E5D1D9] bg-[#F8EDF1] text-[#845468] dark:border-[#755365] dark:bg-[#33242B] dark:text-[#F0D5E0]",
    dotClassName: "bg-[#B0788E] dark:bg-[#CA92A7]",
    selectedClassName:
      "border-[#DDC0CA] bg-[#F3E3E9] text-[#774A5D] dark:border-[#845F72] dark:bg-[#382830] dark:text-[#F0D5E0]",
    swatchClassName: "bg-[#B0788E] dark:bg-[#CA92A7]",
  },
] as const;

export type AreaColorId = (typeof AREA_COLOR_OPTIONS)[number]["id"];

export function isAreaColorId(value: string): value is AreaColorId {
  return AREA_COLOR_OPTIONS.some((option) => option.id === value);
}

export function getAreaColorOption(colorId?: string) {
  return (
    AREA_COLOR_OPTIONS.find((option) => option.id === colorId) ??
    AREA_COLOR_OPTIONS.find((option) => option.id === DEFAULT_AREA_COLOR_ID)!
  );
}

export function getRandomAreaColorId() {
  const index = Math.floor(Math.random() * AREA_COLOR_OPTIONS.length);
  return AREA_COLOR_OPTIONS[index]?.id ?? DEFAULT_AREA_COLOR_ID;
}

export function createDefaultArea(timestamp = nowIso()): Area {
  return {
    id: DEFAULT_AREA_ID,
    name: DEFAULT_AREA_NAME,
    colorId: DEFAULT_AREA_COLOR_ID,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export function getFallbackAreaId(areas: Area[]) {
  return (
    areas.find((area) => area.id === DEFAULT_AREA_ID)?.id ??
    areas[0]?.id ??
    DEFAULT_AREA_ID
  );
}
