# 实时数据监控应用技术规格

## 1. 项目概述

本项目是一个最小化的实时数据监控应用，通过 WebSocket 技术实现后端到前端的实时数据推送，使用图表展示系统监控数据。

## 2. 技术栈要求

### 2.1 前端
- **框架**: Next.js 15+ (App Router)
- **语言**: TypeScript
- **图表库**: ECharts (echarts-for-react)
- **样式**: Tailwind CSS

### 2.2 后端
- **语言**: Go 1.21+
- **框架**: Gin 1.9+
- **WebSocket**: gorilla/websocket
- **数据库**: PostgreSQL 14+

## 3. 核心功能要求

### 3.1 数据推送
- 后端每 10 秒生成一组随机的 CPU 和内存使用率数据
- 通过 WebSocket 协议推送给前端
- 数据格式为 JSON，包含时间戳、CPU 使用率、内存使用率

### 3.2 数据展示
- 前端使用 ECharts 绘制动态图表
- 同时展示 CPU 和内存使用率的时间序列曲线
- 支持图表自动更新和视口调整

### 3.3 数据存储
- 前端最多保存最近 50 个数据点
- 超过限制时自动删除最旧的数据点

## 4. 边缘情况处理

### 4.1 WebSocket 断线重连
- 前端实现自动重连逻辑
- 连接断开后 5 秒内尝试重连
- 最多重试 3 次
- 向用户显示连接状态和重连进度

### 4.2 脏数据处理
- 检查数据是否为有效数字（排除 NaN）
- 检查数据是否在合理范围内（0-100%）
- 忽略脏数据并在控制台记录警告
- 图表继续使用上一条有效数据点

### 4.3 数据库连接失败
- 后端启动时必须先验证数据库连接
- 连接失败时立即优雅退出
- 打印详细的错误信息
- 不启动 Web 服务器

## 5. 系统架构

### 5.1 前端架构
```
frontend/
├── app/
│   ├── components/
│   │   ├── WebSocketClient.tsx  # WebSocket 连接管理
│   │   └── Chart.tsx             # ECharts 图表组件
│   ├── page.tsx                  # 主页面（数据展示和状态管理）
│   └── layout.tsx                # 全局布局
```

### 5.2 后端架构
```
backend/
├── main.go  # 主入口文件
│   ├── initDB()          # 数据库初始化
│   ├── wsHandler()       # WebSocket 处理
│   └── main()            # 服务器启动和管理
```

## 6. API 接口定义

### 6.1 WebSocket 接口
- **端点**: `ws://localhost:8080/ws/monitor`
- **方法**: GET
- **数据格式**:
  ```json
  {
    "timestamp": "2024-01-01T12:00:00Z",
    "cpu": 45.5,
    "memory": 62.3
  }
  ```

### 6.2 健康检查接口
- **端点**: `http://localhost:8080/health`
- **方法**: GET
- **响应**:
  ```json
  {
    "status": "ok",
    "time": "2024-01-01T12:00:00+08:00"
  }
  ```

## 7. 数据格式定义

### 7.1 DataPoint 接口
```typescript
interface DataPoint {
  timestamp: string;      // ISO 8601 格式时间戳
  cpu: number;            // CPU 使用率 (0-100)
  memory: number;         // 内存使用率 (0-100)
}
```

## 8. 部署要求

### 8.1 数据库部署
- PostgreSQL 服务运行在 localhost:5432
- 创建数据库 `monitoring`
- 用户名: `postgres`
- 密码: `password`

### 8.2 后端部署
```bash
cd backend
go mod download
go run main.go
```

### 8.3 前端部署
```bash
cd frontend
npm install
npm run dev
```

## 9. 性能要求

- 前端图表支持最多 50 个数据点的实时更新
- WebSocket 消息延迟 < 100ms
- 断线重连时间 < 5 秒
- 脏数据处理时间 < 1ms

## 10. 安全要求

- WebSocket 连接支持跨域请求
- 数据传输不包含敏感信息
- 前端输入数据进行严格验证

## 11. 测试要求

### 11.1 功能测试
- WebSocket 连接建立和断开
- 数据推送和接收
- 图表渲染和更新
- 断线重连机制
- 脏数据处理

### 11.2 性能测试
- 连续运行 24 小时无内存泄漏
- 支持 100 个并发连接
- 数据更新延迟 < 100ms

### 11.3 可靠性测试
- 数据库连接失败处理
- WebSocket 异常断开处理
- 脏数据输入测试

## 12. 监控和日志

### 12.1 后端日志
- WebSocket 连接状态
- 数据推送记录
- 错误信息和堆栈跟踪

### 12.2 前端日志
- 连接状态变化
- 数据接收和处理
- 错误信息和警告
