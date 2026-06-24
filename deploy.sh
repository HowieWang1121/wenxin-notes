#!/bin/bash
# ====== 文心笔记 一键部署脚本 ======
set -e

echo "========================================"
echo "  文心笔记 - 一键部署"
echo "========================================"

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$PROJECT_DIR"

# ---- 检查依赖 ----
command -v node >/dev/null 2>&1 || { echo "❌ 请先安装 Node.js: https://nodejs.org"; exit 1; }
command -v npm  >/dev/null 2>&1 || { echo "❌ 请先安装 npm"; exit 1; }

# ---- 安装依赖 ----
echo ""
echo "📦 安装依赖..."
npm ci

# ---- 生成 Prisma Client ----
echo ""
echo "🔧 生成 Prisma Client..."
npx prisma generate

# ---- 构建 ----
echo ""
echo "🏗️  构建项目..."
npm run build

echo ""
echo "========================================"
echo "  ✅ 构建完成！"
echo ""
echo "  下一步:"
echo "  1. 创建 PostgreSQL 数据库 (推荐 Neon 免费):"
echo "     https://neon.tech → Create Project → 复制连接字符串"
echo ""
echo "  2. 设置环境变量:"
echo "     export DATABASE_URL='postgresql://...'"
echo "     export AUTH_SECRET='$(openssl rand -base64 32)'"
echo ""
echo "  3. 运行数据库迁移:"
echo "     npx prisma migrate deploy"
echo ""
echo "  4. 启动服务:"
echo "     npm start"
echo "     → 访问 http://localhost:3000"
echo ""
echo "  --- 或使用 Docker 一键部署 ---"
echo "  docker compose up -d"
echo "========================================"
