// ====== Zod v4 输入校验 Schema ======
import { z } from "zod";
import { NextResponse } from "next/server";

// ---- 注册 ----
export const registerSchema = z.object({
  email: z.string().trim().email("邮箱格式不正确"),
  password: z.string().min(6, "密码至少6位").max(128, "密码不能超过128位"),
  name: z.string().max(50, "昵称不能超过50字").optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;

// ---- 笔记创建 ----
export const createNoteSchema = z.object({
  title: z.string().max(200, "标题不能超过200字").optional().default(""),
  courseName: z.string().max(100, "课程名称不能超过100字").optional().default(""),
  workTitle: z.string().max(200, "作品名称不能超过200字").optional().default(""),
  author: z.string().max(100, "作者不能超过100字").optional().default(""),
  date: z.string().max(20).optional().default(""),
  pageNumber: z.string().max(20).optional().default(""),
  content: z.string().max(100_000, "正文内容不能超过10万字").optional().default(""),
  annotations: z.any().optional().default([]),
  keyPoints: z.any().optional().default([]),
  mindExtensions: z.any().optional().default([]),
  paperStyle: z.enum(["ruled", "grid", "blank"]).optional().default("ruled"),
  pageSize: z.enum(["A4", "A5"]).optional().default("A4"),
  orientation: z.enum(["portrait", "landscape"]).optional().default("portrait"),
  templateId: z.string().max(100).optional().nullable(),
});

export type CreateNoteInput = z.infer<typeof createNoteSchema>;

// ---- 笔记更新（全部可选） ----
export const updateNoteSchema = z.object({
  title: z.string().max(200, "标题不能超过200字").optional(),
  courseName: z.string().max(100, "课程名称不能超过100字").optional(),
  workTitle: z.string().max(200, "作品名称不能超过200字").optional(),
  author: z.string().max(100, "作者不能超过100字").optional(),
  date: z.string().max(20).optional(),
  pageNumber: z.string().max(20).optional(),
  content: z.string().max(100_000, "正文内容不能超过10万字").optional(),
  annotations: z.any().optional(),
  keyPoints: z.any().optional(),
  mindExtensions: z.any().optional(),
  paperStyle: z.enum(["ruled", "grid", "blank"]).optional(),
  pageSize: z.enum(["A4", "A5"]).optional(),
  orientation: z.enum(["portrait", "landscape"]).optional(),
  templateId: z.string().max(100).optional().nullable(),
});

export type UpdateNoteInput = z.infer<typeof updateNoteSchema>;

// ---- 收藏切换 ----
export const toggleFavoriteSchema = z.object({
  templateId: z.string().min(1, "模板ID不能为空"),
});

export type ToggleFavoriteInput = z.infer<typeof toggleFavoriteSchema>;

// ---- 通用校验工具 ----

/** 格式化 Zod v4 校验错误为 JSON 400 响应 */
export function formatZodError(error: z.ZodError) {
  const messages = error.issues.map(
    (e) => `${e.path.join(".") || "root"}: ${e.message}`
  );
  return NextResponse.json(
    { error: "输入校验失败", details: messages },
    { status: 400 }
  );
}
