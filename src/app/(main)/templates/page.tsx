"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import type { NoteTemplate, TemplateCategory } from "@/lib/types";
import { getBuiltInTemplates } from "@/lib/templates";
import { getFavoriteTemplateIds, toggleFavoriteTemplate } from "@/lib/storage";
import { TemplateCard } from "@/components/templates/template-card";
import { TEMPLATE_CATEGORY_LABELS } from "@/lib/utils";
import {
  LayoutTemplate,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  { key: "all", label: "全部" },
  { key: "ancient-lit", label: "古代文学" },
  { key: "modern-lit", label: "现代文学" },
  { key: "literary-theory", label: "文学理论" },
  { key: "linguistics", label: "语言学" },
  { key: "reading-notes", label: "阅读摘录" },
  { key: "annotation", label: "批注整理" },
];

export default function TemplatesPage() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [favTemplateIds, setFavTemplateIds] = useState<string[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    getFavoriteTemplateIds().then(setFavTemplateIds);
    setMounted(true);
  }, []);

  const templates = getBuiltInTemplates();
  const filtered =
    activeCategory === "all"
      ? templates
      : templates.filter((t) => t.category === activeCategory);

  const handleToggleFavorite = (id: string) => {
    toggleFavoriteTemplate(id).then(setFavTemplateIds);
  };

  if (!mounted) {
    return (
      <div className="container-page py-12 animate-pulse space-y-8">
        <div className="h-8 w-36 bg-accent rounded-full" />
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-7 w-20 bg-accent/40 rounded-full" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-44 bg-accent/30 rounded-3xl" />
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
          <LayoutTemplate className="h-4 w-4 text-muted-foreground/50" strokeWidth={1.5} />
          <h1 className="text-2xl font-normal text-foreground">模板中心</h1>
        </div>
        <p className="text-sm text-muted-foreground/50">
          选择适合的模板开始记录
        </p>
      </div>

      {/* 分类筛选 */}
      <div className="flex flex-wrap gap-2 mb-8">
        {CATEGORIES.map((cat) => (
          <Button
            key={cat.key}
            variant={activeCategory === cat.key ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveCategory(cat.key)}
            className={cn(
              "h-8 rounded-full text-xs font-normal transition-all duration-300",
              activeCategory === cat.key
                ? "bg-primary/90 text-primary-foreground border-primary/90"
                : "border-border/50 text-muted-foreground hover:bg-accent hover:text-foreground"
            )}
          >
            {cat.label}
          </Button>
        ))}
      </div>

      {/* 模板列表 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((tpl) => (
          <TemplateCard
            key={tpl.id}
            template={tpl}
            isFavorite={favTemplateIds.includes(tpl.id)}
            onToggleFavorite={handleToggleFavorite}
          />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-20">
          <Sparkles className="h-10 w-10 text-muted-foreground/15 mx-auto mb-3" strokeWidth={1} />
          <p className="text-sm text-muted-foreground/40">该分类暂无模板</p>
        </div>
      )}
    </div>
  );
}
