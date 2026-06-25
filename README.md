<div align="center">
  <h1>文心笔记 · Wenxin Notes</h1>
  <p>汉语言文学笔记整理平台</p>
  <p>
    <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" />
    <img src="https://img.shields.io/badge/TypeScript-5-blue?logo=typescript" />
    <img src="https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss" />
    <img src="https://img.shields.io/badge/Prisma-6-2d3748?logo=prisma" />
    <img src="https://img.shields.io/badge/license-MIT-green" />
  </p>
</div>

---

## 简介

**文心笔记** 是一款面向汉语言文学学生、研究者与阅读爱好者的在线笔记平台。支持古代文学、现代文学、文学理论、语言学等多学科模板，帮助用户完成知识记录、阅读整理与学习管理。

### 适用人群

- 汉语言文学专业学生
- 文学研究者与教师
- 考研备考用户
- 阅读爱好者

---

## 功能

- **6 套汉语言专属模板** — 古诗词赏析、现代小说、文学理论、语言学、阅读摘录、批注整理
- **纸张纹理** — 横线版 / 方格版 / 空白版，A4/A5 切换
- **PDF / PNG 导出** — 所见即所得，html2canvas 渲染
- **用户系统** — 邮箱注册 / 登录，JWT 认证
- **数据隔离** — 每个用户只能访问自己的笔记
- **响应式设计** — 桌面 / 平板 / 手机全适配
- **深色模式** — 一键切换

---

## 技术栈

| 层 | 技术 |
|---|------|
| 框架 | Next.js 16 (App Router) |
| 语言 | TypeScript |
| 样式 | Tailwind CSS 4 + shadcn/ui |
| 数据库 | PostgreSQL + Prisma ORM |
| 认证 | NextAuth v5 (Credentials + JWT) |
| 校验 | Zod |
| 导出 | html2canvas + jsPDF |
| 限流 | Upstash Redis / 内存降级 |
| 部署 | Vercel / Docker |

---

## 快速开始

```bash
git clone https://github.com/HowieWang1121/wenxin-notes.git
cd wenxin-notes
npm install
cp .env.example .env.local  # 编辑配置
npx prisma migrate dev --name init
npm run dev                  # http://localhost:3000
```

---

## 环境变量

| 变量 | 说明 |
|------|------|
| `DATABASE_URL` | PostgreSQL 连接字符串 |
| `AUTH_SECRET` | NextAuth 加密密钥 |
| `NEXT_PUBLIC_APP_URL` | 应用地址 |

---

## 项目结构

```
src/
├── app/(auth)/     登录/注册
├── app/(main)/     笔记/模板/收藏
├── app/api/         REST API
├── components/      UI 组件
├── hooks/           React Hooks
├── lib/             工具库（auth/db/export/validators）
└── prisma/          数据库模型
```

---

## 部署

**Vercel**: [Import](https://vercel.com/import) → 添加环境变量 → Deploy

**Docker**: `docker compose up -d`

---

## 贡献

欢迎提交 Issue 和 PR。Fork → 分支 → 提交 → Pull Request。

---

## License

MIT © 2025 Wenxin Notes
