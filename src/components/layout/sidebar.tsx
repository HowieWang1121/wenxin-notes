"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  LayoutTemplate,
  Heart,
  FileText,
  StickyNote,
  Settings,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";

interface SidebarProps {
  open?: boolean;
  onClose?: () => void;
}

const NAV_ITEMS = [
  {
    href: "/",
    label: "首页概览",
    icon: Sparkles,
    exact: true,
  },
  {
    href: "/notes",
    label: "我的笔记",
    icon: BookOpen,
  },
  {
    href: "/templates",
    label: "模板中心",
    icon: LayoutTemplate,
  },
  {
    href: "/favorites",
    label: "收藏模板",
    icon: Heart,
  },
];

export function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string, exact = false) => {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Logo区域 */}
      <div className="flex items-center gap-3 px-5 pt-6 pb-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-2xl bg-sage/20">
          <FileText className="h-4 w-4 text-primary" strokeWidth={1.5} />
        </div>
        <div>
          <h2 className="text-sm font-medium tracking-wide">文心笔记</h2>
          <p className="text-[0.6rem] tracking-[0.12em] uppercase text-muted-foreground">
            Literary Notes
          </p>
        </div>
      </div>

      <Separator className="mx-4 w-auto bg-border/50" />

      {/* 导航 */}
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="flex flex-col gap-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href, item.exact);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-300 group",
                  active
                    ? "bg-accent text-foreground font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                )}
              >
                <Icon
                  className={cn(
                    "h-4.5 w-4.5 transition-transform duration-300",
                    active
                      ? "text-primary"
                      : "text-muted-foreground/60 group-hover:text-muted-foreground",
                    "group-hover:scale-105"
                  )}
                  strokeWidth={active ? 1.75 : 1.5}
                />
                <span>{item.label}</span>

                {active && (
                  <div className="ml-auto h-1.5 w-1.5 rounded-full bg-sage" />
                )}
              </Link>
            );
          })}
        </nav>

        <Separator className="my-4 mx-1 w-auto bg-border/30" />

        {/* 快捷入口 */}
        <div className="px-3">
          <p className="text-[0.65rem] tracking-[0.1em] uppercase text-muted-foreground/60 mb-2 px-1">
            快捷工具
          </p>
          <Link
            href="/notes/new"
            onClick={onClose}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-all duration-300 group"
          >
            <StickyNote className="h-4.5 w-4.5 text-muted-foreground/60 group-hover:text-muted-foreground transition-colors" strokeWidth={1.5} />
            <span>快速笔记</span>
          </Link>
        </div>
      </ScrollArea>

      {/* 底部 */}
      <div className="px-5 py-4 border-t border-border/30">
        <p className="text-[0.6rem] text-muted-foreground/50 leading-relaxed">
          温故而知新
          <br />
          <span className="tracking-[0.08em]">可以为师矣</span>
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* 桌面端固定侧边栏 */}
      <aside className="hidden md:flex md:w-60 lg:w-64 flex-shrink-0 border-r border-border/40 bg-cream/50 dark:bg-cream/50 backdrop-blur-sm h-[calc(100vh-4rem)] sticky top-16">
        {sidebarContent}
      </aside>

      {/* 移动端覆盖层 */}
      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* 遮罩 */}
          <div
            className="fixed inset-0 bg-soft-black/20 dark:bg-soft-black/40 backdrop-blur-sm"
            onClick={onClose}
          />
          {/* 侧滑面板 */}
          <div className="fixed inset-y-0 left-0 w-72 bg-cream dark:bg-cream shadow-2xl animate-in slide-in-from-left duration-300">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
