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

## 部署

### 方式一：直接部署

```bash
# 构建
npm run build

# 启动（默认端口 3000）
npm start
```

### 方式二：Docker 部署（推荐）

```bash
# 构建镜像
docker build -t link-hub .

# 运行容器
docker run -d \
  --name link-hub \
  -p 3000:3000 \
  -v link-hub-data:/app/data \
  -v link-hub-uploads:/app/public/uploads \
  -e DATABASE_URL="file:/app/data/prod.db" \
  -e ADMIN_PASSWORD="你的管理员密码" \
  -e JWT_SECRET="你的JWT密钥" \
  link-hub
```

说明：
- `-v link-hub-data:/app/data` 持久化 SQLite 数据库
- `-v link-hub-uploads:/app/public/uploads` 持久化上传的截图
- 容器启动时会自动执行 `prisma migrate deploy` 初始化/迁移数据库
- 首次部署后可通过 `/admin` 登录管理后台添加数据

### 方式三：Docker Compose

创建 `docker-compose.yml`：

```yaml
services:
  link-hub:
    build: .
    ports:
      - "3000:3000"
    volumes:
      - link-hub-data:/app/data
      - link-hub-uploads:/app/public/uploads
    environment:
      - DATABASE_URL=file:/app/data/prod.db
      - ADMIN_PASSWORD=你的管理员密码
      - JWT_SECRET=你的JWT密钥
    restart: unless-stopped

volumes:
  link-hub-data:
  link-hub-uploads:
```

```bash
docker compose up -d
```

### 更新部署

```bash
# 拉取最新代码
git pull

# Docker 方式
docker compose down
docker compose up -d --build

# 直接部署方式
npm install
npx prisma migrate deploy
npm run build
npm start
```
