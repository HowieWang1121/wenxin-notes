// ====== 邮箱验证 + 密码重置令牌 ======
// 令牌有效期 1 小时，用 crypto 生成，bcrypt hash 存储

import { prisma } from "./db";
import { hash, compare } from "bcryptjs";

type TokenType = "email_verify" | "password_reset";

/** 生成随机令牌（原始值返回给用户，hash 存库） */
export async function createToken(
  userId: string,
  type: TokenType
): Promise<string> {
  // 生成 32 字节随机令牌
  const raw = Array.from(crypto.getRandomValues(new Uint8Array(32)))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

  const tokenHash = await hash(raw, 10);

  // 清理旧令牌
  await prisma.verificationToken.deleteMany({
    where: { userId, type },
  });

  // 存储
  await prisma.verificationToken.create({
    data: {
      userId,
      type,
      token: tokenHash,
      expiresAt: new Date(Date.now() + 3600_000), // 1小时
    },
  });

  return `${raw}.${userId}`; // 返回给用户（含 userId 用于查找）
}

/** 验证令牌，返回 userId，过期或无效返回 null */
export async function verifyToken(
  encoded: string,
  type: TokenType
): Promise<string | null> {
  const [raw, userId] = encoded.split(".");
  if (!raw || !userId) return null;

  const record = await prisma.verificationToken.findFirst({
    where: { userId, type, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
  });

  if (!record) return null;

  const valid = await compare(raw, record.token);
  if (!valid) return null;

  // 一次性使用
  await prisma.verificationToken.delete({ where: { id: record.id } });

  return userId;
}

/** 清理过期令牌（可定期调用） */
export async function cleanupExpiredTokens(): Promise<void> {
  await prisma.verificationToken.deleteMany({
    where: { expiresAt: { lt: new Date() } },
  });
}
