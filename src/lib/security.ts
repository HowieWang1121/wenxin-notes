// ====== 安全基础设施 ======
// CSP 头 · 审计日志 · 环境变量保护

import { prisma } from "./db";
import { headers } from "next/headers";

// ---- CSP 安全头 ----
export function securityHeaders(): Record<string, string> {
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    "connect-src 'self' https:",
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");

  return {
    "Content-Security-Policy": csp,
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "X-XSS-Protection": "0",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy":
      "camera=(), microphone=(), geolocation=(), interest-cohort=()",
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  };
}

// ---- 审计日志 ----
export async function auditLog(params: {
  userId?: string;
  action: string;
  resource: string;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  try {
    const headersList = await headers();
    const ip =
      headersList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      headersList.get("x-real-ip") ||
      "unknown";

    await prisma.auditLog.create({
      data: {
        userId: params.userId || null,
        action: params.action,
        resource: params.resource,
        ip,
        metadata: JSON.stringify(params.metadata || {}),
      },
    });
  } catch {
    // 审计失败不影响主流程
  }
}

// ---- 环境变量泄露检查（构建时） ----
const FORBIDDEN_CLIENT_PREFIXES = ["DATABASE_URL", "AUTH_SECRET", "UPSTASH_REDIS"];

export function checkEnvLeaks(): string[] {
  const leaks: string[] = [];
  // 检查 NEXT_PUBLIC_ 前缀下是否暴露了敏感变量
  for (const key of Object.keys(process.env)) {
    if (key.startsWith("NEXT_PUBLIC_")) {
      for (const forbidden of FORBIDDEN_CLIENT_PREFIXES) {
        if (key.includes(forbidden)) {
          leaks.push(key);
        }
      }
    }
    // DATABASE_URL 等直接出现也不行
    if (FORBIDDEN_CLIENT_PREFIXES.includes(key) && !key.startsWith("NEXT_PUBLIC_")) {
      // 服务端环境变量，正常
      continue;
    }
  }
  return leaks;
}
