"use client";

import { useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { saveNote } from "@/lib/storage";
import { getBuiltInTemplates } from "@/lib/templates";
import { exportToPdf, exportToPng } from "@/lib/export";
import { NoteEditor, type NoteEditorHandle } from "@/components/notes/note-editor";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Save, ArrowLeft, Download, FileDown, Image, Check, Pencil, Eye, BookOpen,
} from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TEMPLATE_CATEGORY_LABELS } from "@/lib/utils";
import { cn } from "@/lib/utils";

export default function NewNotePage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const editorRef = useRef<NoteEditorHandle>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("tpl-ancient-poetry");
  const [isSaving, setIsSaving] = useState(false);
  const [viewMode, setViewMode] = useState<"edit" | "preview">("edit");

  const templates = getBuiltInTemplates();
  const selectedTemplate = templates.find((t) => t.id === selectedTemplateId) || templates[0];

  const handleSaveClick = useCallback(() => {
    const note = editorRef.current?.getNote();
    if (!note) return;
    setIsSaving(true);
    saveNote(note);
    setTimeout(() => { setIsSaving(false); router.push(`/notes/${note.id}`); }, 800);
  }, [router]);

  // 导出 PDF：直接捕获纸张 DOM，不通过浏览器打印
  const handleExportPDF = useCallback(async () => {
    const paperEl = editorRef.current?.getPaperElement();
    if (!paperEl) return;
    const note = editorRef.current?.getNote();
    const filename = note?.title || "笔记";
    await exportToPdf(paperEl, filename, selectedTemplate.defaultPageSize, selectedTemplate.defaultOrientation);
  }, [selectedTemplate]);

  // 导出 PNG
  const handleExportPNG = useCallback(async () => {
    const paperEl = editorRef.current?.getPaperElement();
    if (!paperEl) return;
    const note = editorRef.current?.getNote();
    const filename = note?.title || "笔记";
    await exportToPng(paperEl, filename);
  }, []);

  const handleToggleMode = () => {
    editorRef.current?.toggleViewMode();
    setViewMode((p) => (p === "edit" ? "preview" : "edit"));
  };

  if (status === "unauthenticated") {
    return (
      <div className="container-page py-20 text-center">
        <BookOpen className="h-10 w-10 mx-auto mb-4 text-muted-foreground/30" strokeWidth={1} />
        <h2 className="text-lg text-muted-foreground mb-2">请先登录</h2>
        <p className="text-sm text-muted-foreground/50 mb-6">登录后即可创建和编辑文学笔记</p>
        <Link href="/login?callbackUrl=/notes/new">
          <Button className="rounded-full bg-primary/90 hover:bg-primary text-primary-foreground">前往登录</Button>
        </Link>
      </div>
    );
  }

  if (status === "loading") {
    return (
      <div className="container-page py-20 text-center">
        <p className="text-sm text-muted-foreground/50">加载中…</p>
      </div>
    );
  }

  return (
    <div className="container-page py-8 md:py-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 no-print">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.back()}
            className="h-9 w-9 rounded-full" aria-label="返回">
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          </Button>
          <div>
            <h1 className="text-xl font-normal text-foreground">新建笔记</h1>
            <p className="text-xs text-muted-foreground/50">
              {viewMode === "edit" ? "编辑模式" : "预览模式"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {viewMode === "edit" && (
            <Select value={selectedTemplateId} onValueChange={(v) => v && setSelectedTemplateId(v)}>
              <SelectTrigger className="h-9 min-w-[140px] rounded-full text-sm border-border/50 bg-cream/30" aria-label="选择模板">
                <SelectValue placeholder="选择模板" />
              </SelectTrigger>
              <SelectContent>
                {templates.map((t) => (
                  <SelectItem key={t.id} value={t.id}>{t.name} · {TEMPLATE_CATEGORY_LABELS[t.category]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          <Button variant="outline" size="sm" onClick={handleToggleMode}
            className="h-9 rounded-full border-border/50 text-muted-foreground hover:text-foreground transition-all">
            {viewMode === "edit" ? (
              <><Eye className="h-3.5 w-3.5 mr-1.5" />预览</>
            ) : (
              <><Pencil className="h-3.5 w-3.5 mr-1.5" />编辑</>
            )}
          </Button>

          {/* 导出 — 捕获纸张 DOM 生成 PDF/PNG */}
          <DropdownMenu>
            <DropdownMenuTrigger className="h-9 rounded-full border border-border/50 text-muted-foreground hover:text-foreground inline-flex items-center px-3 text-sm transition-colors hover:bg-accent cursor-pointer">
              <Download className="h-3.5 w-3.5 mr-1.5" />导出
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleExportPDF}>
                <FileDown className="h-3.5 w-3.5 mr-2" />导出 PDF
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportPNG}>
                <Image className="h-3.5 w-3.5 mr-2" />导出 PNG
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {viewMode === "edit" && (
            <Button size="sm" disabled={isSaving} onClick={handleSaveClick}
              className={cn("h-9 rounded-full shadow-none transition-all duration-300",
                isSaving ? "bg-sage/80 text-white" : "bg-primary/90 hover:bg-primary text-primary-foreground")}>
              {isSaving ? (<><Check className="h-3.5 w-3.5 mr-1.5" />已保存</>)
                       : (<><Save className="h-3.5 w-3.5 mr-1.5" />保存</>)}
            </Button>
          )}
        </div>
      </div>

      <NoteEditor ref={editorRef} template={selectedTemplate} onSave={() => {}} />
    </div>
  );
}
