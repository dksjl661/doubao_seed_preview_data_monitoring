"use client";

import { useEffect, useRef } from "react";
import ReactECharts from "echarts-for-react";
import { ECharts } from "echarts";

interface ChartProps {
  title: string;
  data: { timestamp: string; value: number }[];
  color: string;
  unit: string;
}

const Chart = ({ title, data, color, unit }: ChartProps) => {
  const chartRef = useRef<ECharts | null>(null);

  const option = {
    title: {
      text: title,
      left: "center",
      textStyle: {
        color: "#333",
        fontSize: 16,
        fontWeight: "bold",
      },
    },
    tooltip: {
      trigger: "axis",
      formatter: (params: any) => {
        const data = params[0];
        const date = new Date(data.name);
        const time = date.toLocaleTimeString();
        return `${time}<br/>${data.seriesName}: ${data.value}${unit}`;
      },
    },
    grid: {
      left: "3%",
      right: "4%",
      bottom: "3%",
      containLabel: true,
    },
    xAxis: {
      type: "category",
      boundaryGap: false,
      data: data.map((d) => d.timestamp),
      axisLabel: {
        formatter: (value: string) => {
          const date = new Date(value);
          return date.toLocaleTimeString();
        },
      },
    },
    yAxis: {
      type: "value",
      min: 0,
      max: 100,
      axisLabel: {
        formatter: `{value}${unit}`,
      },
      splitLine: {
        lineStyle: {
          type: "dashed",
        },
      },
    },
    series: [
      {
        name: title,
        type: "line",
        smooth: true,
        symbol: "circle",
        symbolSize: 6,
        sampling: "lttb",
        itemStyle: {
          color: color,
        },
        areaStyle: {
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              {
                offset: 0,
                color: color + "80", // 透明度 50%
              },
              {
                offset: 1,
                color: color + "10", // 透明度 10%
              },
            ],
          },
        },
        data: data.map((d) => d.value),
      },
    ],
  };

  const onChartReady = (chartInstance: ECharts) => {
    chartRef.current = chartInstance;
  };

  // 当数据更新时，自动调整图表视口以显示最新数据
  useEffect(() => {
    if (chartRef.current && data.length > 0) {
      chartRef.current.resize();
    }
  }, [data]);

  return (
    <ReactECharts
      option={option}
      style={{ height: "400px", width: "100%" }}
      opts={{ renderer: "canvas" }}
      onChartReady={onChartReady}
    />
  );
};

export default Chart;
