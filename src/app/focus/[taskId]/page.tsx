import { FocusMode } from "@/components/focus-mode";

export default async function FocusPage({
  params,
  searchParams,
}: {
  params: Promise<{ taskId: string }>;
  searchParams: Promise<{ subtaskId?: string }>;
}) {
  const { taskId } = await params;
  const { subtaskId } = await searchParams;

  return <FocusMode taskId={taskId} initialSubtaskId={subtaskId} />;
}

