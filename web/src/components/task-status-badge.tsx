import type { TaskStatus } from "@/lib/types";

const styles: Record<TaskStatus, string> = {
  pending:
    "bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200",
  in_progress:
    "bg-sky-100 text-sky-900 dark:bg-sky-950/60 dark:text-sky-200",
  completed:
    "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200",
};

const labels: Record<TaskStatus, string> = {
  pending: "Pending",
  in_progress: "In progress",
  completed: "Completed",
};

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}
