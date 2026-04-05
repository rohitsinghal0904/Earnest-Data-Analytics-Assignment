import { Router } from "express";
import type { DataSource } from "typeorm";
import { z } from "zod";
import type { Env } from "../config/env";
import { User } from "../entities/User";
import { hashPassword, verifyPassword } from "../utils/password";
import { issueTokens, rotateRefreshToken, revokeRefreshToken } from "../services/authTokens";
import { toUserResponse } from "../serialization/userResponse";

const registerSchema = z.object({
  email: z.string().trim().email("Invalid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

const loginSchema = registerSchema;

const refreshSchema = z.object({
  refreshToken: z.string().min(1, "refreshToken is required"),
});

const logoutSchema = refreshSchema;

export function createAuthRouter(env: Env, ds: DataSource) {
  const r = Router();
  const users = () => ds.getRepository(User);

  r.post("/register", async (req, res, next) => {
    try {
      const body = registerSchema.parse(req.body);
      const count = await users().count({ where: { email: body.email } });
      if (count > 0) {
        return res.status(409).json({ message: "Email already registered" });
      }
      const passwordHash = await hashPassword(body.password);
      const user = users().create({ email: body.email, passwordHash });
      await users().save(user);
      const tokens = await issueTokens(env, ds, user.id, user.email);
      return res.status(201).json({
        user: toUserResponse(user),
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      });
    } catch (e) {
      next(e);
    }
  });

  r.post("/login", async (req, res, next) => {
    try {
      const body = loginSchema.parse(req.body);
      const user = await users().findOne({ where: { email: body.email } });
      if (!user || !(await verifyPassword(body.password, user.passwordHash))) {
        return res.status(401).json({ message: "Invalid email or password" });
      }
      const tokens = await issueTokens(env, ds, user.id, user.email);
      return res.json({
        user: toUserResponse(user),
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      });
    } catch (e) {
      next(e);
    }
  });

  r.post("/refresh", async (req, res, next) => {
    try {
      const body = refreshSchema.parse(req.body);
      const tokens = await rotateRefreshToken(env, ds, body.refreshToken);
      return res.json(tokens);
    } catch (e) {
      next(e);
    }
  });

  r.post("/logout", async (req, res, next) => {
    try {
      const body = logoutSchema.parse(req.body);
      await revokeRefreshToken(ds, body.refreshToken);
      return res.status(204).send();
    } catch (e) {
      next(e);
    }
  });

  return r;
}
