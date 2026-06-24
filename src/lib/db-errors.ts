// ====== 数据库连接异常处理 ======
// 分类 Prisma 错误，返回安全的客户端消息，不泄漏内部细节

import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";

/** Prisma 连接相关错误码 */
const CONNECTION_ERROR_CODES = [
  "P1001", // Can't reach database server
  "P1002", // Connection timed out
  "P1008", // Operations timed out
  "P1017", // Server closed the connection
  "P2024", // Connection pool timeout
];

/** 判断是否为数据库连接异常 */
export function isDbConnectionError(error: unknown): boolean {
  if (error instanceof Prisma.PrismaClientInitializationError) return true;

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    return CONNECTION_ERROR_CODES.includes(error.code);
  }

  // PrismaClientInitializationError 也可能是普通 Error 实例
  if (error instanceof Error) {
    const msg = error.message.toLowerCase();
    return (
      msg.includes("can't reach database") ||
      msg.includes("connection") && msg.includes("timeout") ||
      msg.includes("prismaclientinitialization") ||
      msg.includes("datasource") && msg.includes("url")
    );
  }

  return false;
}

/** 数据库不可用时的安全响应 */
export function dbUnavailableResponse(): NextResponse {
  return NextResponse.json(
    {
      error: "服务暂时不可用",
      message: "数据库连接异常，请稍后重试。您的数据已安全保存。",
      degraded: true,
    },
    { status: 503 }
  );
}

/**
 * 通用异常 → 安全 JSON 响应
 * - DB 连接异常 → 503
 * - 其他错误 → 500（内部日志，客户端仅显示通用消息）
 */
export function handleApiError(error: unknown, context: string): NextResponse {
  if (isDbConnectionError(error)) {
    console.error(`[DB DOWN] ${context}:`, (error as Error).message);
    return dbUnavailableResponse();
  }

  // 不暴露内部错误细节
  console.error(`[API Error] ${context}:`, error);
  return NextResponse.json(
    { error: "服务器内部错误，请稍后重试" },
    { status: 500 }
  );
}
