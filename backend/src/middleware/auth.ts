import type { Request, Response, NextFunction } from "express";
import type { Env } from "../config/env";
import { verifyAccessToken } from "../utils/jwt";

export type AuthedRequest = Request & { userId: string; userEmail: string };

export function requireAuth(env: Env) {
  return (req: Request, res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Missing or invalid Authorization header" });
    }
    const token = header.slice("Bearer ".length).trim();
    if (!token) {
      return res.status(401).json({ message: "Missing access token" });
    }
    try {
      const payload = verifyAccessToken(env, token);
      (req as AuthedRequest).userId = payload.sub;
      (req as AuthedRequest).userEmail = payload.email;
      next();
    } catch {
      return res.status(401).json({ message: "Invalid or expired access token" });
    }
  };
}
