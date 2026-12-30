"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  DollarSign,
  Plus,
  ShieldAlert,
  Trash2,
  Wrench,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { StatCard } from "@/components/ui/StatCard";
import {
  MaintenanceStatusBadge,
  PriorityBadge,
} from "@/components/ui/StatusBadge";
import { MaintenanceFormModal } from "@/components/maintenance/MaintenanceFormModal";
import { useAssets } from "@/context/AssetsContext";
import { getWarrantyState } from "@/lib/analytics";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { MaintenanceStatus } from "@/types/asset";

export default function MaintenancePage() {
  const {
    assets,
    maintenance,
    addMaintenance,
    updateMaintenance,
    deleteMaintenance,
    updateAsset,
  } = useAssets();

  const [statusFilter, setStatusFilter] = useState<"ALL" | MaintenanceStatus>(
    "ALL"
  );
  const [modalOpen, setModalOpen] = useState(false);

  const filteredTickets = useMemo(() => {
    if (statusFilter === "ALL") return maintenance;
    return maintenance.filter((m) => m.status === statusFilter);
  }, [maintenance, statusFilter]);

  const warrantyAlerts = useMemo(
    () =>
      assets
        .filter((a) => {
          const state = getWarrantyState(a.warrantyExpiry);
          return state === "expiring" || state === "expired";
        })
        .sort((a, b) =>
          (a.warrantyExpiry ?? "").localeCompare(b.warrantyExpiry ?? "")
        ),
    [assets]
  );

  const openTickets = maintenance.filter(
    (m) => m.status === "Scheduled" || m.status === "In Progress"
  ).length;
  const completedTickets = maintenance.filter(
    (m) => m.status === "Completed"
  ).length;
  const totalCost = maintenance.reduce((sum, m) => sum + (m.cost || 0), 0);

  const handleMarkCompleted = async (
    recordId: string,
    assetId: string
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    await updateMaintenance(recordId, {
      status: "Completed",
      completedDate: today,
    });
    const asset = assets.find((a) => a.id === assetId);
    if (asset && asset.status === "Maintenance") {
      await updateAsset(assetId, { status: "Active" });
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Maintenance &amp; Warranty Tracker
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Schedule preventive servicing, monitor vendor repairs, and stay ahead of warranty expirations.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Log Maintenance
          </button>
        </div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Open Tickets"
            value={String(openTickets)}
            subtitle="Scheduled or in progress"
            icon={Clock}
            accent="amber"
          />
          <StatCard
            title="Completed Services"
            value={String(completedTickets)}
            subtitle="Resolved maintenance records"
            icon={CheckCircle2}
            accent="emerald"
          />
          <StatCard
            title="Total Maintenance Spend"
            value={formatCurrency(totalCost)}
            subtitle="Across all recorded service tickets"
            icon={DollarSign}
            accent="indigo"
          />
          <StatCard
            title="Warranty Alerts"
            value={String(warrantyAlerts.length)}
            subtitle="Expired or expiring within 90 days"
            icon={ShieldAlert}
            accent="rose"
          />
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Maintenance Tickets */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs xl:col-span-8 dark:border-slate-800 dark:bg-slate-900/90">
            <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
                <Wrench className="h-4.5 w-4.5 text-indigo-500" />
                Service Tickets
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {(
                  ["ALL", "Scheduled", "In Progress", "Completed", "Cancelled"] as const
                ).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                      statusFilter === st
                        ? "bg-indigo-600 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                    }`}
                  >
                    {st === "ALL" ? "All" : st}
                  </button>
                ))}
              </div>
            </div>

            {filteredTickets.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 py-12 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                No maintenance tickets match the selected filter.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredTickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200/70 bg-slate-50/50 p-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-800/40"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                          {ticket.title}
                        </h3>
                        <MaintenanceStatusBadge status={ticket.status} />
                        <PriorityBadge priority={ticket.priority} />
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        <Link
                          href={`/assets/${ticket.assetId}`}
                          className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                        >
                          {ticket.assetTag} · {ticket.assetName}
                        </Link>
                      </p>
                      {ticket.description && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {ticket.description}
                        </p>
                      )}
                      <p className="text-[11px] text-slate-400">
                        Vendor: {ticket.vendor} · Scheduled:{" "}
                        {formatDate(ticket.scheduledDate)}
                        {ticket.completedDate &&
                          ` · Completed: ${formatDate(ticket.completedDate)}`}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                        {formatCurrency(ticket.cost)}
                      </span>
                      {(ticket.status === "Scheduled" ||
                        ticket.status === "In Progress") && (
                        <button
                          type="button"
                          onClick={() =>
                            handleMarkCompleted(ticket.id, ticket.assetId)
                          }
                          className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                        >
                          Complete
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => deleteMaintenance(ticket.id)}
                        title="Delete ticket"
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Expiring Warranties Watchlist */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs xl:col-span-4 dark:border-slate-800 dark:bg-slate-900/90">
            <h2 className="mb-1 flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
              <ShieldAlert className="h-4.5 w-4.5 text-amber-500" />
              Warranty Watchlist
            </h2>
            <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
              Assets with expired or expiring (&le; 90 days) manufacturer coverage
            </p>

            {warrantyAlerts.length === 0 ? (
              <div className="rounded-xl bg-emerald-50/70 p-4 text-xs text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                No expiring or expired warranties detected.
              </div>
            ) : (
              <div className="space-y-2.5">
                {warrantyAlerts.map((asset) => {
                  const st = getWarrantyState(asset.warrantyExpiry);
                  return (
                    <Link
                      key={asset.id}
                      href={`/assets/${asset.id}`}
                      className="block rounded-xl border border-slate-100 bg-slate-50/70 p-3 transition hover:border-slate-200 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-slate-700"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-slate-900 dark:text-white">
                          {asset.name}
                        </p>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            st === "expired"
                              ? "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                              : "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
                          }`}
                        >
                          {st === "expired" ? "Expired" : "Expiring"}
                        </span>
                      </div>
                      <p className="mt-1 font-mono text-[11px] text-slate-400">
                        {asset.assetTag} · {formatCurrency(asset.purchaseCost)}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                        Coverage ends: {formatDate(asset.warrantyExpiry)}
                      </p>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>

      <MaintenanceFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        assets={assets}
        onSubmit={async (data, mark) => {
          await addMaintenance(data, mark);
        }}
      />
    </AppShell>
  );
}
