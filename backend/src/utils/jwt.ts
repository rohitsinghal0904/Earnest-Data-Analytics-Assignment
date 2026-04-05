import jwt from "jsonwebtoken";
import type { Env } from "../config/env";

export type AccessPayload = { sub: string; email: string; type: "access" };

export function signAccessToken(
  env: Env,
  userId: string,
  email: string
): string {
  const payload: AccessPayload = { sub: userId, email, type: "access" };
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
  });
}

export function verifyAccessToken(env: Env, token: string): AccessPayload {
  const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
  if (typeof decoded !== "object" || decoded === null || (decoded as AccessPayload).type !== "access") {
    throw new Error("Invalid access token");
  }
  return decoded as AccessPayload;
}
