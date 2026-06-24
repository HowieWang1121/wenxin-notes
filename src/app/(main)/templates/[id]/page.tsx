"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import type { NoteTemplate } from "@/lib/types";
import { getTemplateById } from "@/lib/templates";
import { toggleFavoriteTemplate, getFavoriteTemplateIds } from "@/lib/storage";
import { TemplateRenderer } from "@/components/templates/template-renderer";
import { TEMPLATE_CATEGORY_LABELS, PAPER_STYLE_LABELS } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Heart,
  PenLine,
  LayoutTemplate,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ICON_MAP: Record<string, string> = {
  ScrollText: "📜",
  BookOpen: "📖",
  Lightbulb: "💡",
  Languages: "🔤",
  Bookmark: "🔖",
  PenLine: "✒️",
};

export default function TemplateDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [template, setTemplate] = useState<NoteTemplate | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = params.id as string;
    const tpl = getTemplateById(id);
    if (tpl) {
      setTemplate(tpl);
      getFavoriteTemplateIds().then((favs) => setIsFavorite(favs.includes(id)));
    }
    setMounted(true);
  }, [params.id]);

  const handleFavorite = () => {
    if (!template) return;
    toggleFavoriteTemplate(template.id);
    setIsFavorite((prev) => !prev);
  };

  const handleUseTemplate = () => {
    router.push(`/notes/new?template=${template?.id}`);
  };

  if (!mounted) {
    return (
      <div className="container-page py-12 animate-pulse space-y-8">
        <div className="h-8 w-48 bg-accent rounded-full" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="h-96 bg-accent/20 rounded-3xl" />
          <div className="h-96 bg-accent/20 rounded-3xl" />
        </div>
      </div>
    );
  }

  if (!template) {
    return (
      <div className="container-page py-20 text-center">
        <h2 className="text-lg text-muted-foreground mb-3">模板未找到</h2>
        <Button variant="outline" onClick={() => router.push("/templates")} className="rounded-full">
          <ArrowLeft className="h-4 w-4 mr-2" />返回模板中心
        </Button>
      </div>
    );
  }

  const enabledSections = template.sections.filter((s) => s.enabled);

  return (
    <div className="container-page py-8 md:py-12">
      {/* 返回 */}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => router.back()}
        className="h-9 w-9 rounded-full mb-6"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* 左侧：模板信息 */}
        <div>
          <div className="flex items-start gap-4 mb-6">
            <div className="flex-shrink-0 flex h-16 w-16 items-center justify-center rounded-3xl bg-sage/15 dark:bg-sage/10 text-2xl">
              {ICON_MAP[template.icon] || "📖"}
            </div>
            <div className="flex-1">
              <h1 className="text-2xl md:text-3xl font-normal text-foreground mb-2">
                {template.name}
              </h1>
              <p className="text-sm text-muted-foreground/60 leading-relaxed">
                {template.description}
              </p>
            </div>
          </div>

          {/* 标签 */}
          <div className="flex flex-wrap gap-2 mb-8">
            <Badge className="h-6 px-2.5 text-xs font-normal rounded-full bg-sage/15 text-foreground/70 border-0">
              {TEMPLATE_CATEGORY_LABELS[template.category]}
            </Badge>
            <Badge className="h-6 px-2.5 text-xs font-normal rounded-full bg-accent text-muted-foreground border-0">
              {PAPER_STYLE_LABELS[template.defaultPaperStyle]} · {template.defaultPageSize} · {template.defaultOrientation === "portrait" ? "竖版" : "横版"}
            </Badge>
          </div>

          {/* 模板区域 */}
          <div className="mb-8">
            <h3 className="text-sm font-medium text-foreground mb-3">包含区域</h3>
            <div className="space-y-2">
              {template.sections.map((section) => (
                <div
                  key={section.id}
                  className={cn(
                    "flex items-center gap-3 px-4 py-2.5 rounded-xl border transition-all",
                    section.enabled
                      ? "border-border/40 bg-cream/30 dark:bg-cream/30"
                      : "border-border/20 opacity-40"
                  )}
                >
                  <div
                    className={cn(
                      "flex-shrink-0 h-2 w-2 rounded-full",
                      section.enabled ? "bg-sage" : "bg-muted-foreground/30"
                    )}
                  />
                  <div>
                    <span className="text-sm text-foreground/80">{section.label}</span>
                    {!section.enabled && (
                      <span className="text-xs text-muted-foreground/40 ml-2">（未启用）</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="flex flex-wrap gap-3">
            <Button
              onClick={handleUseTemplate}
              className="rounded-full bg-primary/90 hover:bg-primary text-primary-foreground shadow-none transition-all h-10 px-5"
            >
              <PenLine className="h-4 w-4 mr-2" />
              使用此模板
            </Button>
            <Button
              variant="outline"
              onClick={handleFavorite}
              className={cn(
                "rounded-full border-border/50 transition-all h-10 px-5",
                isFavorite
                  ? "text-terracotta border-terracotta/30"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Heart
                className={cn(
                  "h-4 w-4 mr-2 transition-all",
                  isFavorite && "fill-terracotta text-terracotta"
                )}
                strokeWidth={1.5}
              />
              {isFavorite ? "已收藏" : "收藏模板"}
            </Button>
          </div>
        </div>

        {/* 右侧：模板预览 */}
        <div className="flex items-start justify-center lg:pt-4">
          <div className="w-full max-w-md">
            <p className="text-[0.6rem] uppercase tracking-[0.12em] text-muted-foreground/40 mb-3 text-center">
              模板预览
            </p>
            <TemplateRenderer
              note={{
                title: "示例标题",
                courseName: "中国古代文学",
                workTitle: "作品名称",
                author: "作者",
                date: "2025-01-15",
                pageNumber: "P.42",
                content: "此处为正文内容区域。\n你可以在此书写文学分析、文本解读、理论阐述等内容。\n\n支持多行书写，保持行距舒适。",
                annotations: [
                  {
                    id: "a1",
                    text: "此处为批注示例",
                    type: "reflection",
                    position: "right",
                  },
                  {
                    id: "a2",
                    text: "引用自《文学理论教程》",
                    type: "citation",
                    position: "right",
                  },
                ],
                keyPoints: [
                  { id: "k1", text: "意象分析", category: "core", highlighted: true },
                  { id: "k2", text: "表现手法", category: "exam", highlighted: false },
                  { id: "k3", text: "意境", category: "keyword", highlighted: true },
                ],
                mindExtensions: [
                  {
                    id: "m1",
                    title: "人物关系图",
                    content: "",
                    category: "character",
                    hasDiagram: true,
                  },
                  {
                    id: "m2",
                    title: "现实主义",
                    content: "与浪漫主义的对比",
                    category: "school",
                    hasDiagram: false,
                  },
                ],
                paperStyle: template.defaultPaperStyle,
                pageSize: template.defaultPageSize,
                orientation: template.defaultOrientation,
              }}
              template={template}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
