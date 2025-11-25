package main

import (
	"context"
	"fmt"
	"log"
	"math/rand"
	"net/http"
	"os"
	"os/signal"
	"syscall" 
	"time"

	"github.com/gin-gonic/gin"
	"github.com/gorilla/websocket" 
	"github.com/jackc/pgx/v5"
)

var (
	upgrader = websocket.Upgrader{
		CheckOrigin: func(r *http.Request) bool {
			return true // 允许所有跨域请求
		},
	}

	db *pgx.Conn
)

// 数据点结构体
type DataPoint struct {
	Timestamp time.Time `json:"timestamp"`
	CPU       float64   `json:"cpu"`
	Memory    float64   `json:"memory"`
}

// 初始化数据库连接
func initDB() error {
	// PostgreSQL 连接字符串 (使用默认配置)
	connStr := "postgresql://postgres:password@localhost:5432/monitoring?sslmode=disable"

	var err error
	db, err = pgx.Connect(context.Background(), connStr)
	if err != nil {
		// 数据库连接失败时打印警告，但继续运行
		fmt.Println("警告: 无法连接到数据库:", err)
		fmt.Println("将在无数据库模式下运行，仅推送模拟数据")
		return nil
	}

	// 验证连接
	err = db.Ping(context.Background())
	if err != nil {
		fmt.Println("警告: 数据库 ping 失败:", err)
		fmt.Println("将在无数据库模式下运行，仅推送模拟数据")
		db.Close(context.Background())
		db = nil
		return nil
	}

	fmt.Println("数据库连接成功")
	return nil
}

// WebSocket 处理函数
func wsHandler(c *gin.Context) {
	// 升级 HTTP 连接到 WebSocket
	conn, err := upgrader.Upgrade(c.Writer, c.Request, nil)
	if err != nil {
		log.Printf("WebSocket 升级失败: %v", err)
		return
	}
	defer conn.Close()

	log.Println("新的 WebSocket 连接建立")

	// 每 10 秒推送数据
	ticker := time.NewTicker(10 * time.Second)
	defer ticker.Stop()

	for {
		select {
		case <-ticker.C:
			// 生成随机数据 (0-100 之间)
			data := DataPoint{
				Timestamp: time.Now(),
				CPU:       rand.Float64() * 100,
				Memory:    rand.Float64() * 100,
			}

			// 推送数据到客户端
			err := conn.WriteJSON(data)
			if err != nil {
				log.Printf("WebSocket 写入失败: %v", err)
				return
			}

			log.Printf("已推送数据: CPU=%.2f%%, Memory=%.2f%%", data.CPU, data.Memory)

		case <-c.Request.Context().Done():
			log.Println("WebSocket 连接关闭")
			return
		}
	}
}

func main() {
	// 初始化数据库连接
	err := initDB()
	if err != nil {
		log.Fatalf("数据库初始化失败: %v", err)
		os.Exit(1)
	}
	defer db.Close(context.Background())

	// 创建 Gin 路由器
	r := gin.Default()

	// WebSocket 端点
	r.GET("/ws/monitor", wsHandler)

	// 健康检查端点
	r.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"status": "ok",
			"time":   time.Now().Format(time.RFC3339),
		})
	})

	// 启动服务器
	srv := &http.Server{
		Addr:    ":8080",
		Handler: r,
	}

	// 启动服务器的 goroutine
	go func() {
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("服务器启动失败: %v", err)
		}
	}()

	fmt.Println("服务器已启动在 :8080")

	// 等待中断信号以优雅关闭服务器
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit
	fmt.Println("\n正在关闭服务器...")

	// 优雅关闭服务器，等待 5 秒
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	if err := srv.Shutdown(ctx); err != nil {
		log.Fatalf("服务器关闭失败: %v", err)
	}

	fmt.Println("服务器已成功关闭")
}
