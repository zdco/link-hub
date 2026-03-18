# Link Hub

公司内部网址导航站，方便员工快速找到和访问各类内部系统、工具链接。

## 技术栈

- Next.js 15 (App Router, TypeScript)
- SQLite (Prisma ORM)
- Tailwind CSS
- jose (JWT 认证)
- @dnd-kit (拖拽排序)

## 快速开始

```bash
# 安装依赖
npm install

# 初始化数据库
npx prisma migrate dev

# 启动开发服务器
npm run dev
```

访问 http://localhost:3000 查看首页，访问 http://localhost:3000/admin 进入管理后台。

## 环境变量

在 `.env.local` 中配置：

```
DATABASE_URL="file:./dev.db"
ADMIN_PASSWORD="你的管理员密码"
JWT_SECRET="你的JWT密钥"
```

## 站点配置

修改 `src/lib/config.ts` 自定义站点标题、副标题和页脚文字。

## 构建部署

```bash
npm run build
npm start
```
