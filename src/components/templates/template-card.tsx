"use client";

import Link from "next/link";
import type { NoteTemplate } from "@/lib/types";
import { TEMPLATE_CATEGORY_LABELS } from "@/lib/utils";
import {
  ScrollText,
  BookOpen,
  Lightbulb,
  Languages,
  Bookmark,
  PenLine,
  Heart,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface TemplateCardProps {
  template: NoteTemplate;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
}

const TEMPLATE_ICONS: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  ScrollText,
  BookOpen,
  Lightbulb,
  Languages,
  Bookmark,
  PenLine,
};

export function TemplateCard({
  template,
  isFavorite,
  onToggleFavorite,
}: TemplateCardProps) {
  const Icon = TEMPLATE_ICONS[template.icon] || BookOpen;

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
      {/* 装饰 */}
      <div className="absolute top-0 left-4 right-4 h-px bg-gradient-to-r from-transparent via-border/30 to-transparent" />

      {/* 图标 + 标题 */}
      <div className="flex items-start gap-3 mb-3">
        <div className="flex-shrink-0 flex h-10 w-10 items-center justify-center rounded-2xl bg-sage/15 dark:bg-sage/10">
          {Icon && <Icon className="h-5 w-5 text-primary/70" strokeWidth={1.5} />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-foreground leading-tight">
              {template.name}
            </h3>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300"
              onClick={(e) => {
                e.preventDefault();
                onToggleFavorite(template.id);
              }}
            >
              <Heart
                className={cn(
                  "h-3.5 w-3.5 transition-all duration-300",
                  isFavorite
                    ? "fill-terracotta text-terracotta"
                    : "text-muted-foreground/50"
                )}
                strokeWidth={1.5}
              />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground/60 mt-0.5 line-clamp-2 leading-relaxed">
            {template.description}
          </p>
        </div>
      </div>

      {/* 标签 */}
      <div className="mt-auto flex items-center gap-2 flex-wrap">
        <Badge
          variant="secondary"
          className="h-5 px-1.5 text-[0.6rem] font-normal rounded-md bg-accent/50 text-muted-foreground border-0"
        >
          {TEMPLATE_CATEGORY_LABELS[template.category] || template.category}
        </Badge>

        <Badge
          variant="secondary"
          className="h-5 px-1.5 text-[0.6rem] font-normal rounded-md bg-accent/50 text-muted-foreground border-0"
        >
          {template.defaultPageSize}
        </Badge>

        {template.sections.filter((s) => s.enabled).length > 0 && (
          <Badge
            variant="secondary"
            className="h-5 px-1.5 text-[0.6rem] font-normal rounded-md bg-accent/50 text-muted-foreground border-0"
          >
            {template.sections.filter((s) => s.enabled).length} 个区域
          </Badge>
        )}
      </div>

      {/* 链接覆盖 */}
      <Link
        href={`/templates/${template.id}`}
        className="absolute inset-0 z-10"
      >
        <span className="sr-only">查看模板: {template.name}</span>
      </Link>
    </div>
  );
}
