// ====== 模板收藏 API（用户隔离 + DB 异常处理） ======
import { NextResponse } from "next/server";
import { requireUserId } from "@/lib/auth-utils";
import { prisma } from "@/lib/db";
import { toggleFavoriteSchema, formatZodError } from "@/lib/validators";
import { handleApiError } from "@/lib/db-errors";

export const dynamic = "force-dynamic";

// GET /api/favorites
export async function GET() {
  try {
    const userId = await requireUserId();
    const favs = await prisma.favorite.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(favs.map((f) => f.templateId));
  } catch (e: any) {
    if (e.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "请先登录" }, { status: 401 });
    }
    return handleApiError(e, "GET /api/favorites");
  }
}

// POST /api/favorites
export async function POST(request: Request) {
  try {
    const userId = await requireUserId();

    const raw = await request.json().catch(() => null);
    if (!raw) {
      return NextResponse.json({ error: "请求体不能为空" }, { status: 400 });
    }

    const parsed = toggleFavoriteSchema.safeParse(raw);
    if (!parsed.success) {
      return formatZodError(parsed.error);
    }

    const { templateId } = parsed.data;
    const existing = await prisma.favorite.findUnique({
      where: { userId_templateId: { userId, templateId } },
    });

    if (existing) {
      await prisma.favorite.delete({ where: { id: existing.id } });
      return NextResponse.json({ favorited: false });
    } else {
      await prisma.favorite.create({ data: { userId, templateId } });
      return NextResponse.json({ favorited: true });
    }
  } catch (e: any) {
    if (e.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "请先登录" }, { status: 401 });
    }
    return handleApiError(e, "POST /api/favorites");
  }
}
