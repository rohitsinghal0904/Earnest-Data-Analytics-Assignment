import { TaskStatus } from "../entities/Task";

export const API_STATUS_VALUES = ["pending", "in_progress", "completed"] as const;
export type ApiTaskStatus = (typeof API_STATUS_VALUES)[number];

export function apiStatusToEnum(s: string): TaskStatus | undefined {
  const map: Record<string, TaskStatus> = {
    pending: TaskStatus.PENDING,
    in_progress: TaskStatus.IN_PROGRESS,
    completed: TaskStatus.COMPLETED,
  };
  return map[s];
}

export function enumToApiStatus(s: TaskStatus): ApiTaskStatus {
  const map: Record<TaskStatus, ApiTaskStatus> = {
    [TaskStatus.PENDING]: "pending",
    [TaskStatus.IN_PROGRESS]: "in_progress",
    [TaskStatus.COMPLETED]: "completed",
  };
  return map[s];
}
