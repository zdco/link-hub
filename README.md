# Link Hub

轻量级网址导航站，帮助团队集中管理和快速访问常用系统、工具、文档等链接。

适用于公司内部、团队或个人搭建自己的导航页，替代浏览器书签散乱管理的问题。

## 功能

- 分类管理：自定义分类，拖拽排序
- 链接管理：增删改查，拖拽排序，支持搜索过滤
- AI 智能导入：粘贴任意格式文本（书签 HTML、Markdown、纯文本），AI 自动解析批量导入
- 操作日志：记录所有增删改操作，支持数据恢复
- 响应式首页：分类浏览 + 全局搜索，适配桌面和移动端
- Docker 一键部署，SQLite 零配置数据库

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

前置要求：Node.js >= 18

```bash
# 1. 安装依赖
npm install

# 2. 配置环境变量
cp .env .env.local
# 编辑 .env.local，设置：
#   DATABASE_URL="file:./prod.db"
#   ADMIN_PASSWORD="你的管理员密码"
#   JWT_SECRET="你的JWT密钥"（建议 32 位以上随机字符串）

# 3. 初始化/迁移数据库
npx prisma migrate deploy

# 4. 构建
npm run build

# 5. 启动（默认端口 3000）
npm start
```

自定义端口：`PORT=8080 npm start`

生产环境建议用 pm2 做进程守护：

```bash
npm install -g pm2

# 启动
pm2 start npm --name link-hub -- start

# 常用命令
pm2 status          # 查看状态
pm2 logs link-hub   # 查看日志
pm2 restart link-hub # 重启
pm2 save && pm2 startup # 开机自启
```

如果需要通过域名访问，在前面加一层 Nginx 反向代理：

```nginx
server {
    listen 80;
    server_name nav.yourcompany.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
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

### 数据迁移

本项目使用 SQLite，数据库是单个文件，迁移数据只需拷贝文件即可。

#### 本地数据部署到服务器

```bash
# 1. 找到本地数据库文件（默认在项目根目录）
ls prisma/dev.db

# 2. 上传到服务器
scp prisma/dev.db user@server:/path/to/link-hub/prisma/dev.db
```

如果是 Docker 部署，需要拷贝到容器的数据卷中：

```bash
# 查看数据卷实际路径
docker volume inspect link-hub-data

# 直接拷贝到卷中（容器运行时先停止）
docker compose down
docker cp prisma/dev.db link-hub:/app/data/prod.db
docker compose up -d

# 或者用 scp 上传后拷入卷目录
scp prisma/dev.db user@server:/tmp/prod.db
# 在服务器上执行
docker compose down
cp /tmp/prod.db /var/lib/docker/volumes/link-hub-data/_data/prod.db
docker compose up -d
```

注意：
- 直接部署时，`DATABASE_URL` 指向哪个文件就替换哪个文件
- Docker 部署时，数据库文件在容器内路径为 `/app/data/prod.db`，对应宿主机的 `link-hub-data` 卷
- 替换数据库前建议先停止服务，替换后重启
- 如果本地有上传的截图（`public/uploads/` 目录），也需要一并拷贝到服务器
