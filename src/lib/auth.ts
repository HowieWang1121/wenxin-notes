// ====== NextAuth v5 配置（含账户锁定 + 审计日志） ======
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { prisma } from "@/lib/db";
import { checkAccountLock, recordFailedAttempt, resetAttempts } from "./account-lock";
import { auditLog } from "./security";

export const { handlers, signIn, signOut, auth } = NextAuth({
  pages: { signIn: "/login" },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  callbacks: {
    jwt({ token, user }) {
      if (user) { token.id = user.id; token.email = user.email; }
      return token;
    },
    session({ session, token }) {
      if (session.user) { session.user.id = token.id as string; }
      return session;
    },
    authorized({ auth }) { return !!auth?.user; },
  },
  events: {
    async signIn({ user }) {
      await auditLog({ userId: user.id, action: "login", resource: "auth" });
    },
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "邮箱", type: "email" },
        password: { label: "密码", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const email = (credentials.email as string).toLowerCase().trim();
        const password = credentials.password as string;

        // Rate limiting
        const { loginLimiter } = await import("@/lib/rate-limit");
        const rl = await loginLimiter.limit(`login:${email}`);
        if (!rl.success) return null;

        // 账户锁定检查
        const lock = await checkAccountLock(email);
        if (!lock.allowed) {
          await auditLog({ action: "login_blocked", resource: "auth", metadata: { email, reason: lock.reason } });
          return null;
        }

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
          await auditLog({ action: "login_failed", resource: "auth", metadata: { email, reason: "not_found" } });
          return null;
        }

        const valid = await compare(password, user.passwordHash);
        if (!valid) {
          await recordFailedAttempt(email);
          await auditLog({ userId: user.id, action: "login_failed", resource: "auth", metadata: { reason: "bad_password" } });
          return null;
        }

        await resetAttempts(email);
        return { id: user.id, email: user.email, name: user.name };
      },
    }),
  ],
});
