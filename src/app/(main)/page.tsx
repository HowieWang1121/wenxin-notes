"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import type { NoteEntry } from "@/lib/types";
import { loadNotes, saveNotes, getRecentNotes, toggleFavoriteTemplate, getFavoriteTemplateIds } from "@/lib/storage";
import { getBuiltInTemplates } from "@/lib/templates";
import { NoteCard } from "@/components/notes/note-card";
import { TemplateCard } from "@/components/templates/template-card";
import {
  BookOpen,
  PenLine,
  LayoutTemplate,
  Clock,
  Heart,
  Sparkles,
  ArrowRight,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export default function HomePage() {
  const [notes, setNotes] = useState<NoteEntry[]>([]);
  const [recentNotes, setRecentNotes] = useState<NoteEntry[]>([]);
  const [favTemplateIds, setFavTemplateIds] = useState<string[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    loadNotes().then(setNotes);
    getRecentNotes().then(setRecentNotes);
    getFavoriteTemplateIds().then(setFavTemplateIds);
    setMounted(true);
  }, []);

  const builtInTemplates = getBuiltInTemplates();
  const favoriteTemplates = builtInTemplates.filter((t) =>
    favTemplateIds.includes(t.id)
  );

  const handleDeleteNote = (id: string) => {
    const updated = notes.filter((n) => n.id !== id);
    setNotes(updated);
    saveNotes(updated);
    getRecentNotes().then(setRecentNotes);
  };

  const handleToggleFavoriteNote = (id: string) => {
    const updated = notes.map((n) =>
      n.id === id ? { ...n, isFavorite: !n.isFavorite } : n
    );
    setNotes(updated);
    saveNotes(updated);
  };

  const handleToggleFavTemplate = (id: string) => {
    toggleFavoriteTemplate(id).then(setFavTemplateIds);
  };

  if (!mounted) {
    return (
      <div className="container-page py-12">
        <div className="animate-pulse space-y-8">
          <div className="h-8 w-48 bg-accent rounded-full" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-40 bg-accent/30 rounded-3xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-8 md:py-12">
      {/* Hero 区域 */}
      <section className="mb-10 md:mb-16">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sage/10 dark:bg-sage/10 text-xs text-muted-foreground mb-5">
            <Sparkles className="h-3 w-3 text-sage" />
            <span>温故而知新，可以为师矣</span>
          </div>

          <h1 className="text-3xl md:text-4xl lg:text-5xl font-normal tracking-tight text-foreground mb-4 leading-tight">
            文心
            <span className="text-muted-foreground/40 mx-2">·</span>
            <span className="text-sage/60">笔记</span>
          </h1>
          <p className="text-base md:text-lg text-muted-foreground/60 leading-relaxed max-w-lg">
            专为汉语言文学设计的笔记整理工具。
            <br className="hidden sm:block" />
            以安静、温暖的方式，记录你的文学思考。
          </p>

          <div className="flex flex-wrap gap-3 mt-6">
            <Link href="/notes/new">
              <Button className="rounded-full bg-primary/90 hover:bg-primary text-primary-foreground shadow-none transition-all duration-300 h-10 px-5">
                <PenLine className="h-4 w-4 mr-2" />
                新建笔记
              </Button>
            </Link>
            <Link href="/templates">
              <Button
                variant="outline"
                className="rounded-full border-border/50 text-muted-foreground hover:bg-accent hover:text-foreground transition-all duration-300 h-10 px-5"
              >
                <LayoutTemplate className="h-4 w-4 mr-2" />
                浏览模板
              </Button>
            </Link>
          </div>
        </div>

        {/* 手绘线装饰 */}
        <div className="mt-8 max-w-lg">
          <svg viewBox="0 0 400 12" className="w-full h-3 text-sage/30 dark:text-sage/20" fill="none">
            <path d="M0 6 Q 50 1, 100 6 T 200 6 T 300 6 T 400 6" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
          </svg>
        </div>
      </section>

      {/* 最近编辑 */}
      {recentNotes.length > 0 && (
        <section className="mb-12">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 text-muted-foreground/50" strokeWidth={1.5} />
              <h2 className="text-lg font-normal text-foreground">最近编辑</h2>
            </div>
            <Link href="/notes" className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
              查看全部 <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentNotes.slice(0, 3).map((note) => (
              <NoteCard key={note.id} note={note} onDelete={handleDeleteNote} onToggleFavorite={handleToggleFavoriteNote} />
            ))}
          </div>
        </section>
      )}

      {/* 我的笔记 */}
      <section className="mb-12">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-4 w-4 text-muted-foreground/50" strokeWidth={1.5} />
            <h2 className="text-lg font-normal text-foreground">我的笔记</h2>
            <span className="text-xs text-muted-foreground/40 ml-1">{notes.length} 篇</span>
          </div>
          <Link href="/notes" className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
            查看全部 <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {notes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {notes.slice(0, 6).map((note) => (
              <NoteCard key={note.id} note={note} onDelete={handleDeleteNote} onToggleFavorite={handleToggleFavoriteNote} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 paper-texture card-organic border border-border/30">
            <FileText className="h-10 w-10 text-muted-foreground/20 mx-auto mb-3" strokeWidth={1} />
            <p className="text-sm text-muted-foreground/40 mb-3">还没有笔记</p>
            <Link href="/notes/new">
              <Button variant="outline" size="sm" className="rounded-full border-border/40 text-muted-foreground hover:text-foreground transition-all">
                <PenLine className="h-3.5 w-3.5 mr-1.5" />创建第一篇笔记
              </Button>
            </Link>
          </div>
        )}
      </section>

      <Separator className="bg-border/30" />

      {/* 模板中心 */}
      <section className="mt-12 mb-12">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <LayoutTemplate className="h-4 w-4 text-muted-foreground/50" strokeWidth={1.5} />
            <h2 className="text-lg font-normal text-foreground">模板中心</h2>
          </div>
          <Link href="/templates" className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
            浏览全部 <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {builtInTemplates.slice(0, 3).map((tpl) => (
            <TemplateCard key={tpl.id} template={tpl} isFavorite={favTemplateIds.includes(tpl.id)} onToggleFavorite={handleToggleFavTemplate} />
          ))}
        </div>
      </section>

      {/* 收藏模板 */}
      {favoriteTemplates.length > 0 && (
        <section className="mb-8">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <Heart className="h-4 w-4 text-terracotta/60" strokeWidth={1.5} />
              <h2 className="text-lg font-normal text-foreground">收藏模板</h2>
            </div>
            <Link href="/favorites" className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
              查看全部 <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {favoriteTemplates.slice(0, 3).map((tpl) => (
              <TemplateCard key={tpl.id} template={tpl} isFavorite={true} onToggleFavorite={handleToggleFavTemplate} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
