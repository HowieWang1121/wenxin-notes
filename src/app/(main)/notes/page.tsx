"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import type { NoteEntry } from "@/lib/types";
import { loadNotes, saveNotes } from "@/lib/storage";
import { NoteCard } from "@/components/notes/note-card";
import {
  BookOpen,
  PenLine,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export default function NotesPage() {
  const [notes, setNotes] = useState<NoteEntry[]>([]);
  const [search, setSearch] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    loadNotes().then(setNotes);
    setMounted(true);
  }, []);

  // 监听存储变化
  useEffect(() => {
    if (!mounted) return;
    const handleFocus = () => loadNotes().then(setNotes);
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [mounted]);

  const filtered = search.trim()
    ? notes.filter(
        (n) =>
          n.title.includes(search) ||
          n.courseName.includes(search) ||
          n.workTitle.includes(search) ||
          n.content.includes(search) ||
          n.author.includes(search)
      )
    : notes;

  const handleDelete = (id: string) => {
    const updated = notes.filter((n) => n.id !== id);
    setNotes(updated);
    saveNotes(updated);
  };

  const handleToggleFavorite = (id: string) => {
    const updated = notes.map((n) =>
      n.id === id ? { ...n, isFavorite: !n.isFavorite } : n
    );
    setNotes(updated);
    saveNotes(updated);
  };

  if (!mounted) {
    return (
      <div className="container-page py-12 space-y-8 animate-pulse">
        <div className="h-8 w-36 bg-accent rounded-full" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-40 bg-accent/30 rounded-3xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-8 md:py-12">
      {/* 标题栏 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <BookOpen className="h-4 w-4 text-muted-foreground/50" strokeWidth={1.5} />
            <h1 className="text-2xl font-normal text-foreground">我的笔记</h1>
          </div>
          <p className="text-sm text-muted-foreground/50">
            {notes.length} 篇笔记
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/40" />
            <Input
              placeholder="搜索笔记…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9 w-48 text-sm border-border/50 bg-cream/30 focus:border-sage/50 rounded-full"
            />
          </div>
          <Link href="/notes/new">
            <Button
              size="sm"
              className="rounded-full bg-primary/90 hover:bg-primary text-primary-foreground shadow-none transition-all duration-300 h-9"
            >
              <PenLine className="h-3.5 w-3.5 mr-1.5" />
              新建
            </Button>
          </Link>
        </div>
      </div>

      {/* 笔记列表 */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              onDelete={handleDelete}
              onToggleFavorite={handleToggleFavorite}
            />
          ))}
        </div>
      ) : search ? (
        <div className="text-center py-20">
          <Search className="h-10 w-10 text-muted-foreground/15 mx-auto mb-3" strokeWidth={1} />
          <p className="text-sm text-muted-foreground/40">未找到匹配的笔记</p>
        </div>
      ) : (
        <div className="text-center py-20 paper-texture card-organic border border-border/30">
          <PenLine className="h-10 w-10 text-muted-foreground/15 mx-auto mb-3" strokeWidth={1} />
          <p className="text-sm text-muted-foreground/40 mb-3">还没有笔记，开始记录你的文学思考吧</p>
          <Link href="/notes/new">
            <Button
              variant="outline"
              size="sm"
              className="rounded-full border-border/40 text-muted-foreground hover:text-foreground"
            >
              <PenLine className="h-3.5 w-3.5 mr-1.5" />
              创建笔记
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}
