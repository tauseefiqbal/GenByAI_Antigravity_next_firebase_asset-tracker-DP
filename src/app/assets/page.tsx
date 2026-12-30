"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowUpDown,
  Download,
  Edit3,
  Eye,
  Filter,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { AssetStatusBadge, ConditionBadge } from "@/components/ui/StatusBadge";
import { AssetFormModal } from "@/components/assets/AssetFormModal";
import { useAssets } from "@/context/AssetsContext";
import { calculateCurrentBookValue } from "@/lib/analytics";
import { exportToCsv, formatCurrency, formatDate } from "@/lib/utils";
import {
  ASSET_CATEGORIES,
  ASSET_STATUSES,
  DEPARTMENTS,
  type Asset,
} from "@/types/asset";

type SortField = "name" | "assetTag" | "purchaseCost" | "bookValue" | "purchaseDate";

function AssetsInventoryContent() {
  const searchParams = useSearchParams();
  const { assets, addAsset, updateAsset, deleteAsset } = useAssets();

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [departmentFilter, setDepartmentFilter] = useState("ALL");
  const [sortField, setSortField] = useState<SortField>("purchaseDate");
  const [sortAsc, setSortAsc] = useState(false);

  const [modalOpen, setModalOpen] = useState(searchParams.get("new") === "1");
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    const q = searchParams.get("q");
    if (q !== null) setQuery(q);
    if (searchParams.get("new") === "1") {
      setEditingAsset(null);
      setModalOpen(true);
    }
  }, [searchParams]);

  const filtered = useMemo(() => {
    const lower = query.trim().toLowerCase();
    const list = assets.filter((asset) => {
      if (categoryFilter !== "ALL" && asset.category !== categoryFilter) {
        return false;
      }
      if (statusFilter !== "ALL" && asset.status !== statusFilter) {
        return false;
      }
      if (departmentFilter !== "ALL" && asset.department !== departmentFilter) {
        return false;
      }
      if (!lower) return true;
      return (
        asset.name.toLowerCase().includes(lower) ||
        asset.assetTag.toLowerCase().includes(lower) ||
        asset.serialNumber.toLowerCase().includes(lower) ||
        asset.assignedTo.toLowerCase().includes(lower) ||
        asset.location.toLowerCase().includes(lower) ||
        asset.manufacturer.toLowerCase().includes(lower)
      );
    });

    return list.sort((a, b) => {
      let cmp = 0;
      if (sortField === "name") cmp = a.name.localeCompare(b.name);
      else if (sortField === "assetTag") cmp = a.assetTag.localeCompare(b.assetTag);
      else if (sortField === "purchaseCost") cmp = a.purchaseCost - b.purchaseCost;
      else if (sortField === "bookValue")
        cmp = calculateCurrentBookValue(a) - calculateCurrentBookValue(b);
      else cmp = a.purchaseDate.localeCompare(b.purchaseDate);
      return sortAsc ? cmp : -cmp;
    });
  }, [
    assets,
    query,
    categoryFilter,
    statusFilter,
    departmentFilter,
    sortField,
    sortAsc,
  ]);

  const filteredValue = useMemo(
    () => filtered.reduce((sum, a) => sum + calculateCurrentBookValue(a), 0),
    [filtered]
  );

  const hasActiveFilters =
    query !== "" ||
    categoryFilter !== "ALL" ||
    statusFilter !== "ALL" ||
    departmentFilter !== "ALL";

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  const handleExportCsv = () => {
    exportToCsv(
      `assetpulse-inventory-${new Date().toISOString().slice(0, 10)}.csv`,
      filtered.map((a) => ({
        assetTag: a.assetTag,
        name: a.name,
        category: a.category,
        status: a.status,
        condition: a.condition,
        manufacturer: a.manufacturer,
        model: a.model,
        serialNumber: a.serialNumber,
        department: a.department,
        assignedTo: a.assignedTo,
        location: a.location,
        purchaseDate: a.purchaseDate,
        purchaseCost: a.purchaseCost,
        currentBookValue: calculateCurrentBookValue(a),
        warrantyExpiry: a.warrantyExpiry ?? "",
      })),
      [
        { key: "assetTag", label: "Asset Tag" },
        { key: "name", label: "Asset Name" },
        { key: "category", label: "Category" },
        { key: "status", label: "Status" },
        { key: "condition", label: "Condition" },
        { key: "manufacturer", label: "Manufacturer" },
        { key: "model", label: "Model" },
        { key: "serialNumber", label: "Serial Number" },
        { key: "department", label: "Department" },
        { key: "assignedTo", label: "Assigned To" },
        { key: "location", label: "Location" },
        { key: "purchaseDate", label: "Purchase Date" },
        { key: "purchaseCost", label: "Purchase Cost" },
        { key: "currentBookValue", label: "Current Book Value" },
        { key: "warrantyExpiry", label: "Warranty Expiry" },
      ]
    );
  };

  const openCreateModal = () => {
    setEditingAsset(null);
    setModalOpen(true);
  };

  const openEditModal = (asset: Asset) => {
    setEditingAsset(asset);
    setModalOpen(true);
  };

  return (
    <AppShell onQuickAddAsset={openCreateModal}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Asset Inventory
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Showing <span className="font-semibold text-slate-700 dark:text-slate-200">{filtered.length}</span> of{" "}
              {assets.length} assets · Filtered book value{" "}
              <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                {formatCurrency(filteredValue)}
              </span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Add Asset
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900/90">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-4">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by name, tag, serial, assignee..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="ALL">All Categories</option>
                {ASSET_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="ALL">All Statuses</option>
                {ASSET_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3 flex gap-2">
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="ALL">All Departments</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setCategoryFilter("ALL");
                    setStatusFilter("ALL");
                    setDepartmentFilter("ALL");
                  }}
                  title="Clear filters"
                  className="inline-flex shrink-0 items-center justify-center rounded-xl border border-slate-200 px-3 text-slate-500 hover:bg-slate-50 hover:text-slate-800 dark:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900/90">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
                <Filter className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-sm font-semibold text-slate-900 dark:text-white">
                No matching assets found
              </h3>
              <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
                Try adjusting your search query or clearing active category/status filters, or register a new asset.
              </p>
              <button
                type="button"
                onClick={openCreateModal}
                className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Register Asset
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => toggleSort("name")}
                        className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                      >
                        Asset / Tag
                        <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Status &amp; Cond.</th>
                    <th className="px-4 py-3.5">Assignee &amp; Dept</th>
                    <th className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => toggleSort("purchaseDate")}
                        className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                      >
                        Purchased
                        <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort("bookValue")}
                        className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                      >
                        Book / Cost
                        <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {filtered.map((asset) => {
                    const bookValue = calculateCurrentBookValue(asset);
                    const isDeleting = confirmDeleteId === asset.id;
                    return (
                      <tr
                        key={asset.id}
                        className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                      >
                        <td className="px-5 py-3.5">
                          <Link
                            href={`/assets/${asset.id}`}
                            className="font-semibold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
                          >
                            {asset.name}
                          </Link>
                          <div className="mt-0.5 flex items-center gap-2 font-mono text-[11px] text-slate-400">
                            <span>{asset.assetTag}</span>
                            <span>·</span>
                            <span>{asset.serialNumber}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                          {asset.category}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <AssetStatusBadge status={asset.status} />
                            <ConditionBadge condition={asset.condition} />
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                            {asset.assignedTo}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {asset.department} · {asset.location}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                          {formatDate(asset.purchaseDate)}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono">
                          <p className="text-xs font-semibold text-slate-900 dark:text-white">
                            {formatCurrency(bookValue)}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            Cost {formatCurrency(asset.purchaseCost)}
                          </p>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          {isDeleting ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={async () => {
                                  await deleteAsset(asset.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-300"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1">
                              <Link
                                href={`/assets/${asset.id}`}
                                title="View lifecycle details"
                                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
                              >
                                <Eye className="h-4 w-4" />
                              </Link>
                              <button
                                type="button"
                                onClick={() => openEditModal(asset)}
                                title="Edit asset"
                                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(asset.id)}
                                title="Delete asset"
                                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <AssetFormModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingAsset(null);
        }}
        initialAsset={editingAsset}
        onSubmit={async (data) => {
          if (editingAsset) {
            await updateAsset(editingAsset.id, data);
          } else {
            await addAsset(data);
          }
        }}
      />
    </AppShell>
  );
}

export default function AssetsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500 dark:bg-[#090d16]">
          Loading inventory...
        </div>
      }
    >
      <AssetsInventoryContent />
    </Suspense>
  );
}
