import { Expose, instanceToPlain, plainToInstance } from "class-transformer";
import { User } from "../entities/User";

export class UserResponseDto {
  @Expose()
  id!: string;

  @Expose()
  email!: string;
}

export function toUserResponse(user: User): Record<string, unknown> {
  const dto = plainToInstance(UserResponseDto, user, { excludeExtraneousValues: true });
  return instanceToPlain(dto) as Record<string, unknown>;
}
