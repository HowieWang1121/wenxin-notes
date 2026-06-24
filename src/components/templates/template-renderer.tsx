"use client";

import { forwardRef } from "react";
import type { NoteEntry, NoteTemplate, PaperStyle } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  KEY_POINT_CATEGORY_LABELS,
  ANNOTATION_TYPE_LABELS,
  MIND_EXTENSION_LABELS,
} from "@/lib/utils";

// ====== 导出兼容颜色常量（rgb 格式，html2canvas 可解析） ======
// 不使用 Tailwind opacity 修饰符（如 text-foreground/80），
// 因为 Tailwind v4 会将其编译为 oklch()，html2canvas 无法解析。
const C = {
  // 主文字 #333333
  fg80:  "rgb(51,51,51,0.8)",
  fg70:  "rgb(51,51,51,0.7)",
  fg60:  "rgb(51,51,51,0.6)",
  fg50:  "rgb(51,51,51,0.5)",
  // 弱文字 #8C8C8C
  mf60:  "rgb(140,140,140,0.6)",
  mf50:  "rgb(140,140,140,0.5)",
  mf40:  "rgb(140,140,140,0.4)",
  mf30:  "rgb(140,140,140,0.3)",
  mf20:  "rgb(140,140,140,0.2)",
  mf15:  "rgb(140,140,140,0.15)",
  // 边框 #E5DFD5
  bd40:  "rgb(229,223,213,0.4)",
  bd30:  "rgb(229,223,213,0.3)",
  bd20:  "rgb(229,223,213,0.2)",
  // Sage #BFC9B3
  sage20:"rgb(191,201,179,0.2)",
  // Accent #EDE8DF
  acc30: "rgb(237,232,223,0.3)",
  // Dark mode overrides
  fg80d: "rgb(212,207,200,0.8)",
  fg70d: "rgb(212,207,200,0.7)",
  fg60d: "rgb(212,207,200,0.6)",
  mf50d: "rgb(138,133,128,0.5)",
  bd30d: "rgb(58,53,48,0.3)",
  bd40d: "rgb(58,53,48,0.4)",
} as const;

interface TemplateRendererProps {
  note?: Partial<NoteEntry>;
  template?: NoteTemplate;
  className?: string;
  showDecorations?: boolean;
  editable?: boolean;
  onContentChange?: (value: string) => void;
}

export const TemplateRenderer = forwardRef<HTMLDivElement, TemplateRendererProps>(
  function TemplateRenderer({ note, template, className, showDecorations = true, editable = false, onContentChange }, ref) {
    const paperStyle: PaperStyle = note?.paperStyle || template?.defaultPaperStyle || "ruled";
    const sections = template?.sections || [];

    const paperBg = paperStyle === "ruled" ? "ruled-lines" : paperStyle === "grid" ? "grid-pattern" : "";
    const titleSec = sections.find((s) => s.type === "title");
    const contentSec = sections.find((s) => s.type === "content");
    const annSec = sections.find((s) => s.type === "annotations");
    const kpSec = sections.find((s) => s.type === "key-points");
    const mindSec = sections.find((s) => s.type === "mind-extension");
    const isLandscape = note?.orientation === "landscape" || template?.defaultOrientation === "landscape";

    return (
      <div
        ref={ref}
        className={cn(
          "relative bg-white dark:bg-[#1a1a16]",
          "shadow-sm",
          isLandscape ? "aspect-[1.414/1]" : "aspect-[1/1.414]",
          "max-w-full overflow-hidden",
          className
        )}
        style={{ borderRadius: "0.25rem", borderColor: C.bd30 }}
      >
        {/* 纸张纹理 */}
        <div className={cn("absolute inset-0", paperBg, paperStyle === "blank" && "bg-white dark:bg-[#1a1a16]")} />

        {/* 装饰线 */}
        {showDecorations && (
          <>
            <div className="absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-transparent to-transparent no-print"
              style={{ backgroundImage: `linear-gradient(to right, transparent, ${C.bd20}, transparent)` }} />
            <div className="absolute bottom-0 left-6 right-6 h-px bg-gradient-to-r from-transparent to-transparent no-print"
              style={{ backgroundImage: `linear-gradient(to right, transparent, ${C.bd20}, transparent)` }} />
          </>
        )}

        {/* 内容 */}
        <div className="relative z-10 h-full p-6 md:p-8 flex flex-col gap-4">
          {/* 1. 标题区 */}
          {titleSec?.enabled && (
            <div className="flex-shrink-0 pb-3" style={{ borderBottom: `1px dashed ${C.bd40}`, color: C.mf60 }}>
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-[0.6rem] md:text-[0.65rem]" style={{ color: C.mf60 }}>
                {note?.courseName && <span>课程：{note.courseName}</span>}
                {note?.workTitle && <span>作品：{note.workTitle}</span>}
                {note?.author && <span>作者：{note.author}</span>}
                {note?.date && <span>日期：{note.date}</span>}
                {note?.pageNumber && <span>页码：{note.pageNumber}</span>}
              </div>
              {note?.title && (
                <h1 className="text-base md:text-lg font-normal mt-1.5 tracking-wide text-foreground">{note.title}</h1>
              )}
              {!note?.title && !note?.courseName && !note?.author && (
                <p className="text-[0.6rem] italic print:hidden" style={{ color: C.mf20 }}>在左侧填写笔记信息…</p>
              )}
            </div>
          )}

          {/* 主区域：正文 + 批注 */}
          <div className="flex-1 grid grid-cols-3 gap-3 min-h-0">
            {/* 2. 正文 */}
            {contentSec?.enabled && (
              <div className={cn("col-span-2 flex flex-col", paperStyle === "ruled" && !editable && "ruled-lines")}>
                <div className="text-[0.55rem] uppercase tracking-wider mb-1.5 print:hidden" style={{ color: C.mf40 }}>
                  {contentSec.label}
                </div>
                <div className="flex-1">
                  {editable ? (
                    <textarea
                      value={note?.content || ""}
                      onChange={(e) => onContentChange?.(e.target.value)}
                      placeholder="在此书写你的笔记内容…"
                      className="w-full h-full min-h-[280px] resize-none bg-transparent border-0 outline-none p-0 shadow-none focus-visible:ring-0 text-[0.65rem] md:text-xs leading-[1.55rem]"
                      style={{ color: C.fg80 }}
                    />
                  ) : note?.content ? (
                    <p className="text-[0.65rem] md:text-xs leading-[1.55rem] whitespace-pre-wrap" style={{ color: C.fg80 }}>
                      {note.content}
                    </p>
                  ) : (
                    <p className="text-[0.6rem] italic leading-[1.55rem] print:hidden" style={{ color: C.mf20 }}>
                      在此书写笔记内容…
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* 3. 批注区 */}
            {annSec?.enabled && (
              <div className="col-span-1 pl-3" style={{ borderLeft: `1px dashed ${C.bd30}` }}>
                <div className="text-[0.55rem] uppercase tracking-wider mb-1.5 print:hidden" style={{ color: C.mf40 }}>
                  {annSec.label}
                </div>
                <div className="space-y-2">
                  {note?.annotations && note.annotations.filter(a => a.text.trim()).length > 0 ? (
                    note.annotations.filter(a => a.text.trim()).map((ann) => (
                      <div key={ann.id} className="text-[0.55rem] md:text-[0.6rem] leading-relaxed">
                        <span className="text-[0.5rem] uppercase tracking-wider" style={{ color: C.mf50 }}>
                          {ANNOTATION_TYPE_LABELS[ann.type]}
                        </span>
                        <p className="mt-0.5" style={{ color: C.fg60 }}>{ann.text}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-[0.55rem] italic print:hidden" style={{ color: C.mf15 }}>批注将显示在此处…</p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 底部：重点 + 思维 */}
          <div className="flex-shrink-0 grid grid-cols-2 gap-3 pt-3" style={{ borderTop: `1px dashed ${C.bd30}` }}>
            {/* 4. 重点 */}
            {kpSec?.enabled && (
              <div>
                <div className="text-[0.55rem] uppercase tracking-wider mb-1.5 print:hidden" style={{ color: C.mf40 }}>
                  {kpSec.label}
                </div>
                <div className="flex flex-wrap gap-1">
                  {note?.keyPoints && note.keyPoints.filter(kp => kp.text.trim()).length > 0 ? (
                    note.keyPoints.filter(kp => kp.text.trim()).map((kp) => (
                      <span key={kp.id} className="inline-block text-[0.55rem] px-1.5 py-0.5 rounded-sm"
                        style={{
                          backgroundColor: kp.highlighted ? C.sage20 : C.acc30,
                          color: kp.highlighted ? C.fg70 : C.mf60,
                        }}>
                        {kp.category === "keyword" ? "#" : ""}
                        {KEY_POINT_CATEGORY_LABELS[kp.category]}: {kp.text}
                      </span>
                    ))
                  ) : (
                    <span className="text-[0.55rem] italic print:hidden" style={{ color: C.mf15 }}>关键词和重点…</span>
                  )}
                </div>
              </div>
            )}

            {/* 5. 思维延伸 */}
            {mindSec?.enabled && (
              <div>
                <div className="text-[0.55rem] uppercase tracking-wider mb-1.5 print:hidden" style={{ color: C.mf40 }}>
                  {mindSec.label}
                </div>
                <div className="space-y-1">
                  {note?.mindExtensions && note.mindExtensions.filter(me => me.title.trim() || me.content.trim()).length > 0 ? (
                    note.mindExtensions.filter(me => me.title.trim() || me.content.trim()).map((me) => (
                      <div key={me.id} className="text-[0.55rem] leading-relaxed">
                        <span style={{ color: C.mf50 }}>{MIND_EXTENSION_LABELS[me.category]}：</span>
                        <span style={{ color: C.fg60 }}>{me.title || me.content}</span>
                        {me.hasDiagram && (
                          <span className="inline-block ml-1 text-[0.5rem] print:hidden" style={{ color: C.mf30 }}>[图示]</span>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="text-[0.55rem] italic print:hidden" style={{ color: C.mf15 }}>人物关系、作品结构分析…</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 印章 */}
        {showDecorations && note?.title && (
          <div className="absolute bottom-3 right-4 no-print">
            <span className="seal-mark text-[0.5rem]">文心</span>
          </div>
        )}
      </div>
    );
  }
);
