"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import type { NoteEntry } from "@/lib/types";
import { getNote, saveNote, deleteNote } from "@/lib/storage";
import { getTemplateById } from "@/lib/templates";
import { exportToPdf, exportToPng } from "@/lib/export";
import { NoteEditor, type NoteEditorHandle } from "@/components/notes/note-editor";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft, Save, Trash2, Download, FileDown, Image, Check, Pencil, Eye,
} from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

export default function NoteDetailPage() {
  const params = useParams();
  const router = useRouter();
  const editorRef = useRef<NoteEditorHandle>(null);
  const [note, setNote] = useState<NoteEntry | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [viewMode, setViewMode] = useState<"edit" | "preview">("edit");

  useEffect(() => {
    const id = params.id as string;
    getNote(id)
      .then((found) => { if (found) setNote(found); })
      .catch(() => {}) // 网络错误不影响挂载
      .finally(() => setMounted(true));
  }, [params.id]);

  const template = note?.templateId ? getTemplateById(note.templateId) : undefined;

  const handleSaveClick = useCallback(() => {
    const currentNote = editorRef.current?.getNote();
    if (!currentNote || !note) return;
    setIsSaving(true);
    const merged = { ...currentNote, id: note.id, createdAt: note.createdAt };
    saveNote(merged);
    setNote(merged);
    setTimeout(() => setIsSaving(false), 1200);
  }, [note]);

  const handleDelete = () => { if (note) { deleteNote(note.id); router.push("/notes"); } };

  const handleExportPDF = useCallback(async () => {
    const paperEl = editorRef.current?.getPaperElement();
    if (!paperEl || !note) return;
    await exportToPdf(paperEl, note.title || "笔记", note.pageSize, note.orientation);
  }, [note]);

  const handleExportPNG = useCallback(async () => {
    const paperEl = editorRef.current?.getPaperElement();
    if (!paperEl || !note) return;
    await exportToPng(paperEl, note.title || "笔记");
  }, [note]);

  const handleToggleMode = () => {
    editorRef.current?.toggleViewMode();
    setViewMode((p) => (p === "edit" ? "preview" : "edit"));
  };

  if (!mounted) {
    return (
      <div className="container-page py-12 animate-pulse space-y-8">
        <div className="h-8 w-48 bg-accent rounded-full" />
        <div className="h-96 bg-accent/20 rounded-3xl" />
      </div>
    );
  }

  if (!note) {
    return (
      <div className="container-page py-20 text-center">
        <h2 className="text-lg text-muted-foreground mb-3">笔记未找到</h2>
        <p className="text-sm text-muted-foreground/50 mb-6">该笔记可能已被删除</p>
        <Button variant="outline" onClick={() => router.push("/notes")} className="rounded-full">
          <ArrowLeft className="h-4 w-4 mr-2" />返回笔记列表
        </Button>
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
            <h1 className="text-xl font-normal text-foreground">{note.title || "未命名笔记"}</h1>
            <p className="text-xs text-muted-foreground/50">
              {viewMode === "edit" ? "编辑模式" : "预览模式"}
              {note.updatedAt ? ` · ${new Date(note.updatedAt).toLocaleDateString("zh-CN")}` : ""}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleToggleMode}
            className="h-9 rounded-full border-border/50 text-muted-foreground hover:text-foreground transition-all">
            {viewMode === "edit" ? (
              <><Eye className="h-3.5 w-3.5 mr-1.5" />预览</>
            ) : (
              <><Pencil className="h-3.5 w-3.5 mr-1.5" />编辑</>
            )}
          </Button>

          {/* 导出 */}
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
            <Button variant="outline" size="sm" onClick={() => setShowDeleteDialog(true)}
              className="h-9 rounded-full border-border/50 text-muted-foreground hover:text-destructive hover:border-destructive/30"
              aria-label="删除笔记">
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}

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

      <NoteEditor ref={editorRef} initialNote={note} template={template} onSave={() => {}} />

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="rounded-2xl border-border/50">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">确认删除</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              删除后笔记将无法恢复，确定要删除「{note.title || "未命名笔记"}」吗？
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full border-border/50">取消</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}
              className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90">
              删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
