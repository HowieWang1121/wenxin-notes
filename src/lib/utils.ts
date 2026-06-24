import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Generate a unique ID using crypto API for zero collision risk */
export function generateId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  // Fallback for environments without crypto API
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}-${Math.random().toString(36).slice(2, 9)}`
}

/** Format date to Chinese locale */
export function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  })
}

/** Format relative time */
export function formatRelativeTime(dateStr: string): string {
  const now = Date.now()
  const date = new Date(dateStr).getTime()
  const diff = now - date
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return "刚刚"
  if (minutes < 60) return `${minutes} 分钟前`
  if (hours < 24) return `${hours} 小时前`
  if (days < 7) return `${days} 天前`
  return formatDate(dateStr)
}

/** Truncate text */
export function truncate(text: string, length: number): string {
  if (text.length <= length) return text
  return text.slice(0, length) + "…"
}

/** Paper style labels */
export const PAPER_STYLE_LABELS: Record<string, string> = {
  ruled: "横线版",
  grid: "方格版",
  blank: "空白版",
}

/** Template category labels */
export const TEMPLATE_CATEGORY_LABELS: Record<string, string> = {
  "ancient-lit": "古代文学",
  "modern-lit": "现代文学",
  "literary-theory": "文学理论",
  linguistics: "语言学",
  "reading-notes": "阅读摘录",
  annotation: "批注整理",
}

/** Annotation type labels */
export const ANNOTATION_TYPE_LABELS: Record<string, string> = {
  teacher: "教师批注",
  reflection: "阅读感悟",
  reference: "文献补充",
  citation: "引用出处",
}

/** Key point category labels */
export const KEY_POINT_CATEGORY_LABELS: Record<string, string> = {
  core: "核心观点",
  quote: "名句摘录",
  exam: "考试重点",
  keyword: "关键词",
}

/** Mind extension category labels */
export const MIND_EXTENSION_LABELS: Record<string, string> = {
  character: "人物关系",
  structure: "作品结构",
  school: "文学流派",
  technique: "写作手法",
  other: "其他",
}
