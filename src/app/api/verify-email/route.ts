// ====== 邮箱验证 API ======
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyToken } from "@/lib/token-utils";
import { handleApiError } from "@/lib/db-errors";
import { auditLog } from "@/lib/security";

export const dynamic = "force-dynamic";

// GET /api/verify-email?token=xxx — 点击邮件中的链接验证
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token");

    if (!token) {
      return NextResponse.json({ error: "缺少验证令牌" }, { status: 400 });
    }

    const userId = await verifyToken(token, "email_verify");
    if (!userId) {
      return NextResponse.json({ error: "令牌无效或已过期" }, { status: 400 });
    }

    await prisma.user.update({
      where: { id: userId },
      data: { emailVerified: new Date() },
    });

    await auditLog({ userId, action: "email_verified", resource: "auth" });

    // 重定向到登录页
    return NextResponse.redirect(new URL("/login?verified=true", request.url));
  } catch (error) {
    return handleApiError(error, "GET /api/verify-email");
  }
}
