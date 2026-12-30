"use client";

import React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type {
  CategoryBreakdown,
  DepartmentBreakdown,
  MonthlyTrendPoint,
  StatusBreakdown,
} from "@/types/asset";
import { formatCurrency } from "@/lib/utils";
import { useTheme } from "@/context/ThemeContext";

function useChartTheme() {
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

export function PortfolioTrendChart({ data }: { data: MonthlyTrendPoint[] }) {
  const ct = useChartTheme();

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="gradPurchase" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradBook" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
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
              boxShadow: "0 10px 25px -5px rgba(0,0,0,0.15)",
            }}
            formatter={(value: number, name: string) => [
              formatCurrency(value),
              name === "totalValue" ? "Purchase Cost Basis" : "Depreciated Book Value",
            ]}
          />
          <Area
            type="monotone"
            dataKey="totalValue"
            stroke="#6366f1"
            strokeWidth={2.5}
            fill="url(#gradPurchase)"
            name="totalValue"
          />
          <Area
            type="monotone"
            dataKey="bookValue"
            stroke="#10b981"
            strokeWidth={2.5}
            fill="url(#gradBook)"
            name="bookValue"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CategoryDistributionChart({
  data,
}: {
  data: CategoryBreakdown[];
}) {
  const ct = useChartTheme();
  const totalValue = data.reduce((sum, item) => sum + item.purchaseValue, 0);

  if (data.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center text-sm text-slate-400">
        No asset categories to display yet.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
      <div className="relative h-[250px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="purchaseValue"
              nameKey="category"
              cx="50%"
              cy="50%"
              innerRadius={62}
              outerRadius={95}
              paddingAngle={3}
              strokeWidth={0}
            >
              {data.map((entry) => (
                <Cell key={entry.category} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: ct.tooltipBg,
                borderColor: ct.tooltipBorder,
                borderRadius: "12px",
                color: ct.tooltipText,
              }}
              formatter={(value: number, name: string) => [
                formatCurrency(value),
                name,
              ]}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[11px] font-medium text-slate-500 uppercase dark:text-slate-400">
            Total Cost
          </span>
          <span className="font-mono text-lg font-bold text-slate-900 dark:text-white">
            {formatCurrency(totalValue, true)}
          </span>
        </div>
      </div>

      <div className="space-y-2.5 pr-1">
        {data.slice(0, 6).map((item) => {
          const share =
            totalValue > 0
              ? Math.round((item.purchaseValue / totalValue) * 100)
              : 0;
          return (
            <div
              key={item.category}
              className="flex items-center justify-between gap-2 text-xs"
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="truncate font-medium text-slate-700 dark:text-slate-300">
                  {item.category}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-2 font-mono">
                <span className="text-slate-500 dark:text-slate-400">
                  {item.count}
                </span>
                <span className="w-16 text-right font-semibold text-slate-900 dark:text-white">
                  {formatCurrency(item.purchaseValue, true)}
                </span>
                <span className="w-8 text-right text-[11px] text-slate-400">
                  {share}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function StatusDistributionChart({ data }: { data: StatusBreakdown[] }) {
  const ct = useChartTheme();

  return (
    <div className="h-[270px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={ct.gridColor} vertical={false} />
          <XAxis
            dataKey="status"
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
            cursor={{ fill: ct.isDark ? "rgba(148,163,184,0.08)" : "rgba(99,102,241,0.06)" }}
            contentStyle={{
              backgroundColor: ct.tooltipBg,
              borderColor: ct.tooltipBorder,
              borderRadius: "12px",
              color: ct.tooltipText,
            }}
            formatter={(value: number, _name: string, props: { payload?: StatusBreakdown }) => [
              `${value} assets (${formatCurrency(props.payload?.value ?? 0)})`,
              "Count & Book Value",
            ]}
          />
          <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={48}>
            {data.map((entry) => (
              <Cell key={entry.status} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DepartmentValueChart({
  data,
}: {
  data: DepartmentBreakdown[];
}) {
  const ct = useChartTheme();

  return (
    <div className="h-[270px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 6, right: 18, left: 10, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={ct.gridColor} horizontal={false} />
          <XAxis
            type="number"
            tickFormatter={(v) => formatCurrency(Number(v), true)}
            tick={{ fontSize: 11, fill: ct.tickColor }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="department"
            width={118}
            tick={{ fontSize: 11, fill: ct.tickColor }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: ct.isDark ? "rgba(148,163,184,0.08)" : "rgba(99,102,241,0.06)" }}
            contentStyle={{
              backgroundColor: ct.tooltipBg,
              borderColor: ct.tooltipBorder,
              borderRadius: "12px",
              color: ct.tooltipText,
            }}
            formatter={(value: number, name: string) => [
              formatCurrency(value),
              name === "purchaseValue" ? "Purchase Cost" : "Current Book Value",
            ]}
          />
          <Bar
            dataKey="purchaseValue"
            fill="#6366f1"
            radius={[0, 6, 6, 0]}
            barSize={12}
          />
          <Bar
            dataKey="currentValue"
            fill="#14b8a6"
            radius={[0, 6, 6, 0]}
            barSize={12}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
