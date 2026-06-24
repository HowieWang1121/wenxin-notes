"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import type { NoteEntry } from "@/lib/types";
import { loadNotes, saveNotes, getFavoriteTemplateIds, toggleFavoriteTemplate } from "@/lib/storage";
import { getBuiltInTemplates } from "@/lib/templates";
import { NoteCard } from "@/components/notes/note-card";
import { TemplateCard } from "@/components/templates/template-card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Heart,
  BookOpen,
  LayoutTemplate,
  PenLine,
} from "lucide-react";

export default function FavoritesPage() {
  const [notes, setNotes] = useState<NoteEntry[]>([]);
  const [favTemplateIds, setFavTemplateIds] = useState<string[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    loadNotes().then(setNotes);
    getFavoriteTemplateIds().then(setFavTemplateIds);
    setMounted(true);
  }, []);

  const favoriteNotes = notes.filter((n) => n.isFavorite);
  const allTemplates = getBuiltInTemplates();
  const favoriteTemplates = allTemplates.filter((t) =>
    favTemplateIds.includes(t.id)
  );

  const handleDeleteNote = (id: string) => {
    const updated = notes.filter((n) => n.id !== id);
    setNotes(updated);
    saveNotes(updated);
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
      <div className="container-page py-12 animate-pulse space-y-8">
        <div className="h-8 w-36 bg-accent rounded-full" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-40 bg-accent/30 rounded-3xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-8 md:py-12">
      {/* 标题 */}
      <div className="mb-8">
        <div className="flex items-center gap-2.5 mb-2">
          <Heart className="h-4 w-4 text-terracotta/60" strokeWidth={1.5} />
          <h1 className="text-2xl font-normal text-foreground">我的收藏</h1>
        </div>
        <p className="text-sm text-muted-foreground/50">
          {favoriteNotes.length + favoriteTemplates.length} 个收藏项
        </p>
      </div>

      {/* 收藏的笔记 */}
      <section className="mb-12">
        <div className="flex items-center gap-2.5 mb-5">
          <BookOpen className="h-4 w-4 text-muted-foreground/50" strokeWidth={1.5} />
          <h2 className="text-lg font-normal text-foreground">收藏的笔记</h2>
          <span className="text-xs text-muted-foreground/40">{favoriteNotes.length} 篇</span>
        </div>

        {favoriteNotes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {favoriteNotes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onDelete={handleDeleteNote}
                onToggleFavorite={handleToggleFavoriteNote}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 paper-texture card-organic border border-border/30">
            <BookOpen className="h-10 w-10 text-muted-foreground/15 mx-auto mb-3" strokeWidth={1} />
            <p className="text-sm text-muted-foreground/40 mb-3">还没有收藏笔记</p>
            <Link href="/notes">
              <Button variant="outline" size="sm" className="rounded-full border-border/40 text-muted-foreground hover:text-foreground">
                浏览笔记
              </Button>
            </Link>
          </div>
        )}
      </section>

      <Separator className="bg-border/30 mb-12" />

      {/* 收藏的模板 */}
      <section>
        <div className="flex items-center gap-2.5 mb-5">
          <LayoutTemplate className="h-4 w-4 text-muted-foreground/50" strokeWidth={1.5} />
          <h2 className="text-lg font-normal text-foreground">收藏的模板</h2>
          <span className="text-xs text-muted-foreground/40">{favoriteTemplates.length} 个</span>
        </div>

        {favoriteTemplates.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {favoriteTemplates.map((tpl) => (
              <TemplateCard
                key={tpl.id}
                template={tpl}
                isFavorite={true}
                onToggleFavorite={handleToggleFavTemplate}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 paper-texture card-organic border border-border/30">
            <LayoutTemplate className="h-10 w-10 text-muted-foreground/15 mx-auto mb-3" strokeWidth={1} />
            <p className="text-sm text-muted-foreground/40 mb-3">还没有收藏模板</p>
            <Link href="/templates">
              <Button variant="outline" size="sm" className="rounded-full border-border/40 text-muted-foreground hover:text-foreground">
                浏览模板中心
              </Button>
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
