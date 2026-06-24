"use client";

import { useState, useMemo, useCallback, useRef, forwardRef, useImperativeHandle } from "react";
import type {
  NoteEntry, Annotation, KeyPoint, MindExtension,
  PaperStyle, PageSize, Orientation, NoteTemplate,
} from "@/lib/types";
import {
  generateId,
  PAPER_STYLE_LABELS,
} from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { ChevronDown, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { TemplateRenderer } from "@/components/templates/template-renderer";

// ====== 暴露给父组件 ======
export interface NoteEditorHandle {
  getNote: () => NoteEntry;
  triggerSave: () => void;
  toggleViewMode: () => void;
  viewMode: "edit" | "preview";
  getPaperElement: () => HTMLDivElement | null;
}

interface NoteEditorProps {
  initialNote?: Partial<NoteEntry>;
  template?: NoteTemplate;
  onSave: (note: NoteEntry) => void;
}

function FormField({ label, htmlFor, children }: { label: string; htmlFor: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-xs font-medium text-muted-foreground/70 mb-1.5">{label}</label>
      {children}
    </div>
  );
}

const INPUT_CLASS = "h-10 w-full text-sm border-border/50 bg-cream/30 focus:border-sage/50 rounded-xl";

export const NoteEditor = forwardRef<NoteEditorHandle, NoteEditorProps>(
  function NoteEditor({ initialNote, template, onSave }, ref) {
    const [title, setTitle] = useState(initialNote?.title || "");
    const [courseName, setCourseName] = useState(initialNote?.courseName || "");
    const [workTitle, setWorkTitle] = useState(initialNote?.workTitle || "");
    const [author, setAuthor] = useState(initialNote?.author || "");
    const [date, setDate] = useState(initialNote?.date || new Date().toISOString().split("T")[0]);
    const [pageNumber, setPageNumber] = useState(initialNote?.pageNumber || "");
    const [content, setContent] = useState(initialNote?.content || "");
    const [paperStyle, setPaperStyle] = useState<PaperStyle>(
      initialNote?.paperStyle || template?.defaultPaperStyle || "ruled"
    );
    const [pageSize, setPageSize] = useState<PageSize>(
      initialNote?.pageSize || template?.defaultPageSize || "A4"
    );
    const [orientation, setOrientation] = useState<Orientation>(
      initialNote?.orientation || template?.defaultOrientation || "portrait"
    );
    const [annotations, setAnnotations] = useState<Annotation[]>(initialNote?.annotations || []);
    const [keyPoints, setKeyPoints] = useState<KeyPoint[]>(initialNote?.keyPoints || []);
    const [mindExtensions, setMindExtensions] = useState<MindExtension[]>(initialNote?.mindExtensions || []);
    const [paperExpanded, setPaperExpanded] = useState(false);
    const [viewMode, setViewMode] = useState<"edit" | "preview">("edit");

    // ---- 计算快照 ----
    const currentNote = useMemo((): NoteEntry => ({
      id: initialNote?.id || generateId(),
      title, courseName, workTitle, author, date, pageNumber, content,
      annotations, keyPoints, mindExtensions, paperStyle, pageSize, orientation,
      templateId: template?.id,
      isFavorite: initialNote?.isFavorite || false,
      createdAt: initialNote?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }), [
      initialNote?.id, initialNote?.createdAt, initialNote?.isFavorite,
      title, courseName, workTitle, author, date, pageNumber, content,
      annotations, keyPoints, mindExtensions, paperStyle, pageSize, orientation, template?.id,
    ]);

    const paperRef = useRef<HTMLDivElement>(null);

    const triggerSave = useCallback(() => { onSave(currentNote); }, [onSave, currentNote]);
    const toggleViewMode = useCallback(() => {
      setViewMode((p) => (p === "edit" ? "preview" : "edit"));
    }, []);

    useImperativeHandle(ref, () => ({
      getNote: () => currentNote,
      triggerSave,
      toggleViewMode,
      viewMode,
      getPaperElement: () => paperRef.current,
    }), [currentNote, triggerSave, toggleViewMode, viewMode]);

    // ---- 左侧面板 ----
    const leftPanel = (
      <div className="flex flex-col gap-5 no-print">
        <div className="flex flex-col gap-4">
          <FormField label="笔记标题" htmlFor="note-title">
            <Input id="note-title" placeholder="请输入笔记标题" value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={cn(INPUT_CLASS, "text-base font-medium")} />
          </FormField>
          <FormField label="课程名称" htmlFor="note-course">
            <Input id="note-course" placeholder="例如：中国古代文学" value={courseName}
              onChange={(e) => setCourseName(e.target.value)} className={INPUT_CLASS} />
          </FormField>
          <FormField label="作者" htmlFor="note-author">
            <Input id="note-author" placeholder="例如：杜甫" value={author}
              onChange={(e) => setAuthor(e.target.value)} className={INPUT_CLASS} />
          </FormField>
          <FormField label="作品名称" htmlFor="note-work">
            <Input id="note-work" placeholder="例如：春望" value={workTitle}
              onChange={(e) => setWorkTitle(e.target.value)} className={INPUT_CLASS} />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="日期" htmlFor="note-date">
              <Input id="note-date" type="date" value={date}
                onChange={(e) => setDate(e.target.value)} className={INPUT_CLASS} />
            </FormField>
            <FormField label="页码" htmlFor="note-page">
              <Input id="note-page" placeholder="P.42" value={pageNumber}
                onChange={(e) => setPageNumber(e.target.value)} className={INPUT_CLASS} />
            </FormField>
          </div>
        </div>

        {/* 批注编辑区 */}
        <div className="border-t border-border/30 pt-4">
          <h4 className="text-xs font-medium text-muted-foreground/60 mb-2">批注</h4>
          {annotations.map((ann, i) => (
            <div key={ann.id} className="flex gap-1.5 mb-1.5 items-center">
              <Select value={ann.type} onValueChange={(v) => { if (!v) return; setAnnotations((p) => { const u=[...p]; u[i]={...u[i], type: v as Annotation["type"]}; return u; }); }}>
                <SelectTrigger className="h-7 w-24 rounded-lg text-[0.6rem] border-border/50 flex-shrink-0"><SelectValue /></SelectTrigger>
                <SelectContent>{["teacher","reflection","reference","citation"].map((t) => (<SelectItem key={t} value={t}>{({teacher:"教师",reflection:"感悟",reference:"文献",citation:"引用"} as Record<string,string>)[t]}</SelectItem>))}</SelectContent>
              </Select>
              <Input placeholder="内容" value={ann.text}
                onChange={(e) => { setAnnotations((p) => { const u=[...p]; u[i]={...u[i], text:e.target.value}; return u; }); }}
                className="h-7 flex-1 text-[0.6rem] border-border/50 bg-cream/30 rounded-lg" />
              <button onClick={() => setAnnotations((p) => p.filter((_,j)=>j!==i))}
                className="text-muted-foreground/30 hover:text-destructive text-xs flex-shrink-0">✕</button>
            </div>
          ))}
          <Button variant="ghost" size="sm" onClick={() => setAnnotations((p)=>[...p,{id:generateId(),text:"",type:"reflection" as const,position:"right" as const}])}
            className="h-6 text-xs rounded-full text-muted-foreground/50 hover:text-foreground mt-1">+ 添加批注</Button>
        </div>

        {/* 重点编辑区 */}
        <div className="border-t border-border/30 pt-4">
          <h4 className="text-xs font-medium text-muted-foreground/60 mb-2">重点整理</h4>
          {keyPoints.map((kp, i) => (
            <div key={kp.id} className="flex gap-1 mb-1.5 items-center">
              <Select value={kp.category} onValueChange={(v) => { if (!v) return; setKeyPoints((p) => { const u=[...p]; u[i]={...u[i], category: v as KeyPoint["category"]}; return u; }); }}>
                <SelectTrigger className="h-7 w-24 rounded-lg text-[0.6rem] border-border/50 flex-shrink-0"><SelectValue /></SelectTrigger>
                <SelectContent>{["core","quote","exam","keyword"].map((c) => (<SelectItem key={c} value={c}>{({core:"核心",quote:"名句",exam:"考点",keyword:"关键词"} as Record<string,string>)[c]}</SelectItem>))}</SelectContent>
              </Select>
              <Input placeholder="内容" value={kp.text}
                onChange={(e) => { setKeyPoints((p) => { const u=[...p]; u[i]={...u[i], text:e.target.value}; return u; }); }}
                className="h-7 flex-1 text-[0.6rem] border-border/50 bg-cream/30 rounded-lg" />
              <button onClick={() => setKeyPoints((p) => p.filter((_,j)=>j!==i))}
                className="text-muted-foreground/30 hover:text-destructive text-xs flex-shrink-0">✕</button>
            </div>
          ))}
          <Button variant="ghost" size="sm" onClick={() => setKeyPoints((p)=>[...p,{id:generateId(),text:"",category:"core" as const,highlighted:false}])}
            className="h-6 text-xs rounded-full text-muted-foreground/50 hover:text-foreground mt-1">+ 添加重点</Button>
        </div>

        {/* 思维延伸编辑区 */}
        <div className="border-t border-border/30 pt-4">
          <h4 className="text-xs font-medium text-muted-foreground/60 mb-2">思维延伸</h4>
          {mindExtensions.map((me, i) => (
            <div key={me.id} className="flex gap-1 mb-1.5 items-center">
              <Select value={me.category} onValueChange={(v) => { if (!v) return; setMindExtensions((p) => { const u=[...p]; u[i]={...u[i], category: v as MindExtension["category"]}; return u; }); }}>
                <SelectTrigger className="h-7 w-24 rounded-lg text-[0.6rem] border-border/50 flex-shrink-0"><SelectValue /></SelectTrigger>
                <SelectContent>{["character","structure","school","technique","other"].map((c) => (<SelectItem key={c} value={c}>{({character:"人物",structure:"结构",school:"流派",technique:"手法",other:"其他"} as Record<string,string>)[c]}</SelectItem>))}</SelectContent>
              </Select>
              <Input placeholder="标题" value={me.title}
                onChange={(e) => { setMindExtensions((p) => { const u=[...p]; u[i]={...u[i], title:e.target.value}; return u; }); }}
                className="h-7 w-20 text-[0.6rem] border-border/50 bg-cream/30 rounded-lg" />
              <Input placeholder="内容" value={me.content}
                onChange={(e) => { setMindExtensions((p) => { const u=[...p]; u[i]={...u[i], content:e.target.value}; return u; }); }}
                className="h-7 flex-1 text-[0.6rem] border-border/50 bg-cream/30 rounded-lg" />
              <button onClick={() => setMindExtensions((p) => p.filter((_,j)=>j!==i))}
                className="text-muted-foreground/30 hover:text-destructive text-xs flex-shrink-0">✕</button>
            </div>
          ))}
          <Button variant="ghost" size="sm" onClick={() => setMindExtensions((p)=>[...p,{id:generateId(),title:"",content:"",category:"other" as const,hasDiagram:false}])}
            className="h-6 text-xs rounded-full text-muted-foreground/50 hover:text-foreground mt-1">+ 添加延伸</Button>
        </div>

        {/* 纸张设置（折叠） */}
        <div className="border-t border-border/30 pt-3">
          <button type="button" onClick={() => setPaperExpanded(!paperExpanded)}
            className="flex items-center gap-1.5 w-full text-xs font-medium text-muted-foreground/60 hover:text-muted-foreground transition-colors py-1">
            {paperExpanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
            纸张设置
          </button>
          {paperExpanded && (
            <div className="mt-3 space-y-3 animate-in fade-in duration-200">
              <div className="flex flex-wrap gap-1.5">
                {(["ruled", "grid", "blank"] as PaperStyle[]).map((s) => (
                  <Button key={s} variant={paperStyle === s ? "default" : "outline"} size="sm"
                    onClick={() => setPaperStyle(s)}
                    className={cn("h-7 rounded-full text-xs font-normal transition-all",
                      paperStyle === s ? "bg-primary/90 text-primary-foreground border-primary/90"
                                      : "border-border/50 text-muted-foreground hover:bg-accent")}>
                    {PAPER_STYLE_LABELS[s]}
                  </Button>
                ))}
              </div>
              <div className="flex gap-2">
                <Select value={pageSize} onValueChange={(v) => { if (v) setPageSize(v as PageSize); }}>
                  <SelectTrigger className="h-7 w-20 rounded-full text-xs border-border/50"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="A4">A4</SelectItem><SelectItem value="A5">A5</SelectItem></SelectContent>
                </Select>
                <Select value={orientation} onValueChange={(v) => { if (v) setOrientation(v as Orientation); }}>
                  <SelectTrigger className="h-7 w-20 rounded-full text-xs border-border/50"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="portrait">竖版</SelectItem><SelectItem value="landscape">横版</SelectItem></SelectContent>
                </Select>
              </div>
            </div>
          )}
        </div>
      </div>
    );

    // ====== 主渲染 ======
    return (
      <div className="flex flex-col lg:flex-row gap-8 lg:gap-10">
        {/* 左侧面板 — 仅编辑模式显示 */}
        {viewMode === "edit" && (
          <div className="lg:w-[340px] lg:flex-shrink-0 no-print">
            <div className="lg:sticky lg:top-24 max-h-[calc(100vh-8rem)] overflow-y-auto scrollbar-literary">
              {leftPanel}
            </div>
          </div>
        )}

        {/* 右侧 — 始终渲染 TemplateRenderer（纸张 = 最终导出） */}
        <div className={cn("flex-1 min-w-0", viewMode === "preview" && "max-w-3xl mx-auto")}>
          <TemplateRenderer
            ref={paperRef}
            note={currentNote}
            template={template}
            editable={viewMode === "edit"}
            onContentChange={setContent}
            showDecorations={true}
          />
        </div>
      </div>
    );
  }
);
