"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { ThemeToggle } from "./theme-toggle";
import { Menu, PenLine, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface HeaderProps {
  onMenuToggle?: () => void;
}

export function Header({ onMenuToggle }: HeaderProps) {
  const { data: session } = useSession();

  return (
    <header className={cn(
      "sticky top-0 z-40 w-full",
      "bg-cream/80 backdrop-blur-xl",
      "border-b border-border/40"
    )}>
      <div className="container-page flex h-16 items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="md:hidden h-9 w-9 rounded-full"
            onClick={onMenuToggle} aria-label="打开菜单">
            <Menu className="h-5 w-5" />
          </Button>
          <Link href="/" className="flex items-center gap-2.5 group no-underline">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-2xl bg-sage/20">
              <PenLine className="h-4.5 w-4.5 text-primary" strokeWidth={1.5} />
            </div>
            <span className="hidden sm:inline text-sm font-medium tracking-wide">文心笔记</span>
          </Link>
        </div>

        <nav className="hidden md:flex items-center gap-1">
          <Link href="/notes" className="px-3.5 py-1.5 text-sm text-muted-foreground hover:text-foreground rounded-full">我的笔记</Link>
          <Link href="/templates" className="px-3.5 py-1.5 text-sm text-muted-foreground hover:text-foreground rounded-full">模板中心</Link>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {session?.user ? (
            <>
              <Link href="/notes/new">
                <Button size="sm" className="hidden sm:inline-flex rounded-full bg-primary/90 hover:bg-primary text-primary-foreground">
                  <PenLine className="h-3.5 w-3.5 mr-1.5" />新建笔记
                </Button>
              </Link>
              <Button variant="ghost" size="sm" onClick={() => signOut({ callbackUrl: "/" })}
                className="text-xs rounded-full text-muted-foreground">
                <LogOut className="h-3 w-3 mr-1" />退出
              </Button>
            </>
          ) : (
            <Link href="/login">
              <Button size="sm" className="rounded-full bg-primary/90 hover:bg-primary text-primary-foreground">登录</Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
