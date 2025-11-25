# 实时数据监控应用

一个最小化的实时数据监控应用，使用 Next.js 前端、Go Gin 后端和 PostgreSQL 数据库。

## 技术栈

- **前端**: Next.js 15 + TypeScript + ECharts
- **后端**: Go + Gin 框架 + WebSocket
- **数据库**: PostgreSQL

## 核心功能

1. Go 后端通过 WebSocket 每 10 秒推送随机生成的 CPU 和内存使用率数据
2. Next.js 前端使用 ECharts 绘制动态图表
3. WebSocket 断线自动重连机制
4. 脏数据处理逻辑
5. 数据库连接失败处理

## 快速开始

### 后端

```bash
cd backend
go mod download
go run main.go
```

### 前端

```bash
cd frontend
npm install
npm run dev
```

## 项目结构

```
realtime-monitoring/
├── backend/          # Go 后端代码
│   ├── main.go       # 主入口文件
│   ├── go.mod        # Go 模块依赖
│   └── go.sum        # Go 模块校验和
├── frontend/         # Next.js 前端代码
│   ├── app/          # Next.js App Router
│   │   ├── components/  # React 组件
│   │   │   ├── Chart.tsx      # ECharts 图表组件
│   │   │   └── WebSocketClient.tsx  # WebSocket 客户端组件
│   │   ├── page.tsx      # 主页面
│   │   └── layout.tsx    # 布局文件
│   ├── package.json  # 前端依赖
│   └── tsconfig.json # TypeScript 配置
└── README.md         # 项目说明文档
```