"use client";

import { useState, useCallback } from "react";
import WebSocketClient, { DataPoint } from "./components/WebSocketClient";
import Chart from "./components/Chart";

// 数据点存储限制
const MAX_DATA_POINTS = 50;

// 验证数据是否有效
const isValidData = (data: DataPoint): boolean => {
  // 检查是否为数字
  if (isNaN(data.cpu) || isNaN(data.memory)) {
    console.warn("收到非数字数据:", data);
    return false;
  }

  // 检查是否在合理范围内 (0-100%)
  if (data.cpu < 0 || data.cpu > 100 || data.memory < 0 || data.memory > 100) {
    console.warn("收到异常数据:", data);
    return false;
  }

  return true;
};

export default function Home() {
  const [cpuData, setCpuData] = useState<{ timestamp: string; value: number }[]>(
    []
  );
  const [memoryData, setMemoryData] = useState<
    { timestamp: string; value: number }[]
  >([]);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionMessage, setConnectionMessage] = useState("正在连接...");

  const handleData = useCallback((data: DataPoint) => {
    // 脏数据处理
    if (!isValidData(data)) {
      return;
    }

    // 更新 CPU 数据
    setCpuData((prev) => {
      const newData = [...prev, { timestamp: data.timestamp, value: data.cpu }];
      // 保持数据点数量在限制内
      if (newData.length > MAX_DATA_POINTS) {
        return newData.slice(newData.length - MAX_DATA_POINTS);
      }
      return newData;
    });

    // 更新内存数据
    setMemoryData((prev) => {
      const newData = [
        ...prev,
        { timestamp: data.timestamp, value: data.memory },
      ];
      // 保持数据点数量在限制内
      if (newData.length > MAX_DATA_POINTS) {
        return newData.slice(newData.length - MAX_DATA_POINTS);
      }
      return newData;
    });
  }, []);

  const handleStatusChange = useCallback(
    (connected: boolean, message?: string) => {
      setIsConnected(connected);
      if (message) {
        setConnectionMessage(message);
      }
    },
    []
  );

  // WebSocket URL (根据实际情况修改)
  const wsUrl = "ws://localhost:8080/ws/monitor";

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* 头部 */}
        <header className="mb-8">
          <h1 className="text-3xl font-bold font-bold text-gray-900 mb-2">
            实时系统监控
          </h1>
          <div
            className={`flex items-center gap-2 text-sm font-medium ${
              isConnected
                ? "text-green-600"
                : "text-yellow-600"
            }`}
          >
            <div
              className={`w-2 h-2 rounded-full ${
                isConnected ? "bg-green-500" : "bg-yellow-500 animate-pulse"
              }`}
            />
            {connectionMessage}
          </div>
        </header>

        {/* WebSocket 客户端 (不渲染任何内容) */}
        <WebSocketClient
          url={wsUrl}
          onData={handleData}
          onStatusChange={handleStatusChange}
        />

        {/* 图表区域 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* CPU 使用率图表 */}
          <div className="bg-white rounded-lg shadow-md p-4">
            <Chart
              title="CPU 使用率"
              data={cpuData}
              color="#3b82f6"
              unit="%"
            />
          </div>

          {/* 内存使用率图表 */}
          <div className="bg-white rounded-lg shadow-md p-4">
            <Chart
              title="内存使用率"
              data={memoryData}
              color="#10b981"
              unit="%"
            />
          </div>
        </div>

        {/* 数据统计 */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow-md p-4">
            <div className="text-sm text-gray-600 mb-1">总数据点</div>
            <div className="text-2xl font-bold text-gray-900">
              {cpuData.length}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-4">
            <div className="text-sm text-gray-600 mb-1">最新 CPU</div>
            <div className="text-2xl font-bold text-blue-600">
              {cpuData.length > 0
                ? `${cpuData[cpuData.length - 1].value.toFixed(2)}%`
                : "0%"}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-4">
            <div className="text-sm text-gray-600 mb-1">最新内存</div>
            <div className="text-2xl font-bold text-green-600">
              {memoryData.length > 0
                ? `${memoryData[memoryData.length - 1].value.toFixed(2)}%`
                : "0%"}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-4">
            <div className="text-sm text-gray-600 mb-1">连接状态</div>
            <div
              className={`text-2xl font-bold ${
                isConnected ? "text-green-600" : "text-yellow-600"
              }`}
            >
              {isConnected ? "已连接" : "连接中"}
            </div>
          </div>
        </div>

        {/* 说明文字 */}
        <footer className="mt-8 text-center text-sm text-gray-500">
          <p>数据每 10 秒更新一次 | 最多显示最近 50 个数据点</p>
        </footer>
      </div>
    </div>
  );
}
