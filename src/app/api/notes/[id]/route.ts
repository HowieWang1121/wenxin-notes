// ====== 单条笔记 API（所有权校验 + DB 异常处理） ======
import { NextResponse } from "next/server";
import { requireUserId } from "@/lib/auth-utils";
import { prisma } from "@/lib/db";
import { updateNoteSchema, formatZodError } from "@/lib/validators";
import { handleApiError } from "@/lib/db-errors";

export const dynamic = "force-dynamic";

const FORBIDDEN = (msg: string) => NextResponse.json({ error: msg }, { status: 403 });
const NOT_FOUND = () => NextResponse.json({ error: "笔记未找到" }, { status: 404 });

function parseNote(note: any) {
  return {
    ...note,
    annotations: typeof note.annotations === "string" ? JSON.parse(note.annotations) : note.annotations,
    keyPoints: typeof note.keyPoints === "string" ? JSON.parse(note.keyPoints) : note.keyPoints,
    mindExtensions: typeof note.mindExtensions === "string" ? JSON.parse(note.mindExtensions) : note.mindExtensions,
  };
}

// GET /api/notes/:id
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireUserId();
    const { id } = await params;

    const note = await prisma.note.findUnique({ where: { id } });
    if (!note) return NOT_FOUND();
    if (note.userId !== userId) return FORBIDDEN("无权访问");

    return NextResponse.json(parseNote(note));
  } catch (e: any) {
    if (e.message === "UNAUTHORIZED") return NextResponse.json({ error: "请先登录" }, { status: 401 });
    return handleApiError(e, `GET /api/notes/${(await params).id}`);
  }
}

// PUT /api/notes/:id
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireUserId();
    const { id } = await params;

    const existing = await prisma.note.findUnique({ where: { id } });
    if (!existing) return NOT_FOUND();
    if (existing.userId !== userId) return FORBIDDEN("无权修改");

    const raw = await req.json().catch(() => null);
    if (!raw) return NextResponse.json({ error: "请求体不能为空" }, { status: 400 });

    const parsed = updateNoteSchema.safeParse(raw);
    if (!parsed.success) return formatZodError(parsed.error);

    const body = parsed.data;
    const updated = await prisma.note.update({
      where: { id },
      data: {
        ...(body.title !== undefined && { title: body.title }),
        ...(body.courseName !== undefined && { courseName: body.courseName }),
        ...(body.workTitle !== undefined && { workTitle: body.workTitle }),
        ...(body.author !== undefined && { author: body.author }),
        ...(body.date !== undefined && { date: body.date }),
        ...(body.pageNumber !== undefined && { pageNumber: body.pageNumber }),
        ...(body.content !== undefined && { content: body.content }),
        ...(body.annotations !== undefined && { annotations: JSON.stringify(body.annotations) }),
        ...(body.keyPoints !== undefined && { keyPoints: JSON.stringify(body.keyPoints) }),
        ...(body.mindExtensions !== undefined && { mindExtensions: JSON.stringify(body.mindExtensions) }),
        ...(body.paperStyle !== undefined && { paperStyle: body.paperStyle }),
        ...(body.pageSize !== undefined && { pageSize: body.pageSize }),
        ...(body.orientation !== undefined && { orientation: body.orientation }),
        ...(body.templateId !== undefined && { templateId: body.templateId ?? null }),
        updatedAt: new Date(),
      },
    });

    return NextResponse.json(updated);
  } catch (e: any) {
    if (e.message === "UNAUTHORIZED") return NextResponse.json({ error: "请先登录" }, { status: 401 });
    return handleApiError(e, `PUT /api/notes/${(await params).id}`);
  }
}

// DELETE /api/notes/:id
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireUserId();
    const { id } = await params;

    const existing = await prisma.note.findUnique({ where: { id } });
    if (!existing) return NOT_FOUND();
    if (existing.userId !== userId) return FORBIDDEN("无权删除");

    await prisma.note.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (e: any) {
    if (e.message === "UNAUTHORIZED") return NextResponse.json({ error: "请先登录" }, { status: 401 });
    return handleApiError(e, `DELETE /api/notes/${(await params).id}`);
  }
}
