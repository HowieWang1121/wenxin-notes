"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * 文心笔记 Input 组件
 *
 * 使用原生 <input> 而非 @base-ui/react/input 的 InputPrimitive，
 * 以确保中文拼音输入法（IME composition）事件的正确行为：
 * - compositionstart / compositionupdate / compositionend 由浏览器原生支持
 * - onChange 在 IME 组合期间不会携带中间态拼音字符
 * - 避免"我的"→"的我"类字符逆序问题
 */
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

export { Input }
