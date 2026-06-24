"use client";

import { useState, useEffect } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BookOpen } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [callbackUrl, setCallbackUrl] = useState("/notes");

  // 从 URL 读取 callbackUrl，避免 useSearchParams 导致的 Suspense 挂起
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cb = params.get("callbackUrl");
    if (cb) setCallbackUrl(cb);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await signIn("credentials", { email, password, redirect: false });
    setLoading(false);

    if (result?.error) {
      setError("邮箱或密码错误");
    } else {
      router.push(callbackUrl);
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-cream px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <BookOpen className="h-8 w-8 mx-auto mb-3 text-sage" strokeWidth={1.5} />
          <h1 className="text-xl font-normal text-foreground">登录文心笔记</h1>
          <p className="text-xs text-muted-foreground/50 mt-1">汉语言文学笔记平台</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-xs font-medium text-muted-foreground/70 mb-1.5">邮箱</label>
            <Input id="email" type="email" placeholder="your@email.com"
              value={email} onChange={(e) => setEmail(e.target.value)}
              className="h-10 border-border/50 bg-white/60 rounded-xl" required />
          </div>
          <div>
            <label htmlFor="password" className="block text-xs font-medium text-muted-foreground/70 mb-1.5">密码</label>
            <Input id="password" type="password" placeholder="••••••"
              value={password} onChange={(e) => setPassword(e.target.value)}
              className="h-10 border-border/50 bg-white/60 rounded-xl" required />
          </div>

          {error && (
            <p className="text-xs text-red-500 bg-red-50 dark:bg-red-900/20 rounded-lg px-3 py-2">{error}</p>
          )}

          <Button type="submit" disabled={loading}
            className="w-full h-10 rounded-xl bg-primary/90 hover:bg-primary text-primary-foreground transition-all">
            {loading ? "登录中…" : "登录"}
          </Button>
        </form>

        <p className="text-center text-xs text-muted-foreground/50 mt-6">
          还没有账号？{" "}
          <Link href="/register" className="text-sage hover:underline">注册</Link>
        </p>
      </div>
    </div>
  );
}
