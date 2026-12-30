"use client";

import React, { useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { maintenanceInputSchema } from "@/lib/validators/asset";
import {
  MAINTENANCE_PRIORITIES,
  MAINTENANCE_STATUSES,
  type Asset,
  type MaintenanceInput,
} from "@/types/asset";

interface MaintenanceFormModalProps {
  open: boolean;
  onClose: () => void;
  assets: Asset[];
  preselectedAssetId?: string;
  onSubmit: (
    data: MaintenanceInput,
    markAssetInMaintenance: boolean
  ) => Promise<void>;
}

export function MaintenanceFormModal({
  open,
  onClose,
  assets,
  preselectedAssetId,
  onSubmit,
}: MaintenanceFormModalProps) {
  const [assetId, setAssetId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<MaintenanceInput["status"]>("Scheduled");
  const [priority, setPriority] = useState<MaintenanceInput["priority"]>("Medium");
  const [vendor, setVendor] = useState("");
  const [cost, setCost] = useState<number>(0);
  const [scheduledDate, setScheduledDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [markInMaintenance, setMarkInMaintenance] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setAssetId(preselectedAssetId ?? assets[0]?.id ?? "");
    setTitle("");
    setDescription("");
    setStatus("Scheduled");
    setPriority("Medium");
    setVendor("");
    setCost(0);
    setScheduledDate(new Date().toISOString().slice(0, 10));
    setMarkInMaintenance(true);
  }, [open, preselectedAssetId, assets]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const chosen = assets.find((a) => a.id === assetId);
    if (!chosen) {
      setError("Please select a valid asset.");
      return;
    }

    const parsed = maintenanceInputSchema.safeParse({
      assetId: chosen.id,
      assetName: chosen.name,
      assetTag: chosen.assetTag,
      title,
      description,
      status,
      priority,
      vendor,
      cost,
      scheduledDate,
      completedDate: status === "Completed" ? scheduledDate : "",
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check the form fields.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(parsed.data, markInMaintenance);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save maintenance record."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100";
  const labelCls =
    "mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300";

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="Log Maintenance Ticket"
      description="Track repairs, preventive servicing, vendor costs, and SLA schedules."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
            {error}
          </div>
        )}

        <div>
          <label className={labelCls}>Target Asset *</label>
          <select
            value={assetId}
            onChange={(e) => setAssetId(e.target.value)}
            className={inputCls}
          >
            {assets.map((a) => (
              <option key={a.id} value={a.id}>
                {a.assetTag} — {a.name} ({a.status})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelCls}>Service / Issue Title *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Replace battery module & run diagnostics"
            className={inputCls}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className={labelCls}>Status</label>
            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as MaintenanceInput["status"])
              }
              className={inputCls}
            >
              {MAINTENANCE_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Priority</label>
            <select
              value={priority}
              onChange={(e) =>
                setPriority(e.target.value as MaintenanceInput["priority"])
              }
              className={inputCls}
            >
              {MAINTENANCE_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Scheduled Date *</label>
            <input
              type="date"
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Vendor / Technician *</label>
            <input
              type="text"
              value={vendor}
              onChange={(e) => setVendor(e.target.value)}
              placeholder="e.g. Apple Enterprise Support"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Estimated Cost ($)</label>
            <input
              type="number"
              min={0}
              step="any"
              value={cost}
              onChange={(e) => setCost(Number(e.target.value))}
              className={`${inputCls} font-mono`}
            />
          </div>
        </div>

        <div>
          <label className={labelCls}>Details & Resolution Notes</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe parts replaced, ticket reference, or downtime window..."
            className={inputCls}
          />
        </div>

        {status !== "Completed" && (
          <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
            <input
              type="checkbox"
              checked={markInMaintenance}
              onChange={(e) => setMarkInMaintenance(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Automatically set asset status to &ldquo;Maintenance&rdquo;
          </label>
        )}

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {submitting ? "Saving..." : "Create Ticket"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
