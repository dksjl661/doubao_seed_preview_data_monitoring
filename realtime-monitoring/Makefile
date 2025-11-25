# 实时数据监控应用 Makefile

.PHONY: all build run backend frontend clean help

# 默认目标
all: help

# 编译项目
build: build-backend build-frontend

# 编译后端
build-backend:
	@echo "编译 Go 后端..."
	cd backend && go build -o ../bin/monitoring-backend

# 编译前端
build-frontend:
	@echo "编译 Next.js 前端..."
	cd frontend && npm run build

# 启动项目
run: run-backend run-frontend

# 启动后端
run-backend:
	@echo "启动 Go 后端..."
	cd backend && go run main.go

# 启动前端
run-frontend:
	@echo "启动 Next.js 前端..."
	cd frontend && npm run dev

# 启动数据库 (Docker)
start-db:
	@echo "启动 PostgreSQL 数据库..."
	docker run -d \
		--name monitoring-postgres \
		-p 5432:5432 \
		-e POSTGRES_DB=monitoring \
		-e POSTGRES_USER=postgres \
		-e POSTGRES_PASSWORD=password \
		postgres:14-alpine

# 停止数据库 (Docker)
stop-db:
	@echo "停止 PostgreSQL 数据库..."
	docker stop monitoring-postgres || true

# 删除数据库 (Docker)
remove-db: stop-db
	@echo "删除 PostgreSQL 数据库容器..."
	docker rm monitoring-postgres || true

# 清理项目
clean:
	@echo "清理项目..."
	rm -rf bin/
	cd frontend && rm -rf .next/ out/ node_modules/

# 安装依赖
install: install-backend install-frontend

# 安装后端依赖
install-backend:
	@echo "安装 Go 后端依赖..."
	cd backend && go mod download

# 安装前端依赖
install-frontend:
	@echo "安装 Next.js 前端依赖..."
	cd frontend && npm install

# 显示帮助信息
help:
	@echo "实时数据监控应用 Makefile"
	@echo ""
	@echo "可用命令:"
	@echo "  make build           编译后端和前端"
	@echo "  make build-backend   仅编译后端"
	@echo "  make build-frontend  仅编译前端"
	@echo "  make run             启动后端和前端"
	@echo "  make run-backend     仅启动后端"
	@echo "  make run-frontend    仅启动前端"
	@echo "  make start-db        启动 PostgreSQL 数据库 (Docker)"
	@echo "  make stop-db         停止 PostgreSQL 数据库 (Docker)"
	@echo "  make remove-db       删除 PostgreSQL 数据库容器 (Docker)"
	@echo "  make clean           清理项目文件"
	@echo "  make install         安装后端和前端依赖"
	@echo "  make help            显示帮助信息"
	@echo ""
	@echo "使用示例:"
	@echo "  make start-db        # 启动数据库"
	@echo "  make install         # 安装依赖"
	@echo "  make run-backend     # 启动后端"
	@echo "  make run-frontend    # 启动前端 (新终端窗口)"
