// ===== 汉语言文学笔记 - 类型定义 =====

/** 笔记纸张样式 */
export type PaperStyle = "ruled" | "grid" | "blank";

/** 输出尺寸 */
export type PageSize = "A4" | "A5";

/** 页面方向 */
export type Orientation = "portrait" | "landscape";

/** 笔记条目 */
export interface NoteEntry {
  id: string;
  title: string;
  courseName: string;
  workTitle: string;
  author: string;
  date: string;
  pageNumber: string;
  content: string;
  annotations: Annotation[];
  keyPoints: KeyPoint[];
  mindExtensions: MindExtension[];
  paperStyle: PaperStyle;
  pageSize: PageSize;
  orientation: Orientation;
  templateId?: string;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

/** 批注 */
export interface Annotation {
  id: string;
  text: string;
  type: "teacher" | "reflection" | "reference" | "citation";
  position: "left" | "right";
  color?: string;
}

/** 重点要点 */
export interface KeyPoint {
  id: string;
  text: string;
  category: "core" | "quote" | "exam" | "keyword";
  highlighted: boolean;
}

/** 思维延伸 */
export interface MindExtension {
  id: string;
  title: string;
  content: string;
  category: "character" | "structure" | "school" | "technique" | "other";
  hasDiagram: boolean;
}

/** 笔记模板定义 */
export interface NoteTemplate {
  id: string;
  name: string;
  description: string;
  category: TemplateCategory;
  icon: string;
  thumbnail?: string;
  defaultPaperStyle: PaperStyle;
  defaultPageSize: PageSize;
  defaultOrientation: Orientation;
  isBuiltIn: boolean;
  isFavorite: boolean;
  sections: TemplateSection[];
}

/** 模板分类 */
export type TemplateCategory =
  | "ancient-lit"
  | "modern-lit"
  | "literary-theory"
  | "linguistics"
  | "reading-notes"
  | "annotation";

/** 模板区块配置 */
export interface TemplateSection {
  id: string;
  type: "title" | "content" | "annotations" | "key-points" | "mind-extension";
  label: string;
  enabled: boolean;
  position: SectionPosition;
}

export interface SectionPosition {
  row: number;
  column: number;
  rowSpan: number;
  columnSpan: number;
}

/** 应用状态 */
export interface AppState {
  notes: NoteEntry[];
  templates: NoteTemplate[];
  recentNoteIds: string[];
  activeNoteId: string | null;
}
