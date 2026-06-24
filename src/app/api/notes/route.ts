// ====== 笔记列表 API（用户隔离 + Rate Limit + DB 异常处理） ======
import { NextResponse } from "next/server";
import { requireUserId } from "@/lib/auth-utils";
import { prisma } from "@/lib/db";
import { createNoteSchema, formatZodError } from "@/lib/validators";
import { noteCreateLimiter, checkRateLimit } from "@/lib/rate-limit";
import { handleApiError } from "@/lib/db-errors";

export const dynamic = "force-dynamic";

// 将 SQLite 中存储的 JSON 字符串解析为对象
function parseNote(note: any) {
  return {
    ...note,
    annotations: typeof note.annotations === "string" ? JSON.parse(note.annotations) : note.annotations,
    keyPoints: typeof note.keyPoints === "string" ? JSON.parse(note.keyPoints) : note.keyPoints,
    mindExtensions: typeof note.mindExtensions === "string" ? JSON.parse(note.mindExtensions) : note.mindExtensions,
  };
}

// GET /api/notes
export async function GET() {
  try {
    const userId = await requireUserId();
    const notes = await prisma.note.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
    });
    return NextResponse.json(notes.map(parseNote));
  } catch (e: any) {
    if (e.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "请先登录" }, { status: 401 });
    }
    return handleApiError(e, "GET /api/notes");
  }
}

// POST /api/notes
export async function POST(request: Request) {
  try {
    const userId = await requireUserId();

    const rateLimitResponse = await checkRateLimit(noteCreateLimiter, `note:create:${userId}`);
    if (rateLimitResponse) return rateLimitResponse;

    const raw = await request.json().catch(() => null);
    if (!raw) {
      return NextResponse.json({ error: "请求体不能为空" }, { status: 400 });
    }

    const parsed = createNoteSchema.safeParse(raw);
    if (!parsed.success) {
      return formatZodError(parsed.error);
    }

    const body = parsed.data;
    const note = await prisma.note.create({
      data: {
        userId,
        title: body.title,
        courseName: body.courseName,
        workTitle: body.workTitle,
        author: body.author,
        date: body.date,
        pageNumber: body.pageNumber,
        content: body.content,
        annotations: JSON.stringify(body.annotations),
        keyPoints: JSON.stringify(body.keyPoints),
        mindExtensions: JSON.stringify(body.mindExtensions),
        paperStyle: body.paperStyle,
        pageSize: body.pageSize,
        orientation: body.orientation,
        templateId: body.templateId ?? null,
      },
    });

    return NextResponse.json(note, { status: 201 });
  } catch (e: any) {
    if (e.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "请先登录" }, { status: 401 });
    }
    return handleApiError(e, "POST /api/notes");
  }
}
