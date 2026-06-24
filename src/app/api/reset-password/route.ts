// ====== 密码重置 API ======
import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { prisma } from "@/lib/db";
import { createToken, verifyToken } from "@/lib/token-utils";
import { handleApiError } from "@/lib/db-errors";
import { auditLog } from "@/lib/security";
import { registerLimiter, checkRateLimit, getClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

// POST /api/reset-password — 请求重置（发令牌）
export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rateLimitResponse = await checkRateLimit(registerLimiter, `reset:${ip}`);
    if (rateLimitResponse) return rateLimitResponse;

    const { email } = await request.json();
    if (!email) {
      return NextResponse.json({ error: "邮箱为必填项" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    // 用户不存在也返回成功（防止邮箱枚举）
    if (!user) {
      return NextResponse.json({
        success: true,
        message: "如果该邮箱已注册，您将收到重置邮件",
      });
    }

    const token = await createToken(user.id, "password_reset");
    await auditLog({
      userId: user.id,
      action: "password_reset_requested",
      resource: "auth",
    });

    // 生产环境应发送邮件，这里返回令牌供开发测试
    return NextResponse.json({
      success: true,
      message: "如果该邮箱已注册，您将收到重置邮件",
      ...(process.env.NODE_ENV === "development" && { devToken: token }),
    });
  } catch (error) {
    return handleApiError(error, "POST /api/reset-password");
  }
}

// PUT /api/reset-password — 使用令牌重置密码
export async function PUT(request: Request) {
  try {
    const { token, newPassword } = await request.json();

    if (!token || !newPassword) {
      return NextResponse.json(
        { error: "令牌和新密码为必填项" },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: "新密码至少6位" },
        { status: 400 }
      );
    }

    const userId = await verifyToken(token, "password_reset");
    if (!userId) {
      return NextResponse.json(
        { error: "令牌无效或已过期" },
        { status: 400 }
      );
    }

    const passwordHash = await hash(newPassword, 12);
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash, loginAttempts: 0, lockedUntil: null },
    });

    await auditLog({
      userId,
      action: "password_reset_completed",
      resource: "auth",
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, "PUT /api/reset-password");
  }
}
