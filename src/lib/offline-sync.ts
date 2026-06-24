// ====== 离线操作队列 + 自动同步 ======

type OfflineOp = {
  id: string;
  type: "create" | "update" | "delete";
  endpoint: string;
  body?: any;
  timestamp: number;
};

const QUEUE_KEY = "wenxin-offline-queue";

function getQueue(): OfflineOp[] {
  try {
    return JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveQueue(queue: OfflineOp[]): void {
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
}

/** 离线时将操作加入队列 */
export function enqueueOp(type: OfflineOp["type"], endpoint: string, body?: any): void {
  const queue = getQueue();
  queue.push({
    id: crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    type,
    endpoint,
    body,
    timestamp: Date.now(),
  });
  saveQueue(queue);
}

/** 网络恢复时重放队列 */
export async function flushQueue(): Promise<{ success: number; failed: number }> {
  const queue = getQueue();
  if (queue.length === 0) return { success: 0, failed: 0 };

  let success = 0;
  let failed = 0;

  // 按时间排序
  queue.sort((a, b) => a.timestamp - b.timestamp);

  for (const op of queue) {
    try {
      const res = await fetch(op.endpoint, {
        method: op.type === "delete" ? "DELETE" : op.type === "create" ? "POST" : "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: op.body ? JSON.stringify(op.body) : undefined,
      });
      if (res.ok) {
        success++;
      } else {
        failed++;
      }
    } catch {
      failed++;
    }
  }

  // 全部成功则清空队列
  if (failed === 0) {
    saveQueue([]);
  } else {
    // 保留失败的
    saveQueue(queue.slice(-failed));
  }

  return { success, failed };
}

/** 获取队列长度 */
export function getQueueLength(): number {
  return getQueue().length;
}
