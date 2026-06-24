// ====== IndexedDB 离线存储（替代 localStorage） ======
// 支持离线读写、批量操作、大容量存储

import type { NoteEntry } from "./types";

const DB_NAME = "wenxin-notes";
const DB_VERSION = 1;
const STORE_NAME = "notes";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB not available"));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("updatedAt", "updatedAt", { unique: false });
        store.createIndex("userId", "userId", { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function withStore(
  mode: IDBTransactionMode,
  fn: (store: IDBObjectStore) => IDBRequest | void
): Promise<any> {
  return openDB().then((db) => {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, mode);
      const store = tx.objectStore(STORE_NAME);
      const result = fn(store);
      tx.oncomplete = () => resolve(result ? (result as IDBRequest).result : undefined);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  });
}

export const idb = {
  /** 保存单条笔记 */
  async put(note: NoteEntry): Promise<void> {
    await withStore("readwrite", (store) => store.put(note));
  },

  /** 批量保存 */
  async putAll(notes: NoteEntry[]): Promise<void> {
    await withStore("readwrite", (store) => {
      for (const note of notes) store.put(note);
    });
  },

  /** 获取单条 */
  async get(id: string): Promise<NoteEntry | undefined> {
    return withStore("readonly", (store) => store.get(id));
  },

  /** 获取所有 */
  async getAll(): Promise<NoteEntry[]> {
    return withStore("readonly", (store) => store.getAll());
  },

  /** 删除 */
  async delete(id: string): Promise<void> {
    await withStore("readwrite", (store) => store.delete(id));
  },

  /** 清空 */
  async clear(): Promise<void> {
    await withStore("readwrite", (store) => store.clear());
  },
};
