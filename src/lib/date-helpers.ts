export const WEEKDAY_OPTIONS = [
  { value: 1, shortLabel: "Seg", fullLabel: "Segunda" },
  { value: 2, shortLabel: "Ter", fullLabel: "Terça" },
  { value: 3, shortLabel: "Qua", fullLabel: "Quarta" },
  { value: 4, shortLabel: "Qui", fullLabel: "Quinta" },
  { value: 5, shortLabel: "Sex", fullLabel: "Sexta" },
  { value: 6, shortLabel: "Sáb", fullLabel: "Sábado" },
  { value: 0, shortLabel: "Dom", fullLabel: "Domingo" },
] as const;

export function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function getLocalWeekday(date = new Date()) {
  return date.getDay();
}

export function formatLocalDateKey(dateKey: string) {
  const [year, month, day] = dateKey.split("-").map(Number);
  const date = new Date(year, (month ?? 1) - 1, day ?? 1);

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
  }).format(date);
}

export function getWeekdayShortLabel(value: number) {
  return WEEKDAY_OPTIONS.find((option) => option.value === value)?.shortLabel ?? "";
}
