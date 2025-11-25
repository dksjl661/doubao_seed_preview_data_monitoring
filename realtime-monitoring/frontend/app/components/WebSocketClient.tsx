"use client";

import { useEffect, useState, useCallback } from "react";

export interface DataPoint {
  timestamp: string;
  cpu: number;
  memory: number;
}

interface WebSocketClientProps {
  url: string;
  onData: (data: DataPoint) => void;
  onStatusChange: (isConnected: boolean, message?: string) => void;
}

const WebSocketClient = ({
  url,
  onData,
  onStatusChange,
}: WebSocketClientProps) => {
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const maxRetries = 3;
  const retryDelay = 5000; // 5秒

  const connect = useCallback(() => {
    // 避免重复连接
    if (ws) {
      return;
    }

    try {
      const websocket = new WebSocket(url);
      setWs(websocket);

      websocket.onopen = () => {
        console.log("WebSocket 连接成功");
        onStatusChange(true, "连接成功");
        setRetryCount(0); // 重置重试计数器
      };

      websocket.onmessage = (event) => {
        try {
          const data: DataPoint = JSON.parse(event.data);
          onData(data);
        } catch (error) {
          console.warn("解析数据失败:", error);
        }
      };

      websocket.onerror = (error) => {
        // WebSocket 错误对象在浏览器中可能显示为空，需要特殊处理
        console.error("WebSocket 错误:", error || "未知错误");
        // 尝试获取更多错误信息
        if (error && error instanceof Error) {
          console.error("WebSocket 错误详情:", error.message);
        }
        onStatusChange(false, "连接错误");
      };

      websocket.onclose = (event) => {
        console.log("WebSocket 连接关闭:", event.code, event.reason);
        setWs(null);

        setRetryCount((prevRetryCount) => {
          if (prevRetryCount < maxRetries) {
            const nextRetry = prevRetryCount + 1;
            onStatusChange(
              false,
              `连接中断，正在尝试重连... (${nextRetry}/${maxRetries})`
            );

            setTimeout(() => {
              connect();
            }, retryDelay);

            return nextRetry;
          } else {
            onStatusChange(false, "数据连接中断，已达最大重试次数");
            return prevRetryCount;
          }
        });
      };
    } catch (error) {
      console.error("WebSocket 连接失败:", error);
      onStatusChange(false, "连接失败");

      setRetryCount((prevRetryCount) => {
        if (prevRetryCount < maxRetries) {
          const nextRetry = prevRetryCount + 1;

          setTimeout(() => {
            connect();
          }, retryDelay);

          return nextRetry;
        }

        return prevRetryCount;
      });
    }
  }, [url, onData, onStatusChange, ws]);

  useEffect(() => {
    connect();

    return () => {
      if (ws) {
        ws.close();
      }
    };
  }, [connect]);

  return null; // 这个组件不渲染任何内容
};

export default WebSocketClient;
