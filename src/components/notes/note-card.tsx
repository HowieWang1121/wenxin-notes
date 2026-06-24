"use client";

import Link from "next/link";
import type { NoteEntry } from "@/lib/types";
import { formatRelativeTime, PAPER_STYLE_LABELS, truncate } from "@/lib/utils";
import {
  BookOpen,
  Clock,
  Grid3X3,
  Minus,
  FileText,
  MoreHorizontal,
  Star,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

interface NoteCardProps {
  note: NoteEntry;
  onDelete?: (id: string) => void;
  onToggleFavorite?: (id: string) => void;
}

const PAPER_ICONS: Record<string, typeof Minus> = {
  ruled: Minus,
  grid: Grid3X3,
  blank: FileText,
};

export function NoteCard({ note, onDelete, onToggleFavorite }: NoteCardProps) {
  const PaperIcon = PAPER_ICONS[note.paperStyle] || FileText;

  return (
    <div
      className={cn(
        "group relative flex flex-col",
        "paper-texture card-organic",
        "border border-border/40",
        "p-5 md:p-6",
        "transition-all duration-500 ease-out",
        "hover:shadow-lg hover:shadow-soft-black/[0.03] dark:hover:shadow-soft-black/[0.08]",
        "hover:-translate-y-1",
        "hover:border-border/60"
      )}
    >
      {/* 装饰：顶部微弱线条 */}
      <div className="absolute top-0 left-4 right-4 h-px bg-gradient-to-r from-transparent via-border/30 to-transparent" />

      {/* 头部 */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex-shrink-0 flex h-8 w-8 items-center justify-center rounded-xl bg-sage/15 dark:bg-sage/10">
            <BookOpen className="h-3.5 w-3.5 text-primary/70" strokeWidth={1.5} />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-medium text-foreground truncate leading-tight">
              {note.title || "未命名笔记"}
            </h3>
            {note.courseName && (
              <p className="text-xs text-muted-foreground truncate mt-0.5">
                {note.courseName}
              </p>
            )}
          </div>
        </div>

        {/* 更多操作 */}
        <DropdownMenu>
          <DropdownMenuTrigger className="h-7 w-7 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 inline-flex items-center justify-center hover:bg-accent cursor-pointer">
            <MoreHorizontal className="h-3.5 w-3.5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-36">
            <DropdownMenuItem onClick={() => onToggleFavorite?.(note.id)}>
              <Star className="h-3.5 w-3.5 mr-2" />
              {note.isFavorite ? "取消收藏" : "收藏"}
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-destructive"
              onClick={() => onDelete?.(note.id)}
            >
              删除
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* 内容预览 */}
      {note.content && (
        <p className="text-xs text-muted-foreground/70 leading-relaxed mb-3 line-clamp-2">
          {truncate(note.content, 120)}
        </p>
      )}

      {/* 元信息 */}
      <div className="mt-auto flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge
            variant="secondary"
            className="h-5 px-1.5 text-[0.6rem] font-normal rounded-md bg-accent/50 text-muted-foreground border-0"
          >
            <PaperIcon className="h-2.5 w-2.5 mr-1" />
            {PAPER_STYLE_LABELS[note.paperStyle] || "横线"}
          </Badge>

          {note.pageSize && (
            <Badge
              variant="secondary"
              className="h-5 px-1.5 text-[0.6rem] font-normal rounded-md bg-accent/50 text-muted-foreground border-0"
            >
              {note.pageSize}
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-1 text-[0.6rem] text-muted-foreground/50">
          <Clock className="h-2.5 w-2.5" />
          <span>{formatRelativeTime(note.updatedAt)}</span>
        </div>
      </div>

      {/* 链接覆盖 */}
      <Link href={`/notes/${note.id}`} className="absolute inset-0 z-10">
        <span className="sr-only">打开笔记: {note.title}</span>
      </Link>
    </div>
  );
}
