"use client";

import React, { useMemo, useState } from "react";
import { Download, TrendingDown, ShieldAlert, DollarSign, Layers } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { StatCard } from "@/components/ui/StatCard";
import {
  AcquisitionVsMaintenanceChart,
  CategoryValueComparisonChart,
  DepreciationCurveChart,
  WarrantyTimelineChart,
} from "@/components/charts/AnalyticsCharts";
import { useAssets } from "@/context/AssetsContext";
import {
  computeCategoryBreakdown,
  computeDashboardSummary,
  computeDepartmentBreakdown,
  computeMonthlyTrends,
  computePortfolioForecast,
  computeWarrantyTimeline,
} from "@/lib/analytics";
import { exportToCsv, formatCurrency } from "@/lib/utils";
import { ASSET_CATEGORIES } from "@/types/asset";

export default function AnalyticsPage() {
  const { assets, maintenance } = useAssets();
  const [monthsRange, setMonthsRange] = useState<6 | 12 | 24>(12);
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  const scopedAssets = useMemo(
    () =>
      selectedCategory === "ALL"
        ? assets
        : assets.filter((a) => a.category === selectedCategory),
    [assets, selectedCategory]
  );

  const scopedAssetIds = useMemo(
    () => new Set(scopedAssets.map((a) => a.id)),
    [scopedAssets]
  );

  const scopedMaintenance = useMemo(
    () =>
      selectedCategory === "ALL"
        ? maintenance
        : maintenance.filter((m) => scopedAssetIds.has(m.assetId)),
    [maintenance, selectedCategory, scopedAssetIds]
  );

  const summary = useMemo(
    () => computeDashboardSummary(scopedAssets, scopedMaintenance),
    [scopedAssets, scopedMaintenance]
  );
  const categoryBreakdown = useMemo(
    () => computeCategoryBreakdown(scopedAssets),
    [scopedAssets]
  );
  const departmentBreakdown = useMemo(
    () => computeDepartmentBreakdown(scopedAssets),
    [scopedAssets]
  );
  const monthlyTrends = useMemo(
    () => computeMonthlyTrends(scopedAssets, scopedMaintenance, monthsRange),
    [scopedAssets, scopedMaintenance, monthsRange]
  );
  const forecast = useMemo(
    () => computePortfolioForecast(scopedAssets, 4),
    [scopedAssets]
  );
  const warrantyBuckets = useMemo(
    () => computeWarrantyTimeline(scopedAssets),
    [scopedAssets]
  );

  const handleExportReport = () => {
    exportToCsv(
      `assetpulse-department-analytics-${new Date().toISOString().slice(0, 10)}.csv`,
      departmentBreakdown.map((d) => ({
        department: d.department,
        assetCount: d.count,
        purchaseValue: d.purchaseValue,
        currentBookValue: d.currentValue,
        depreciation: d.purchaseValue - d.currentValue,
      })),
      [
        { key: "department", label: "Department" },
        { key: "assetCount", label: "Asset Count" },
        { key: "purchaseValue", label: "Original Spend ($)" },
        { key: "currentBookValue", label: "Current Book Value ($)" },
        { key: "depreciation", label: "Accumulated Depreciation ($)" },
      ]
    );
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header + Controls */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Analytics &amp; Financial Graphs
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Multi-year depreciation forecasts, capital vs. maintenance spend, and warranty renewal exposure.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="ALL">All Categories</option>
              {ASSET_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-800">
              {([6, 12, 24] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMonthsRange(m)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    monthsRange === m
                      ? "bg-indigo-600 text-white"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                  }`}
                >
                  {m}M
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleExportReport}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        {/* Analytical KPIs */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Original Capital Spend"
            value={formatCurrency(summary.totalPurchaseValue)}
            subtitle={`${summary.totalAssets} assets in scope`}
            icon={DollarSign}
            accent="indigo"
          />
          <StatCard
            title="Net Book Value"
            value={formatCurrency(summary.totalCurrentValue)}
            subtitle="Straight-line adjusted valuation"
            icon={Layers}
            accent="emerald"
          />
          <StatCard
            title="Cumulative Depreciation"
            value={formatCurrency(summary.totalDepreciation)}
            subtitle={
              summary.totalPurchaseValue > 0
                ? `${Math.round((summary.totalDepreciation / summary.totalPurchaseValue) * 100)}% of cost basis`
                : "0% of cost basis"
            }
            icon={TrendingDown}
            accent="rose"
          />
          <StatCard
            title="Warranty Exposure (90d)"
            value={String(
              summary.expiringWarrantyCount + summary.expiredWarrantyCount
            )}
            subtitle={`${summary.expiringWarrantyCount} expiring · ${summary.expiredWarrantyCount} expired`}
            icon={ShieldAlert}
            accent="amber"
          />
        </div>

        {/* Charts 2x2 Grid */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/90">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                4-Year Portfolio Depreciation Forecast
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Projected remaining book value vs. accumulated depreciation assuming current fleet
              </p>
            </div>
            <DepreciationCurveChart data={forecast} height={300} />
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/90">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Capital Acquisitions vs. Maintenance Spend
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Monthly purchasing volume overlaid against maintenance expenses ({monthsRange}M window)
              </p>
            </div>
            <AcquisitionVsMaintenanceChart data={monthlyTrends} />
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/90">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Original Spend vs. Book Value by Category
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Compare historical capital outlay against current retained asset value
              </p>
            </div>
            <CategoryValueComparisonChart data={categoryBreakdown} />
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/90">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Upcoming Warranty Expirations by Quarter
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Plan hardware refreshes and support renewals across the next 6 quarters
              </p>
            </div>
            <WarrantyTimelineChart data={warrantyBuckets} />
          </section>
        </div>

        {/* Department Financial Ledger Table */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900/90">
          <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Department Asset Valuation Ledger
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Cost basis, depreciated book value, and retention ratio per business unit
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3">Department</th>
                  <th className="px-4 py-3 text-right">Assets</th>
                  <th className="px-4 py-3 text-right">Original Spend</th>
                  <th className="px-4 py-3 text-right">Current Book Value</th>
                  <th className="px-4 py-3 text-right">Depreciation</th>
                  <th className="px-5 py-3 text-right">Retention</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {departmentBreakdown.map((dept) => {
                  const dep = Math.max(0, dept.purchaseValue - dept.currentValue);
                  const pct =
                    dept.purchaseValue > 0
                      ? Math.round((dept.currentValue / dept.purchaseValue) * 100)
                      : 0;
                  return (
                    <tr
                      key={dept.department}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-5 py-3 font-medium text-slate-900 dark:text-white">
                        {dept.department}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs text-slate-600 dark:text-slate-300">
                        {dept.count}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs text-slate-600 dark:text-slate-300">
                        {formatCurrency(dept.purchaseValue)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs font-semibold text-slate-900 dark:text-white">
                        {formatCurrency(dept.currentValue)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs text-rose-600 dark:text-rose-400">
                        -{formatCurrency(dep)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                            <div
                              className="h-full rounded-full bg-indigo-600"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="w-9 font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                            {pct}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
