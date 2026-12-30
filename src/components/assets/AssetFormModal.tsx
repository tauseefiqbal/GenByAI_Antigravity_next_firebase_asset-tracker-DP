"use client";

import React, { useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { assetInputSchema } from "@/lib/validators/asset";
import {
  ASSET_CATEGORIES,
  ASSET_CONDITIONS,
  ASSET_STATUSES,
  DEPARTMENTS,
  type Asset,
  type AssetInput,
} from "@/types/asset";

interface AssetFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: AssetInput) => Promise<void>;
  initialAsset?: Asset | null;
}

const DEFAULT_FORM: AssetInput = {
  assetTag: "",
  name: "",
  description: "",
  category: "Laptops",
  status: "Active",
  condition: "New",
  serialNumber: "",
  manufacturer: "",
  model: "",
  department: "Engineering",
  assignedTo: "",
  location: "",
  purchaseDate: new Date().toISOString().slice(0, 10),
  purchaseCost: 0,
  salvageValue: 0,
  usefulLifeYears: 4,
  warrantyExpiry: "",
  notes: "",
};

function generateDefaultTag(): string {
  const randomNum = Math.floor(1020 + Math.random() * 8900);
  return `AST-${randomNum}`;
}

export function AssetFormModal({
  open,
  onClose,
  onSubmit,
  initialAsset,
}: AssetFormModalProps) {
  const [form, setForm] = useState<AssetInput>(DEFAULT_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    if (initialAsset) {
      setForm({
        assetTag: initialAsset.assetTag,
        name: initialAsset.name,
        description: initialAsset.description ?? "",
        category: initialAsset.category,
        status: initialAsset.status,
        condition: initialAsset.condition,
        serialNumber: initialAsset.serialNumber,
        manufacturer: initialAsset.manufacturer,
        model: initialAsset.model,
        department: initialAsset.department,
        assignedTo: initialAsset.assignedTo,
        location: initialAsset.location,
        purchaseDate: initialAsset.purchaseDate,
        purchaseCost: initialAsset.purchaseCost,
        salvageValue: initialAsset.salvageValue,
        usefulLifeYears: initialAsset.usefulLifeYears,
        warrantyExpiry: initialAsset.warrantyExpiry ?? "",
        notes: initialAsset.notes ?? "",
      });
    } else {
      setForm({
        ...DEFAULT_FORM,
        assetTag: generateDefaultTag(),
        purchaseDate: new Date().toISOString().slice(0, 10),
      });
    }
  }, [open, initialAsset]);

  const setField = <K extends keyof AssetInput>(key: K, value: AssetInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = assetInputSchema.safeParse({
      ...form,
      assignedTo: form.assignedTo.trim() || "Unassigned",
    });

    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(parsed.data);
      onClose();
    } catch (err) {
      setErrors({
        form: err instanceof Error ? err.message : "Failed to save asset.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100";
  const labelCls =
    "mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300";

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      title={initialAsset ? `Edit Asset · ${initialAsset.assetTag}` : "Register New Asset"}
      description="All fields are validated with Zod and synced in real time."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {errors.form && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
            {errors.form}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className={labelCls}>Asset Tag *</label>
            <input
              type="text"
              value={form.assetTag}
              onChange={(e) => setField("assetTag", e.target.value)}
              placeholder="AST-1042"
              className={`${inputCls} font-mono`}
            />
            {errors.assetTag && (
              <p className="mt-1 text-xs text-rose-500">{errors.assetTag}</p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label className={labelCls}>Asset Name *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setField("name", e.target.value)}
              placeholder='e.g. MacBook Pro 16" M3 Max'
              className={inputCls}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-rose-500">{errors.name}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className={labelCls}>Category *</label>
            <select
              value={form.category}
              onChange={(e) =>
                setField("category", e.target.value as AssetInput["category"])
              }
              className={inputCls}
            >
              {ASSET_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Status *</label>
            <select
              value={form.status}
              onChange={(e) =>
                setField("status", e.target.value as AssetInput["status"])
              }
              className={inputCls}
            >
              {ASSET_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Condition *</label>
            <select
              value={form.condition}
              onChange={(e) =>
                setField("condition", e.target.value as AssetInput["condition"])
              }
              className={inputCls}
            >
              {ASSET_CONDITIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className={labelCls}>Manufacturer *</label>
            <input
              type="text"
              value={form.manufacturer}
              onChange={(e) => setField("manufacturer", e.target.value)}
              placeholder="Apple, Dell, Cisco..."
              className={inputCls}
            />
            {errors.manufacturer && (
              <p className="mt-1 text-xs text-rose-500">{errors.manufacturer}</p>
            )}
          </div>

          <div>
            <label className={labelCls}>Model *</label>
            <input
              type="text"
              value={form.model}
              onChange={(e) => setField("model", e.target.value)}
              placeholder="PowerEdge R760"
              className={inputCls}
            />
            {errors.model && (
              <p className="mt-1 text-xs text-rose-500">{errors.model}</p>
            )}
          </div>

          <div>
            <label className={labelCls}>Serial Number *</label>
            <input
              type="text"
              value={form.serialNumber}
              onChange={(e) => setField("serialNumber", e.target.value)}
              placeholder="SN-992841A"
              className={`${inputCls} font-mono`}
            />
            {errors.serialNumber && (
              <p className="mt-1 text-xs text-rose-500">{errors.serialNumber}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className={labelCls}>Department *</label>
            <select
              value={form.department}
              onChange={(e) =>
                setField("department", e.target.value as AssetInput["department"])
              }
              className={inputCls}
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Assigned To</label>
            <input
              type="text"
              value={form.assignedTo}
              onChange={(e) => setField("assignedTo", e.target.value)}
              placeholder="Employee or Team name"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Location *</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setField("location", e.target.value)}
              placeholder="Austin HQ — Floor 4"
              className={inputCls}
            />
            {errors.location && (
              <p className="mt-1 text-xs text-rose-500">{errors.location}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 sm:grid-cols-5 dark:border-slate-800 dark:bg-slate-800/40">
          <div>
            <label className={labelCls}>Purchase Date *</label>
            <input
              type="date"
              value={form.purchaseDate}
              onChange={(e) => setField("purchaseDate", e.target.value)}
              className={inputCls}
            />
            {errors.purchaseDate && (
              <p className="mt-1 text-xs text-rose-500">{errors.purchaseDate}</p>
            )}
          </div>

          <div>
            <label className={labelCls}>Purchase Cost ($) *</label>
            <input
              type="number"
              min={0}
              step="any"
              value={form.purchaseCost}
              onChange={(e) => setField("purchaseCost", Number(e.target.value))}
              className={`${inputCls} font-mono`}
            />
            {errors.purchaseCost && (
              <p className="mt-1 text-xs text-rose-500">{errors.purchaseCost}</p>
            )}
          </div>

          <div>
            <label className={labelCls}>Salvage Value ($)</label>
            <input
              type="number"
              min={0}
              step="any"
              value={form.salvageValue}
              onChange={(e) => setField("salvageValue", Number(e.target.value))}
              className={`${inputCls} font-mono`}
            />
          </div>

          <div>
            <label className={labelCls}>Useful Life (Yrs) *</label>
            <input
              type="number"
              min={1}
              max={30}
              value={form.usefulLifeYears}
              onChange={(e) => setField("usefulLifeYears", Number(e.target.value))}
              className={`${inputCls} font-mono`}
            />
          </div>

          <div>
            <label className={labelCls}>Warranty Expiry</label>
            <input
              type="date"
              value={form.warrantyExpiry ?? ""}
              onChange={(e) => setField("warrantyExpiry", e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <label className={labelCls}>Description & Notes</label>
          <textarea
            rows={2}
            value={form.notes ?? ""}
            onChange={(e) => setField("notes", e.target.value)}
            placeholder="Warranty terms, configuration specs, or checkout notes..."
            className={inputCls}
          />
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-50"
          >
            {submitting
              ? "Saving..."
              : initialAsset
                ? "Save Changes"
                : "Register Asset"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
