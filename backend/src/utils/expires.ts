/** Parse strings like 15m, 7d, 24h, 60s into a future Date. */
export function expiresAtFromDuration(duration: string): Date {
  const match = /^(\d+)([smhd])$/i.exec(duration.trim());
  if (!match) {
    throw new Error(`Invalid JWT duration: ${duration}`);
  }
  const n = parseInt(match[1], 10);
  const unit = match[2].toLowerCase();
  const ms =
    unit === "s"
      ? n * 1000
      : unit === "m"
        ? n * 60 * 1000
        : unit === "h"
          ? n * 60 * 60 * 1000
          : n * 24 * 60 * 60 * 1000;
  return new Date(Date.now() + ms);
}
