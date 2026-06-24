// ====== 数据访问层（API + 本地降级） ======
// 生产环境：REST API → PostgreSQL（多租户隔离）
// 降级模式：API 不可用（503）或未登录 → localStorage

import type { NoteEntry } from "./types";
import { enqueueOp } from "./offline-sync";
import { idb } from "./idb-storage";

// 全局降级标志
let isDegraded = false;
export function isServiceDegraded(): boolean {
  return isDegraded;
}

async function apiFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    // 503: 数据库不可用 → 进入降级模式
    if (res.status === 503) {
      isDegraded = true;
      throw new Error("DEGRADED");
    }
    const err = await res.json().catch(() => ({ error: "请求失败" }));
    // 拼接 details 数组（Zod 校验错误）到错误消息
    const msg = err.details?.length
      ? `${err.error}: ${err.details.join("; ")}`
      : err.error || `HTTP ${res.status}`;
    throw new Error(msg);
  }
  isDegraded = false;
  return res.json();
}

export async function loadNotes(): Promise<NoteEntry[]> {
  try {
    return await apiFetch<NoteEntry[]>("/api/notes");
  } catch {
    // 降级到 localStorage
    if (typeof window === "undefined") return [];
    try {
      const data = localStorage.getItem("lit-notes:notes");
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }
}

export async function getNote(id: string): Promise<NoteEntry | undefined> {
  try {
    return await apiFetch<NoteEntry>(`/api/notes/${id}`);
  } catch {
    // 降级
    if (typeof window === "undefined") return undefined;
    try {
      const data = localStorage.getItem("lit-notes:notes");
      const notes: NoteEntry[] = data ? JSON.parse(data) : [];
      return notes.find((n) => n.id === id);
    } catch {
      return undefined;
    }
  }
}

export async function saveNote(note: NoteEntry): Promise<void> {
  // 始终先写入 IndexedDB（离线可用）
  try { await idb.put(note); } catch { /* silent */ }

  try {
    await apiFetch(`/api/notes/${note.id}`, {
      method: "PUT",
      body: JSON.stringify(note),
    });
  } catch (err: any) {
    // 网络离线 → 加入同步队列
    if (err.message === "DEGRADED" || !navigator.onLine) {
      enqueueOp("update", `/api/notes/${note.id}`, note);
      return;
    }
    try {
      await apiFetch("/api/notes", {
        method: "POST",
        body: JSON.stringify(note),
      });
    } catch (err2: any) {
      if (err2.message === "DEGRADED" || !navigator.onLine) {
        enqueueOp("create", "/api/notes", note);
        return;
      }
      // 最终降级到 localStorage
      fallbackSave(note);
    }
  }
}

function fallbackSave(note: NoteEntry): void {
  if (typeof window === "undefined") return;
  try {
    const data = localStorage.getItem("lit-notes:notes");
    const notes: NoteEntry[] = data ? JSON.parse(data) : [];
    const index = notes.findIndex((n) => n.id === note.id);
    if (index >= 0) {
      notes[index] = { ...note, updatedAt: new Date().toISOString() };
    } else {
      notes.unshift(note);
    }
    localStorage.setItem("lit-notes:notes", JSON.stringify(notes));
  } catch { /* silent */ }
}

export async function deleteNote(id: string): Promise<void> {
  // 先从 IndexedDB 移除
  try { await idb.delete(id); } catch { /* silent */ }

  try {
    await apiFetch(`/api/notes/${id}`, { method: "DELETE" });
  } catch (err: any) {
    if (err.message === "DEGRADED" || !navigator.onLine) {
      enqueueOp("delete", `/api/notes/${id}`);
      return;
    }
    if (typeof window === "undefined") return;
    try {
      const data = localStorage.getItem("lit-notes:notes");
      const notes: NoteEntry[] = data ? JSON.parse(data) : [];
      localStorage.setItem("lit-notes:notes", JSON.stringify(notes.filter((n) => n.id !== id)));
    } catch {
      // silent
    }
  }
}

// ====== 模板收藏 API ======

export async function getFavoriteTemplateIds(): Promise<string[]> {
  try {
    return await apiFetch<string[]>("/api/favorites");
  } catch {
    if (typeof window === "undefined") return [];
    try {
      const data = localStorage.getItem("lit-notes:fav-templates");
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }
}

export async function toggleFavoriteTemplate(id: string): Promise<string[]> {
  try {
    await apiFetch<{ favorited: boolean }>("/api/favorites", {
      method: "POST",
      body: JSON.stringify({ templateId: id }),
    });
    return await getFavoriteTemplateIds();
  } catch {
    if (typeof window === "undefined") return [];
    try {
      const data = localStorage.getItem("lit-notes:fav-templates");
      const favs: string[] = data ? JSON.parse(data) : [];
      const updated = favs.includes(id) ? favs.filter((f) => f !== id) : [...favs, id];
      localStorage.setItem("lit-notes:fav-templates", JSON.stringify(updated));
      return updated;
    } catch {
      return [];
    }
  }
}

// ====== 主题（仅本地） ======

export function getStoredTheme(): "light" | "dark" | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("lit-notes:theme") as "light" | "dark" | null;
}

export function setStoredTheme(theme: "light" | "dark"): void {
  localStorage.setItem("lit-notes:theme", theme);
}

// ====== 最近编辑（仅本地） ======

export function getRecentNoteIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem("lit-notes:recent");
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function addRecentNoteId(id: string): void {
  if (typeof window === "undefined") return;
  const ids = getRecentNoteIds().filter((rid) => rid !== id);
  ids.unshift(id);
  localStorage.setItem("lit-notes:recent", JSON.stringify(ids.slice(0, 10)));
}

// ====== 兼容旧版导出名 ======

export async function saveNotes(notes: NoteEntry[]): Promise<void> {
  for (const note of notes) {
    await saveNote(note);
  }
}

export async function getRecentNotes(): Promise<NoteEntry[]> {
  const notes = await loadNotes();
  const recentIds = getRecentNoteIds();
  return recentIds.map((id) => notes.find((n) => n.id === id)).filter(Boolean) as NoteEntry[];
}

export function isTemplateFavorite(id: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    const data = localStorage.getItem("lit-notes:fav-templates");
    const favs: string[] = data ? JSON.parse(data) : [];
    return favs.includes(id);
  } catch {
    return false;
  }
}
