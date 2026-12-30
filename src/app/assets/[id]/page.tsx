"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Edit3,
  MapPin,
  ShieldCheck,
  Tag,
  Trash2,
  User,
  Wrench,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import {
  AssetStatusBadge,
  ConditionBadge,
  MaintenanceStatusBadge,
  PriorityBadge,
} from "@/components/ui/StatusBadge";
import { DepreciationCurveChart } from "@/components/charts/AnalyticsCharts";
import { AssetFormModal } from "@/components/assets/AssetFormModal";
import { MaintenanceFormModal } from "@/components/maintenance/MaintenanceFormModal";
import { useAssets } from "@/context/AssetsContext";
import {
  calculateCurrentBookValue,
  computeAssetDepreciationCurve,
  getWarrantyState,
} from "@/lib/analytics";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function AssetDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const {
    assets,
    maintenance,
    updateAsset,
    deleteAsset,
    addMaintenance,
  } = useAssets();

  const [editOpen, setEditOpen] = useState(false);
  const [maintOpen, setMaintOpen] = useState(false);

  const asset = useMemo(
    () => assets.find((a) => a.id === params.id),
    [assets, params.id]
  );

  const assetMaintenance = useMemo(
    () => maintenance.filter((m) => m.assetId === params.id),
    [maintenance, params.id]
  );

  if (!asset) {
    return (
      <AppShell>
        <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
          <h1 className="text-lg font-semibold text-slate-900 dark:text-white">
            Asset Not Found
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            The requested asset record does not exist or may have been removed.
          </p>
          <Link
            href="/assets"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Inventory
          </Link>
        </div>
      </AppShell>
    );
  }

  const currentBookValue = calculateCurrentBookValue(asset);
  const depreciationTotal = Math.max(0, asset.purchaseCost - currentBookValue);
  const depreciationPct =
    asset.purchaseCost > 0
      ? Math.round((depreciationTotal / asset.purchaseCost) * 100)
      : 0;
  const curveData = computeAssetDepreciationCurve(asset);
  const warrantyState = getWarrantyState(asset.warrantyExpiry);
  const totalMaintCost = assetMaintenance.reduce((sum, m) => sum + m.cost, 0);

  const handleDelete = async () => {
    await deleteAsset(asset.id);
    router.push("/assets");
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Back Breadcrumb & Actions */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Link
              href="/assets"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Asset Inventory
            </Link>
            <div className="mt-2 flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {asset.name}
              </h1>
              <AssetStatusBadge status={asset.status} />
              <ConditionBadge condition={asset.condition} />
            </div>
            <p className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
              {asset.assetTag} · S/N {asset.serialNumber} · {asset.manufacturer}{" "}
              {asset.model}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMaintOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300"
            >
              <Wrench className="h-3.5 w-3.5" />
              Log Maintenance
            </button>
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Edit Asset
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 dark:border-rose-500/30 dark:bg-slate-900 dark:text-rose-400 dark:hover:bg-rose-500/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          </div>
        </div>

        {/* Financial KPIs */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/90">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Original Cost
            </p>
            <p className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-white">
              {formatCurrency(asset.purchaseCost)}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              Purchased {formatDate(asset.purchaseDate)}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/90">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Current Book Value
            </p>
            <p className="mt-1 font-mono text-xl font-bold text-indigo-600 dark:text-indigo-400">
              {formatCurrency(currentBookValue)}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              Salvage floor: {formatCurrency(asset.salvageValue)}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/90">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Accumulated Depreciation
            </p>
            <p className="mt-1 font-mono text-xl font-bold text-rose-600 dark:text-rose-400">
              {formatCurrency(depreciationTotal)}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              {depreciationPct}% over {asset.usefulLifeYears}-yr useful life
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/90">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Lifetime Maintenance
            </p>
            <p className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-white">
              {formatCurrency(totalMaintCost)}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              {assetMaintenance.length} service record(s)
            </p>
          </div>
        </div>

        {/* Depreciation Curve + Metadata Grid */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs xl:col-span-7 dark:border-slate-800 dark:bg-slate-900/90">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Straight-Line Depreciation Schedule
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Projected book value trajectory across the {asset.usefulLifeYears}-year useful lifecycle
              </p>
            </div>
            <DepreciationCurveChart data={curveData} height={290} />
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs xl:col-span-5 dark:border-slate-800 dark:bg-slate-900/90">
            <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-white">
              Specifications &amp; Ownership
            </h2>
            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800">
                <dt className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <Tag className="h-3.5 w-3.5" /> Category
                </dt>
                <dd className="font-medium text-slate-900 dark:text-white">
                  {asset.category}
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800">
                <dt className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <User className="h-3.5 w-3.5" /> Assigned To
                </dt>
                <dd className="font-medium text-slate-900 dark:text-white">
                  {asset.assignedTo} ({asset.department})
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800">
                <dt className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <MapPin className="h-3.5 w-3.5" /> Location
                </dt>
                <dd className="font-medium text-slate-900 dark:text-white">
                  {asset.location}
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800">
                <dt className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <ShieldCheck className="h-3.5 w-3.5" /> Warranty Coverage
                </dt>
                <dd className="text-right">
                  <span className="font-medium text-slate-900 dark:text-white">
                    {formatDate(asset.warrantyExpiry)}
                  </span>
                  <span
                    className={`ml-2 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      warrantyState === "valid"
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                        : warrantyState === "expiring"
                          ? "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400"
                          : warrantyState === "expired"
                            ? "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400"
                            : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    {warrantyState === "valid"
                      ? "Active"
                      : warrantyState === "expiring"
                        ? "Expiring Soon"
                        : warrantyState === "expired"
                          ? "Expired"
                          : "None"}
                  </span>
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800">
                <dt className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <Calendar className="h-3.5 w-3.5" /> Last Updated
                </dt>
                <dd className="text-xs text-slate-600 dark:text-slate-300">
                  {formatDate(asset.updatedAt)}
                </dd>
              </div>
            </dl>

            {(asset.description || asset.notes) && (
              <div className="mt-4 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
                {asset.description && (
                  <p className="font-medium text-slate-800 dark:text-slate-200">
                    {asset.description}
                  </p>
                )}
                {asset.notes && <p className="mt-1">{asset.notes}</p>}
              </div>
            )}
          </section>
        </div>

        {/* Maintenance History for this Asset */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/90">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Service &amp; Maintenance Log
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                All repairs, firmware upgrades, and inspections linked to {asset.assetTag}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMaintOpen(true)}
              className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700"
            >
              + New Ticket
            </button>
          </div>

          {assetMaintenance.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              No maintenance tickets recorded for this asset yet.
            </p>
          ) : (
            <div className="space-y-3">
              {assetMaintenance.map((rec) => (
                <div
                  key={rec.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {rec.title}
                      </p>
                      <MaintenanceStatusBadge status={rec.status} />
                      <PriorityBadge priority={rec.priority} />
                    </div>
                    {rec.description && (
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {rec.description}
                      </p>
                    )}
                    <p className="mt-1 text-[11px] text-slate-400">
                      Vendor: {rec.vendor} · Scheduled: {formatDate(rec.scheduledDate)}
                      {rec.completedDate &&
                        ` · Completed: ${formatDate(rec.completedDate)}`}
                    </p>
                  </div>
                  <div className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                    {formatCurrency(rec.cost)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <AssetFormModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        initialAsset={asset}
        onSubmit={async (data) => {
          await updateAsset(asset.id, data);
        }}
      />

      <MaintenanceFormModal
        open={maintOpen}
        onClose={() => setMaintOpen(false)}
        assets={assets}
        preselectedAssetId={asset.id}
        onSubmit={async (data, mark) => {
          await addMaintenance(data, mark);
        }}
      />
    </AppShell>
  );
}
