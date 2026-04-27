import { type Note } from "@/lib/types";

export function sortNotes(notes: Note[]) {
  return [...notes].sort((left, right) => {
    const rightTime = new Date(right.updatedAt).getTime();
    const leftTime = new Date(left.updatedAt).getTime();
    return rightTime - leftTime;
  });
}
