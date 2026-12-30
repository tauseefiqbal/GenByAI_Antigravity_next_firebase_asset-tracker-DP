"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Box,
  CheckCircle2,
  DollarSign,
  ShieldAlert,
  TrendingUp,
  Wrench,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { StatCard } from "@/components/ui/StatCard";
import { AssetStatusBadge } from "@/components/ui/StatusBadge";
import {
  CategoryDistributionChart,
  DepartmentValueChart,
  PortfolioTrendChart,
  StatusDistributionChart,
} from "@/components/charts/DashboardCharts";
import { AssetFormModal } from "@/components/assets/AssetFormModal";
import { useAssets } from "@/context/AssetsContext";
import {
  calculateCurrentBookValue,
  computeCategoryBreakdown,
  computeDashboardSummary,
  computeDepartmentBreakdown,
  computeMonthlyTrends,
  computeStatusBreakdown,
  getWarrantyState,
} from "@/lib/analytics";
import { formatCurrency, formatDate, formatRelativeTime } from "@/lib/utils";

export default function DashboardPage() {
  const { assets, maintenance, activities, loading, addAsset } = useAssets();
  const [addModalOpen, setAddModalOpen] = useState(false);

  const summary = useMemo(
    () => computeDashboardSummary(assets, maintenance),
    [assets, maintenance]
  );
  const categoryData = useMemo(() => computeCategoryBreakdown(assets), [assets]);
  const statusData = useMemo(() => computeStatusBreakdown(assets), [assets]);
  const departmentData = useMemo(
    () => computeDepartmentBreakdown(assets),
    [assets]
  );
  const monthlyTrends = useMemo(
    () => computeMonthlyTrends(assets, maintenance, 12),
    [assets, maintenance]
  );

  const attentionAssets = useMemo(
    () =>
      assets
        .filter((a) => {
          const w = getWarrantyState(a.warrantyExpiry);
          return a.status === "Maintenance" || w === "expiring" || w === "expired";
        })
        .slice(0, 5),
    [assets]
  );

  const topAssets = useMemo(
    () =>
      [...assets]
        .sort((a, b) => b.purchaseCost - a.purchaseCost)
        .slice(0, 6),
    [assets]
  );

  const retainedPct =
    summary.totalPurchaseValue > 0
      ? Math.round((summary.totalCurrentValue / summary.totalPurchaseValue) * 100)
      : 0;

  return (
    <AppShell onQuickAddAsset={() => setAddModalOpen(true)}>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Executive Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Real-time portfolio valuation, asset allocation, depreciation health, and lifecycle alerts.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Link
              href="/analytics"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Deep Analytics
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700"
            >
              + Register Asset
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Portfolio Book Value"
              value={formatCurrency(summary.totalCurrentValue)}
              subtitle={`Cost basis ${formatCurrency(summary.totalPurchaseValue)}`}
              trend={{
                label: `${retainedPct}% retained`,
                positive: retainedPct >= 65,
              }}
              icon={DollarSign}
              accent="indigo"
            />
            <StatCard
              title="Total Tracked Assets"
              value={String(summary.totalAssets)}
              subtitle={`${summary.activeCount + summary.assignedCount} active · ${summary.availableCount} available`}
              trend={{
                label: `${summary.retiredCount} retired`,
                neutral: true,
              }}
              icon={Box}
              accent="sky"
            />
            <StatCard
              title="Fleet Utilization"
              value={`${summary.utilizationRate}%`}
              subtitle="Operational assets deployed"
              trend={{
                label:
                  summary.utilizationRate >= 75 ? "Optimal" : "Spare capacity",
                positive: summary.utilizationRate >= 75,
              }}
              icon={TrendingUp}
              accent="emerald"
            />
            <StatCard
              title="Attention Required"
              value={String(
                summary.maintenanceCount +
                  summary.expiringWarrantyCount +
                  summary.expiredWarrantyCount
              )}
              subtitle={`${summary.openMaintenanceCount} open tickets · ${summary.expiringWarrantyCount} expiring warranties`}
              trend={{
                label: `${formatCurrency(summary.totalMaintenanceSpend)} maint.`,
                positive: summary.maintenanceCount === 0,
              }}
              icon={AlertTriangle}
              accent="amber"
            />
          </div>
        )}

        {/* Primary Charts Row */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs xl:col-span-7 dark:border-slate-800 dark:bg-slate-900/90">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Portfolio Value &amp; Book Value Trend
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  12-month cumulative purchase cost vs. straight-line depreciated value
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                  <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                  Cost Basis
                </span>
                <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  Book Value
                </span>
              </div>
            </div>
            <PortfolioTrendChart data={monthlyTrends} />
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs xl:col-span-5 dark:border-slate-800 dark:bg-slate-900/90">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Allocation by Category
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Capital distribution across asset classes
              </p>
            </div>
            <CategoryDistributionChart data={categoryData} />
          </section>
        </div>

        {/* Secondary Charts Row */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/90">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Asset Lifecycle Status
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Count and book valuation across operational states
                </p>
              </div>
              <Link
                href="/assets"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
              >
                View all →
              </Link>
            </div>
            <StatusDistributionChart data={statusData} />
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/90">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Department Capital Allocation
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Purchase cost vs. current book value by department
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                  <span className="h-2 w-2 rounded-full bg-indigo-500" />
                  Cost
                </span>
                <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                  <span className="h-2 w-2 rounded-full bg-teal-500" />
                  Book
                </span>
              </div>
            </div>
            <DepartmentValueChart data={departmentData} />
          </section>
        </div>

        {/* Bottom Operational Row: Top Assets + Alerts + Recent Activity */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* High-Value Assets Preview */}
          <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs xl:col-span-7 dark:border-slate-800 dark:bg-slate-900/90">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  High-Value Assets
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Top assets ranked by original acquisition cost
                </p>
              </div>
              <Link
                href="/assets"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
              >
                Open inventory →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3">Asset</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Book / Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {topAssets.map((asset) => {
                    const book = calculateCurrentBookValue(asset);
                    return (
                      <tr
                        key={asset.id}
                        className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                      >
                        <td className="px-5 py-3">
                          <Link
                            href={`/assets/${asset.id}`}
                            className="font-medium text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
                          >
                            {asset.name}
                          </Link>
                          <p className="font-mono text-[11px] text-slate-400">
                            {asset.assetTag} · {asset.category}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                          {asset.department}
                        </td>
                        <td className="px-4 py-3">
                          <AssetStatusBadge status={asset.status} />
                        </td>
                        <td className="px-5 py-3 text-right font-mono">
                          <p className="text-xs font-semibold text-slate-900 dark:text-white">
                            {formatCurrency(book)}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            of {formatCurrency(asset.purchaseCost)}
                          </p>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Alerts + Recent Activity */}
          <div className="space-y-6 xl:col-span-5">
            {/* Attention Alerts */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/90">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
                  <ShieldAlert className="h-4.5 w-4.5 text-amber-500" />
                  Maintenance &amp; Warranty Alerts
                </h2>
                <Link
                  href="/maintenance"
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                >
                  Manage →
                </Link>
              </div>
              {attentionAssets.length === 0 ? (
                <div className="flex items-center gap-2.5 rounded-xl bg-emerald-50/70 p-3.5 text-xs text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  All tracked assets are healthy with active warranty coverage.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {attentionAssets.map((asset) => {
                    const wState = getWarrantyState(asset.warrantyExpiry);
                    return (
                      <Link
                        key={asset.id}
                        href={`/assets/${asset.id}`}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/60 px-3.5 py-2.5 transition hover:border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-slate-700"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                            {asset.name}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {asset.status === "Maintenance" ? (
                              <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                                <Wrench className="h-3 w-3" /> In Maintenance
                              </span>
                            ) : wState === "expired" ? (
                              <span className="text-rose-600 dark:text-rose-400">
                                Warranty expired {formatDate(asset.warrantyExpiry)}
                              </span>
                            ) : (
                              <span className="text-amber-600 dark:text-amber-400">
                                Warranty expires {formatDate(asset.warrantyExpiry)}
                              </span>
                            )}
                          </p>
                        </div>
                        <span className="shrink-0 font-mono text-[11px] font-medium text-slate-400">
                          {asset.assetTag}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Activity Feed */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/90">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
                  <Activity className="h-4.5 w-4.5 text-indigo-500" />
                  Recent Activity
                </h2>
                <span className="text-[11px] text-slate-400">Audit Trail</span>
              </div>
              <div className="space-y-3">
                {activities.slice(0, 5).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-3 border-l-2 border-indigo-500/30 pl-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-slate-900 dark:text-slate-100">
                        {item.assetName}
                        {item.assetTag && (
                          <span className="ml-1.5 font-mono text-[10px] text-slate-400">
                            {item.assetTag}
                          </span>
                        )}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {item.details}
                      </p>
                      <p className="mt-0.5 text-[10px] text-slate-400">
                        {item.actor} · {formatRelativeTime(item.timestamp)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>

      <AssetFormModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSubmit={async (data) => {
          await addAsset(data);
        }}
      />
    </AppShell>
  );
}
