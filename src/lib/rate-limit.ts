// ====== 频率限制 (Rate Limiting) ======
// Upstash Redis 优先，本地开发降级为内存模式

import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { NextResponse } from "next/server";

// ---- 内存降级实现（无需 Redis） ----
class MemoryStore {
  private hits = new Map<string, { count: number; reset: number }>();

  async limit(key: string, max: number, windowSec: number) {
    const now = Date.now();
    const entry = this.hits.get(key);

    if (!entry || now > entry.reset) {
      this.hits.set(key, { count: 1, reset: now + windowSec * 1000 });
      return { success: true, remaining: max - 1, limit: max, reset: now + windowSec * 1000 };
    }

    entry.count++;
    if (entry.count > max) {
      return { success: false, remaining: 0, limit: max, reset: entry.reset };
    }

    return { success: true, remaining: max - entry.count, limit: max, reset: entry.reset };
  }
}

// ---- 创建限流器实例 ----
function createLimiter(max: number, window: `${number} s` | `${number} m`) {
  const windowSec = window.endsWith("m")
    ? parseInt(window) * 60
    : parseInt(window);

  // 尝试 Upstash Redis
  if (process.env.UPSTASH_REDIS_URL && process.env.UPSTASH_REDIS_TOKEN) {
    try {
      const redis = new Redis({
        url: process.env.UPSTASH_REDIS_URL,
        token: process.env.UPSTASH_REDIS_TOKEN,
      });
      return new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(max, window),
        analytics: false,
      });
    } catch {
      // 降级到内存
    }
  }

  // 内存模式
  const store = new MemoryStore();
  return {
    limit: (key: string) => store.limit(key, max, windowSec),
  };
}

// ---- 预设限流器 ----
export const loginLimiter = createLimiter(5, "1 m");      // 登录: 5次/分钟
export const registerLimiter = createLimiter(3, "1 m");    // 注册: 3次/分钟
export const exportLimiter = createLimiter(20, "1 m");     // 导出: 20次/分钟
export const noteCreateLimiter = createLimiter(30, "1 m"); // 创建笔记: 30次/分钟

// ---- API Route 包装器 ----
type RateLimitResult = { success: boolean; remaining: number; limit: number; reset: number };

export async function checkRateLimit(
  limiter: { limit: (key: string) => Promise<RateLimitResult> },
  identifier: string
): Promise<NextResponse | null> {
  const result = await limiter.limit(identifier);

  const headers: Record<string, string> = {
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(new Date(result.reset).toISOString()),
  };

  if (!result.success) {
    return NextResponse.json(
      { error: "请求过于频繁，请稍后重试" },
      { status: 429, headers }
    );
  }

  return null; // 放行
}

/** 从请求中提取客户端 IP */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp;
  return "127.0.0.1";
}
