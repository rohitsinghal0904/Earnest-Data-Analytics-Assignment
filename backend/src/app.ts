import express from "express";
import cors from "cors";
import type { DataSource } from "typeorm";
import type { Env } from "./config/env";
import { createAuthRouter } from "./routes/auth";
import { createTasksRouter } from "./routes/tasks";
import { errorHandler } from "./middleware/errorHandler";

export function createApp(env: Env, ds: DataSource) {
  const app = express();
  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
  app.use(express.json());

  app.get("/health", (_req, res) => res.json({ ok: true }));

  app.use("/auth", createAuthRouter(env, ds));
  app.use("/tasks", createTasksRouter(env, ds));

  app.use(errorHandler);
  return app;
}
