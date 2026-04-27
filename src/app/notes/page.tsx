import { AppShell } from "@/components/app-shell";
import { NotesPageClient } from "@/components/notes-page-client";

export default function NotesPage() {
  return (
    <AppShell>
      <NotesPageClient />
    </AppShell>
  );
}
