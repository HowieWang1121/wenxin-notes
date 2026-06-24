// ====== 服务端权限工具 ======
import { auth } from "@/lib/auth";

/** 获取当前登录用户，未登录抛 401 */
export async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("UNAUTHORIZED");
  }
  return session.user as { id: string; email: string; name?: string };
}

/** 获取当前用户 ID，未登录抛 401 */
export async function requireUserId(): Promise<string> {
  const user = await requireUser();
  return user.id;
}
