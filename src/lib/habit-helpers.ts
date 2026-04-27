import {
  getLocalDateKey,
  getLocalWeekday,
  getWeekdayShortLabel,
} from "@/lib/date-helpers";
import { type Habit, type HabitCheckin } from "@/lib/types";

function sortWeekdays(days: number[]) {
  const order = new Map([
    [1, 0],
    [2, 1],
    [3, 2],
    [4, 3],
    [5, 4],
    [6, 5],
    [0, 6],
  ]);

  return [...days].sort(
    (left, right) => (order.get(left) ?? 99) - (order.get(right) ?? 99),
  );
}

export function normalizeHabitWeekdays(days: number[]) {
  return sortWeekdays(
    [...new Set(days.filter((value) => Number.isInteger(value) && value >= 0 && value <= 6))],
  );
}

export function isHabitScheduledForDate(habit: Habit, date = new Date()) {
  if (habit.archivedAt) {
    return false;
  }

  if (habit.frequencyType === "daily") {
    return true;
  }

  return habit.weekdays.includes(getLocalWeekday(date));
}

export function isHabitCompletedOnDate(
  habitId: string,
  checkins: HabitCheckin[],
  dateKey = getLocalDateKey(),
) {
  return checkins.some((checkin) => checkin.habitId === habitId && checkin.date === dateKey);
}

export function getHabitsForDate(habits: Habit[], date = new Date()) {
  return habits.filter((habit) => isHabitScheduledForDate(habit, date));
}

export function formatHabitFrequency(habit: Habit) {
  if (habit.frequencyType === "daily") {
    return "Todos os dias";
  }

  return normalizeHabitWeekdays(habit.weekdays)
    .map((weekday) => getWeekdayShortLabel(weekday))
    .join(", ");
}

export function getHabitCompletionSummary(
  habits: Habit[],
  checkins: HabitCheckin[],
  date = new Date(),
) {
  const todaysHabits = getHabitsForDate(habits, date);
  const dateKey = getLocalDateKey(date);
  const completed = todaysHabits.filter((habit) =>
    isHabitCompletedOnDate(habit.id, checkins, dateKey),
  ).length;

  return {
    total: todaysHabits.length,
    completed,
    remaining: Math.max(0, todaysHabits.length - completed),
  };
}

export function sortHabits(habits: Habit[], checkins: HabitCheckin[], date = new Date()) {
  const dateKey = getLocalDateKey(date);

  return [...habits].sort((left, right) => {
    const leftCompleted = isHabitCompletedOnDate(left.id, checkins, dateKey);
    const rightCompleted = isHabitCompletedOnDate(right.id, checkins, dateKey);

    if (leftCompleted !== rightCompleted) {
      return leftCompleted ? 1 : -1;
    }

    return new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime();
  });
}
