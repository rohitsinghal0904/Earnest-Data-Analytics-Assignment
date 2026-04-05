import type { DataSource } from "typeorm";
import type { Env } from "../config/env";
import { RefreshToken } from "../entities/RefreshToken";
import { signAccessToken } from "../utils/jwt";
import { expiresAtFromDuration } from "../utils/expires";
import { hashToken, randomRefreshToken } from "../utils/cryptoToken";

export async function issueTokens(
  env: Env,
  ds: DataSource,
  userId: string,
  email: string
) {
  const accessToken = signAccessToken(env, userId, email);
  const rawRefresh = randomRefreshToken();
  const tokenHash = hashToken(rawRefresh);
  const expiresAt = expiresAtFromDuration(env.JWT_REFRESH_EXPIRES_IN);

  const repo = ds.getRepository(RefreshToken);
  await repo.save(repo.create({ tokenHash, userId, expiresAt }));

  return { accessToken, refreshToken: rawRefresh };
}

export async function rotateRefreshToken(env: Env, ds: DataSource, rawRefresh: string) {
  const tokenHash = hashToken(rawRefresh);
  const repo = ds.getRepository(RefreshToken);
  const existing = await repo.findOne({
    where: { tokenHash },
    relations: { user: true },
  });

  if (!existing) {
    const err = new Error("Invalid refresh token") as Error & { status: number };
    err.status = 401;
    throw err;
  }
  if (existing.expiresAt < new Date()) {
    await repo.delete({ id: existing.id });
    const err = new Error("Refresh token expired") as Error & { status: number };
    err.status = 401;
    throw err;
  }

  await repo.delete({ id: existing.id });
  return issueTokens(env, ds, existing.userId, existing.user.email);
}

export async function revokeRefreshToken(ds: DataSource, rawRefresh: string) {
  const tokenHash = hashToken(rawRefresh);
  await ds.getRepository(RefreshToken).delete({ tokenHash });
}
