// ====== 导出频率检查（20次/分钟 + DB 异常处理） ======
import { NextResponse } from "next/server";
import { requireUserId } from "@/lib/auth-utils";
import { exportLimiter, checkRateLimit } from "@/lib/rate-limit";
import { handleApiError } from "@/lib/db-errors";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const userId = await requireUserId();
    const rateLimitResponse = await checkRateLimit(exportLimiter, `export:${userId}`);
    if (rateLimitResponse) return rateLimitResponse;

    return NextResponse.json({ allowed: true });
  } catch (e: any) {
    if (e.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "请先登录" }, { status: 401 });
    }
    return handleApiError(e, "POST /api/export-check");
  }
}
