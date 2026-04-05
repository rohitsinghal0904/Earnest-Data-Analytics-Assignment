import { Router } from "express";
import type { DataSource } from "typeorm";
import { z } from "zod";
import type { Env } from "../config/env";
import { Task, TaskStatus } from "../entities/Task";
import { requireAuth, type AuthedRequest } from "../middleware/auth";
import { toTaskResponse, toTaskResponseList } from "../serialization/taskResponse";
import { API_STATUS_VALUES, apiStatusToEnum } from "../utils/taskStatusApi";

const createTaskSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  description: z.string().optional().nullable(),
  status: z.enum(API_STATUS_VALUES).optional(),
});

const patchTaskSchema = z.object({
  title: z.string().trim().min(1).optional(),
  description: z.string().nullable().optional(),
  status: z.enum(API_STATUS_VALUES).optional(),
});

export function createTasksRouter(env: Env, ds: DataSource) {
  const r = Router();
  const auth = requireAuth(env);
  const tasks = () => ds.getRepository(Task);

  r.use(auth);

  r.get("/", async (req: AuthedRequest, res, next) => {
    try {
      const page = Math.max(1, parseInt(String(req.query.page ?? "1"), 10) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit ?? "10"), 10) || 10));
      const statusRaw = req.query.status;
      const searchRaw = req.query.search;

      const qb = tasks()
        .createQueryBuilder("t")
        .where("t.userId = :userId", { userId: req.userId });

      if (typeof statusRaw === "string" && statusRaw.length > 0) {
        const st = apiStatusToEnum(statusRaw);
        if (!st) {
          return res.status(400).json({
            message: "Invalid status filter",
            details: { allowed: [...API_STATUS_VALUES] },
          });
        }
        qb.andWhere("t.status = :status", { status: st });
      }

      if (typeof searchRaw === "string" && searchRaw.trim().length > 0) {
        qb.andWhere("LOWER(t.title) LIKE LOWER(:q)", { q: `%${searchRaw.trim()}%` });
      }

      const total = await qb.clone().getCount();
      const rows = await qb.orderBy("t.createdAt", "DESC").skip((page - 1) * limit).take(limit).getMany();

      return res.json({
        data: toTaskResponseList(rows),
        meta: { page, limit, total },
      });
    } catch (e) {
      next(e);
    }
  });

  r.post("/", async (req: AuthedRequest, res, next) => {
    try {
      const body = createTaskSchema.parse(req.body);
      const status = body.status ? apiStatusToEnum(body.status)! : TaskStatus.PENDING;
      const row = tasks().create({
        title: body.title,
        description: body.description ?? null,
        status,
        userId: req.userId,
      });
      await tasks().save(row);
      return res.status(201).json(toTaskResponse(row));
    } catch (e) {
      next(e);
    }
  });

  r.get("/:id", async (req: AuthedRequest, res, next) => {
    try {
      const row = await tasks().findOne({ where: { id: req.params.id, userId: req.userId } });
      if (!row) return res.status(404).json({ message: "Task not found" });
      return res.json(toTaskResponse(row));
    } catch (e) {
      next(e);
    }
  });

  r.patch("/:id", async (req: AuthedRequest, res, next) => {
    try {
      const body = patchTaskSchema.parse(req.body);
      const row = await tasks().findOne({ where: { id: req.params.id, userId: req.userId } });
      if (!row) return res.status(404).json({ message: "Task not found" });
      if (body.title !== undefined) row.title = body.title;
      if (body.description !== undefined) row.description = body.description;
      if (body.status !== undefined) row.status = apiStatusToEnum(body.status)!;
      await tasks().save(row);
      return res.json(toTaskResponse(row));
    } catch (e) {
      next(e);
    }
  });

  r.delete("/:id", async (req: AuthedRequest, res, next) => {
    try {
      const result = await tasks().delete({ id: req.params.id, userId: req.userId });
      if (!result.affected) return res.status(404).json({ message: "Task not found" });
      return res.status(204).send();
    } catch (e) {
      next(e);
    }
  });

  r.post("/:id/toggle", async (req: AuthedRequest, res, next) => {
    try {
      const row = await tasks().findOne({ where: { id: req.params.id, userId: req.userId } });
      if (!row) return res.status(404).json({ message: "Task not found" });
      const cycle: TaskStatus[] = [TaskStatus.PENDING, TaskStatus.IN_PROGRESS, TaskStatus.COMPLETED];
      const i = cycle.indexOf(row.status);
      row.status = cycle[(i + 1) % cycle.length];
      await tasks().save(row);
      return res.json(toTaskResponse(row));
    } catch (e) {
      next(e);
    }
  });

  return r;
}
