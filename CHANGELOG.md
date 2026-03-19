# Changelog

本项目的所有变更记录。格式遵循 [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)。

## [Unreleased]

### Added

- 操作日志系统：记录所有增删改操作的详细信息（操作类型、实体、变更前后数据、IP 地址）
- 新增 OperationLog 数据模型，存储操作审计日志
- 新增 `src/lib/log.ts` 日志工具函数，封装日志记录逻辑
- 新增 `/api/logs` 接口，支持分页查询和按实体类型筛选
- 新增 `/api/logs/[id]/restore` 接口，支持恢复被删除或被修改的数据
- 新增操作日志管理页面 `/admin/logs`，支持查看变更详情和一键恢复
- 管理后台导航栏新增"操作日志"入口
- 管理后台链接管理页新增搜索功能，支持按名称、URL、描述过滤

### Changed

- 管理后台链接管理页样式优化：搜索框与分类筛选合并为一行，列表项更紧凑，按钮更精简
- 首页 LinkCard 移除图标/截图区域，仅展示文字信息

### Added

- README 新增数据迁移文档，说明如何将本地数据库部署到服务器（直接部署和 Docker 两种方式）

### Added

- AI 智能导入功能：粘贴任意格式文本（书签 HTML、Markdown、纯文本等），通过 AI 自动解析并批量导入链接
- 新增 `/api/parse-links` 接口，调用兼容 OpenAI 格式的 AI API 提取链接信息
- 新增 `AIImportDialog` 组件，支持文本输入、分类选择、解析预览、勾选导入
- `.env` 新增 `AI_API_URL`、`AI_API_KEY`、`AI_MODEL` 环境变量配置

### Changed

- `/api/links` POST 接口移除 `requireAdmin` 鉴权，与已去掉登录的管理后台保持一致

### Added

- 项目初始化：Next.js 15 + TypeScript + Tailwind CSS + Prisma + SQLite
- 数据模型：Category 和 Link，支持分类管理和链接管理
- 管理员认证：JWT 登录、中间件路由保护、timing-safe 密码比对
- 分类管理：CRUD 操作 + 拖拽排序
- 链接管理：CRUD 操作 + 拖拽排序 + 截图上传
- 公开首页：分类浏览 + 客户端搜索 + 响应式布局
- 种子数据：3 个示例分类 + 7 个示例链接
- 站点配置文件 `src/lib/config.ts`，支持自定义标题、副标题、页脚

### Changed

- 全站样式重构：现代化 UI 设计，indigo 主色调，圆角卡片，渐变 Hero 区域
- 登出功能：新增 DELETE /api/auth/login 端点，正确清除 cookie
- 登录页独立布局，不再显示管理导航栏
- LinkCard 使用原生 img 标签替代 next/image，简化配置
- 密码比对改用 timing-safe 方式，防止时序攻击
- README 和文档全部改为中文
- 首页 Header 改为紧凑顶栏，搜索框内嵌，内容区域全屏利用
- 启用 Turbopack 加速开发服务器启动
- 精简 next.config.ts，移除空 remotePatterns
- 全站样式重做：简洁白底 + 灰色层次设计，统一圆角/间距/配色体系
- LinkCard 改为紧凑横向布局（图标 + 名称 + 描述 + 域名），无截图时不显示大块占位
- 管理后台样式统一简化，表单/列表/导航栏更紧凑实用
- 主色调从 indigo 切换为 blue，视觉更干净

### Added

- Dockerfile + .dockerignore，支持 Docker 容器化部署
- README 新增完整部署文档（直接部署、Docker、Docker Compose、更新部署）
- 直接部署文档补充环境准备、数据库迁移、pm2 进程守护、Nginx 反向代理配置
