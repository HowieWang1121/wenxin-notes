// ===== 汉语言文学 - 内置模板库 =====
import type { NoteTemplate } from "./types";

export const BUILT_IN_TEMPLATES: NoteTemplate[] = [
  {
    id: "tpl-ancient-poetry",
    name: "古代诗词赏析",
    description: "专为唐诗宋词赏析设计，包含格律分析、意象解读、名句摘录区域",
    category: "ancient-lit",
    icon: "ScrollText",
    defaultPaperStyle: "ruled",
    defaultPageSize: "A4",
    defaultOrientation: "portrait",
    isBuiltIn: true,
    isFavorite: false,
    sections: [
      { id: "title", type: "title", label: "标题区", enabled: true, position: { row: 1, column: 1, rowSpan: 1, columnSpan: 2 } },
      { id: "content", type: "content", label: "正文赏析", enabled: true, position: { row: 2, column: 1, rowSpan: 3, columnSpan: 1 } },
      { id: "annotations", type: "annotations", label: "批注区", enabled: true, position: { row: 2, column: 2, rowSpan: 2, columnSpan: 1 } },
      { id: "key-points", type: "key-points", label: "重点整理", enabled: true, position: { row: 4, column: 2, rowSpan: 1, columnSpan: 1 } },
      { id: "mind-extension", type: "mind-extension", label: "思维延伸", enabled: true, position: { row: 5, column: 1, rowSpan: 1, columnSpan: 2 } },
    ],
  },
  {
    id: "tpl-modern-novel",
    name: "现代小说分析",
    description: "适合鲁迅、老舍、沈从文等现代作家作品分析，包含人物关系与主题探讨",
    category: "modern-lit",
    icon: "BookOpen",
    defaultPaperStyle: "ruled",
    defaultPageSize: "A4",
    defaultOrientation: "portrait",
    isBuiltIn: true,
    isFavorite: false,
    sections: [
      { id: "title", type: "title", label: "标题区", enabled: true, position: { row: 1, column: 1, rowSpan: 1, columnSpan: 2 } },
      { id: "content", type: "content", label: "文本分析", enabled: true, position: { row: 2, column: 1, rowSpan: 2, columnSpan: 2 } },
      { id: "key-points", type: "key-points", label: "重点整理", enabled: true, position: { row: 4, column: 1, rowSpan: 1, columnSpan: 1 } },
      { id: "annotations", type: "annotations", label: "批注区", enabled: true, position: { row: 4, column: 2, rowSpan: 1, columnSpan: 1 } },
      { id: "mind-extension", type: "mind-extension", label: "人物关系与结构", enabled: true, position: { row: 5, column: 1, rowSpan: 1, columnSpan: 2 } },
    ],
  },
  {
    id: "tpl-lit-theory",
    name: "文学理论笔记",
    description: "适用于文学概论、美学原理、西方文论等理论课程笔记整理",
    category: "literary-theory",
    icon: "Lightbulb",
    defaultPaperStyle: "grid",
    defaultPageSize: "A4",
    defaultOrientation: "portrait",
    isBuiltIn: true,
    isFavorite: false,
    sections: [
      { id: "title", type: "title", label: "标题区", enabled: true, position: { row: 1, column: 1, rowSpan: 1, columnSpan: 2 } },
      { id: "key-points", type: "key-points", label: "核心概念", enabled: true, position: { row: 2, column: 1, rowSpan: 1, columnSpan: 2 } },
      { id: "content", type: "content", label: "理论阐述", enabled: true, position: { row: 3, column: 1, rowSpan: 2, columnSpan: 1 } },
      { id: "annotations", type: "annotations", label: "文献引用", enabled: true, position: { row: 3, column: 2, rowSpan: 2, columnSpan: 1 } },
      { id: "mind-extension", type: "mind-extension", label: "理论延伸", enabled: true, position: { row: 5, column: 1, rowSpan: 1, columnSpan: 2 } },
    ],
  },
  {
    id: "tpl-linguistics",
    name: "语言学分析",
    description: "现代汉语、古代汉语、语言学纲要等课程的笔记模板",
    category: "linguistics",
    icon: "Languages",
    defaultPaperStyle: "grid",
    defaultPageSize: "A4",
    defaultOrientation: "portrait",
    isBuiltIn: true,
    isFavorite: false,
    sections: [
      { id: "title", type: "title", label: "标题区", enabled: true, position: { row: 1, column: 1, rowSpan: 1, columnSpan: 2 } },
      { id: "content", type: "content", label: "语法分析", enabled: true, position: { row: 2, column: 1, rowSpan: 2, columnSpan: 2 } },
      { id: "key-points", type: "key-points", label: "重点术语", enabled: true, position: { row: 4, column: 1, rowSpan: 1, columnSpan: 1 } },
      { id: "annotations", type: "annotations", label: "例证补充", enabled: true, position: { row: 4, column: 2, rowSpan: 1, columnSpan: 1 } },
      { id: "mind-extension", type: "mind-extension", label: "语言演变", enabled: false, position: { row: 5, column: 1, rowSpan: 1, columnSpan: 2 } },
    ],
  },
  {
    id: "tpl-reading",
    name: "阅读摘录卡",
    description: "读书笔记专用，记录精彩段落与阅读感悟，适合阅读爱好者",
    category: "reading-notes",
    icon: "Bookmark",
    defaultPaperStyle: "blank",
    defaultPageSize: "A5",
    defaultOrientation: "portrait",
    isBuiltIn: true,
    isFavorite: false,
    sections: [
      { id: "title", type: "title", label: "书目信息", enabled: true, position: { row: 1, column: 1, rowSpan: 1, columnSpan: 2 } },
      { id: "key-points", type: "key-points", label: "精彩摘录", enabled: true, position: { row: 2, column: 1, rowSpan: 2, columnSpan: 2 } },
      { id: "annotations", type: "annotations", label: "阅读感悟", enabled: true, position: { row: 4, column: 1, rowSpan: 1, columnSpan: 2 } },
      { id: "mind-extension", type: "mind-extension", label: "延伸思考", enabled: false, position: { row: 5, column: 1, rowSpan: 1, columnSpan: 2 } },
    ],
  },
  {
    id: "tpl-annotation",
    name: "批注整理模板",
    description: "整理教师批注与文献评注，适合论文写作与考研复习",
    category: "annotation",
    icon: "PenLine",
    defaultPaperStyle: "ruled",
    defaultPageSize: "A4",
    defaultOrientation: "landscape",
    isBuiltIn: true,
    isFavorite: false,
    sections: [
      { id: "title", type: "title", label: "标题区", enabled: true, position: { row: 1, column: 1, rowSpan: 1, columnSpan: 3 } },
      { id: "content", type: "content", label: "原文段落", enabled: true, position: { row: 2, column: 1, rowSpan: 2, columnSpan: 1 } },
      { id: "annotations", type: "annotations", label: "左侧批注", enabled: true, position: { row: 2, column: 2, rowSpan: 2, columnSpan: 1 } },
      { id: "key-points", type: "key-points", label: "右侧批注", enabled: true, position: { row: 2, column: 3, rowSpan: 2, columnSpan: 1 } },
      { id: "mind-extension", type: "mind-extension", label: "综合评述", enabled: true, position: { row: 4, column: 1, rowSpan: 1, columnSpan: 3 } },
    ],
  },
];

export function getBuiltInTemplates(): NoteTemplate[] {
  return BUILT_IN_TEMPLATES;
}

export function getTemplateById(id: string): NoteTemplate | undefined {
  return BUILT_IN_TEMPLATES.find((t) => t.id === id);
}

export function getTemplatesByCategory(category: string): NoteTemplate[] {
  if (category === "all") return BUILT_IN_TEMPLATES;
  return BUILT_IN_TEMPLATES.filter((t) => t.category === category);
}
