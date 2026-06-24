// ====== 账户锁定策略 ======
// 5次失败 → 锁定15分钟

import { prisma } from "./db";

const MAX_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000; // 15分钟

/** 检查账户是否被锁定，返回 true=允许尝试 */
export async function checkAccountLock(email: string): Promise<{
  allowed: boolean;
  reason?: string;
}> {
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase().trim() },
    select: { loginAttempts: true, lockedUntil: true },
  });

  if (!user) return { allowed: true }; // 用户不存在不提示

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    const minutesLeft = Math.ceil(
      (user.lockedUntil.getTime() - Date.now()) / 60000
    );
    return {
      allowed: false,
      reason: `账户已锁定，请在 ${minutesLeft} 分钟后重试`,
    };
  }

  // 锁定期已过 → 自动解锁
  if (user.lockedUntil && user.lockedUntil <= new Date()) {
    await prisma.user.update({
      where: { email },
      data: { loginAttempts: 0, lockedUntil: null },
    });
  }

  return { allowed: true };
}

/** 记录登录失败，达到上限则锁定 */
export async function recordFailedAttempt(email: string): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase().trim() },
    select: { id: true, loginAttempts: true },
  });
  if (!user) return;

  const newAttempts = user.loginAttempts + 1;
  const update: any = { loginAttempts: newAttempts };

  if (newAttempts >= MAX_ATTEMPTS) {
    update.lockedUntil = new Date(Date.now() + LOCK_DURATION_MS);
  }

  await prisma.user.update({ where: { id: user.id }, data: update });
}

/** 登录成功后重置计数器 */
export async function resetAttempts(email: string): Promise<void> {
  await prisma.user.updateMany({
    where: { email: email.toLowerCase().trim() },
    data: { loginAttempts: 0, lockedUntil: null },
  });
}
