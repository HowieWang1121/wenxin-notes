// ====== 注册 API（Rate Limit + DB 异常处理） ======
import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { prisma } from "@/lib/db";
import { registerSchema, formatZodError } from "@/lib/validators";
import { registerLimiter, checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { handleApiError } from "@/lib/db-errors";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rateLimitResponse = await checkRateLimit(registerLimiter, `register:${ip}`);
    if (rateLimitResponse) return rateLimitResponse;

    const raw = await request.json().catch(() => null);
    if (!raw) {
      return NextResponse.json({ error: "请求体不能为空" }, { status: 400 });
    }

    const parsed = registerSchema.safeParse(raw);
    if (!parsed.success) {
      return formatZodError(parsed.error);
    }

    const { email, password, name } = parsed.data;
    const normalizedEmail = email.toLowerCase().trim();

    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return NextResponse.json({ error: "该邮箱已注册" }, { status: 409 });
    }

    const passwordHash = await hash(password, 12);
    await prisma.user.create({
      data: { email: normalizedEmail, passwordHash, name: name || null },
    });

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "POST /api/register");
  }
}
