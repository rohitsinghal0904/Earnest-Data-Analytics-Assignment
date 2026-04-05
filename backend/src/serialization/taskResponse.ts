import { Expose, Transform, instanceToPlain, plainToInstance } from "class-transformer";
import { Task } from "../entities/Task";
import { enumToApiStatus, type ApiTaskStatus } from "../utils/taskStatusApi";

/** Safe JSON shape for tasks (TypeORM entity → serialized DTO). */
export class TaskResponseDto {
  @Expose()
  id!: string;

  @Expose()
  title!: string;

  @Expose()
  description!: string | null;

  @Expose()
  @Transform(({ obj }: { obj: Task }) => enumToApiStatus(obj.status))
  status!: ApiTaskStatus;

  @Expose()
  createdAt!: Date;

  @Expose()
  updatedAt!: Date;
}

export function toTaskResponse(task: Task): Record<string, unknown> {
  const dto = plainToInstance(TaskResponseDto, task, { excludeExtraneousValues: true });
  return instanceToPlain(dto) as Record<string, unknown>;
}

export function toTaskResponseList(tasks: Task[]): Record<string, unknown>[] {
  return tasks.map((t) => toTaskResponse(t));
}
