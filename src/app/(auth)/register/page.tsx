"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BookOpen } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name }),
      });
      const data = await res.json();

      if (!res.ok) {
        if (res.status === 429) {
          setError("操作太频繁，请稍后再试");
        } else if (data.details?.length) {
          setError(data.details.join("；"));
        } else {
          setError(data.error || "注册失败");
        }
      } else {
        router.push("/login?registered=true");
      }
    } catch {
      setError("网络错误，请稍后重试");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-cream px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <BookOpen className="h-8 w-8 mx-auto mb-3 text-sage" strokeWidth={1.5} />
          <h1 className="text-xl font-normal text-foreground">注册文心笔记</h1>
          <p className="text-xs text-muted-foreground/50 mt-1">创建你的文学笔记空间</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-xs font-medium text-muted-foreground/70 mb-1.5">昵称（选填）</label>
            <Input id="name" placeholder="你的名字"
              value={name} onChange={(e) => setName(e.target.value)}
              className="h-10 border-border/50 bg-white/60 rounded-xl" />
          </div>
          <div>
            <label htmlFor="email" className="block text-xs font-medium text-muted-foreground/70 mb-1.5">邮箱</label>
            <Input id="email" type="email" placeholder="your@email.com"
              value={email} onChange={(e) => setEmail(e.target.value)}
              className="h-10 border-border/50 bg-white/60 rounded-xl" required />
          </div>
          <div>
            <label htmlFor="password" className="block text-xs font-medium text-muted-foreground/70 mb-1.5">密码（至少6位）</label>
            <Input id="password" type="password" placeholder="••••••"
              value={password} onChange={(e) => setPassword(e.target.value)}
              className="h-10 border-border/50 bg-white/60 rounded-xl" required minLength={6} />
          </div>

          {error && (
            <p className="text-xs text-red-500 bg-red-50 dark:bg-red-900/20 rounded-lg px-3 py-2">{error}</p>
          )}

          <Button type="submit" disabled={loading}
            className="w-full h-10 rounded-xl bg-primary/90 hover:bg-primary text-primary-foreground transition-all">
            {loading ? "注册中…" : "注册"}
          </Button>
        </form>

        <p className="text-center text-xs text-muted-foreground/50 mt-6">
          已有账号？{" "}
          <Link href="/login" className="text-sage hover:underline">登录</Link>
        </p>
      </div>
    </div>
  );
}
