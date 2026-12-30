"use client";

import React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type {
  CategoryBreakdown,
  DepreciationPoint,
  MonthlyTrendPoint,
  WarrantyBucket,
} from "@/types/asset";
import { formatCurrency } from "@/lib/utils";
import { useTheme } from "@/context/ThemeContext";

function useChartColors() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  return {
    isDark,
    gridColor: isDark ? "#1e293b" : "#e2e8f0",
    tickColor: isDark ? "#94a3b8" : "#64748b",
    tooltipBg: isDark ? "#0f172a" : "#ffffff",
    tooltipBorder: isDark ? "#334155" : "#e2e8f0",
    tooltipText: isDark ? "#f8fafc" : "#0f172a",
  };
}

export function DepreciationCurveChart({
  data,
  height = 280,
}: {
  data: DepreciationPoint[];
  height?: number;
}) {
  const ct = useChartColors();

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 14, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="depBookGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="depLossGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={ct.gridColor} vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 12, fill: ct.tickColor }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(v) => formatCurrency(Number(v), true)}
            tick={{ fontSize: 12, fill: ct.tickColor }}
            axisLine={false}
            tickLine={false}
            width={62}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: ct.tooltipBg,
              borderColor: ct.tooltipBorder,
              borderRadius: "12px",
              color: ct.tooltipText,
            }}
            formatter={(value: number, name: string) => [
              formatCurrency(value),
              name === "bookValue"
                ? "Remaining Book Value"
                : "Accumulated Depreciation",
            ]}
          />
          <Legend
            formatter={(val) =>
              val === "bookValue"
                ? "Remaining Book Value"
                : "Accumulated Depreciation"
            }
          />
          <Area
            type="monotone"
            dataKey="bookValue"
            stroke="#6366f1"
            strokeWidth={2.5}
            fill="url(#depBookGrad)"
          />
          <Area
            type="monotone"
            dataKey="accumulatedDepreciation"
            stroke="#f43f5e"
            strokeWidth={2}
            strokeDasharray="4 4"
            fill="url(#depLossGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CategoryValueComparisonChart({
  data,
}: {
  data: CategoryBreakdown[];
}) {
  const ct = useChartColors();

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={ct.gridColor} vertical={false} />
          <XAxis
            dataKey="category"
            tick={{ fontSize: 11, fill: ct.tickColor }}
            axisLine={false}
            tickLine={false}
            interval={0}
            angle={-18}
            textAnchor="end"
            height={52}
          />
          <YAxis
            tickFormatter={(v) => formatCurrency(Number(v), true)}
            tick={{ fontSize: 12, fill: ct.tickColor }}
            axisLine={false}
            tickLine={false}
            width={60}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: ct.tooltipBg,
              borderColor: ct.tooltipBorder,
              borderRadius: "12px",
              color: ct.tooltipText,
            }}
            formatter={(value: number, name: string) => [
              formatCurrency(value),
              name === "purchaseValue" ? "Original Spend" : "Current Book Value",
            ]}
          />
          <Legend
            formatter={(val) =>
              val === "purchaseValue" ? "Original Spend" : "Current Book Value"
            }
          />
          <Bar dataKey="purchaseValue" fill="#6366f1" radius={[6, 6, 0, 0]} maxBarSize={32} />
          <Bar dataKey="currentValue" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={32} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function AcquisitionVsMaintenanceChart({
  data,
}: {
  data: MonthlyTrendPoint[];
}) {
  const ct = useChartColors();

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={ct.gridColor} vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 12, fill: ct.tickColor }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            yAxisId="left"
            tickFormatter={(v) => formatCurrency(Number(v), true)}
            tick={{ fontSize: 12, fill: ct.tickColor }}
            axisLine={false}
            tickLine={false}
            width={60}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tickFormatter={(v) => formatCurrency(Number(v), true)}
            tick={{ fontSize: 12, fill: ct.tickColor }}
            axisLine={false}
            tickLine={false}
            width={56}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: ct.tooltipBg,
              borderColor: ct.tooltipBorder,
              borderRadius: "12px",
              color: ct.tooltipText,
            }}
            formatter={(value: number, name: string) => [
              formatCurrency(value),
              name === "acquisitionSpend" ? "Capital Spend" : "Maintenance Spend",
            ]}
          />
          <Legend
            formatter={(val) =>
              val === "acquisitionSpend" ? "Capital Acquisitions" : "Maintenance Spend"
            }
          />
          <Bar
            yAxisId="left"
            dataKey="acquisitionSpend"
            fill="#6366f1"
            radius={[6, 6, 0, 0]}
            maxBarSize={28}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="maintenanceCost"
            stroke="#f59e0b"
            strokeWidth={2.5}
            dot={{ r: 4, fill: "#f59e0b" }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

export function WarrantyTimelineChart({ data }: { data: WarrantyBucket[] }) {
  const ct = useChartColors();

  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={ct.gridColor} vertical={false} />
          <XAxis
            dataKey="quarter"
            tick={{ fontSize: 12, fill: ct.tickColor }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 12, fill: ct.tickColor }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: ct.tooltipBg,
              borderColor: ct.tooltipBorder,
              borderRadius: "12px",
              color: ct.tooltipText,
            }}
            formatter={(value: number, _name: string, props: { payload?: WarrantyBucket }) => [
              `${value} assets (${formatCurrency(props.payload?.value ?? 0)} value)`,
              "Expiring Warranties",
            ]}
          />
          <Bar dataKey="count" fill="#f59e0b" radius={[8, 8, 0, 0]} maxBarSize={44} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
