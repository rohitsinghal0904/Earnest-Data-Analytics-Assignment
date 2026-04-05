import { DataSource } from "typeorm";
import type { Env } from "./config/env";
import { sqlitePathFromDatabaseUrl } from "./config/env";
import { User } from "./entities/User";
import { RefreshToken } from "./entities/RefreshToken";
import { Task } from "./entities/Task";

export function createAppDataSource(env: Env): DataSource {
  return new DataSource({
    type: "better-sqlite3",
    database: sqlitePathFromDatabaseUrl(env.DATABASE_URL),
    entities: [User, RefreshToken, Task],
    synchronize: true,
    logging: false,
  });
}
