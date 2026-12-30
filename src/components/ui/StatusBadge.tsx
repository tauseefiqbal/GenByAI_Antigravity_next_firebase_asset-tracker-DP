"use client";

import React from "react";
import { cn } from "@/lib/utils";
import type {
  AssetCondition,
  AssetStatus,
  MaintenancePriority,
  MaintenanceStatus,
} from "@/types/asset";

const STATUS_STYLES: Record<AssetStatus, string> = {
  Active:
    "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/25",
  Assigned:
    "bg-indigo-50 text-indigo-700 ring-indigo-600/20 dark:bg-indigo-500/10 dark:text-indigo-400 dark:ring-indigo-500/25",
  Available:
    "bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-500/10 dark:text-sky-400 dark:ring-sky-500/25",
  Maintenance:
    "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-500/25",
  Retired:
    "bg-slate-100 text-slate-600 ring-slate-500/20 dark:bg-slate-700/40 dark:text-slate-400 dark:ring-slate-600/40",
};

const STATUS_DOTS: Record<AssetStatus, string> = {
  Active: "bg-emerald-500",
  Assigned: "bg-indigo-500",
  Available: "bg-sky-500",
  Maintenance: "bg-amber-500",
  Retired: "bg-slate-400",
};

export function AssetStatusBadge({
  status,
  className,
}: {
  status: AssetStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
        STATUS_STYLES[status],
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", STATUS_DOTS[status])} />
      {status}
    </span>
  );
}

const CONDITION_STYLES: Record<AssetCondition, string> = {
  New: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
  Excellent: "bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-400",
  Good: "bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-400",
  Fair: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
  Poor: "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400",
};

export function ConditionBadge({ condition }: { condition: AssetCondition }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium",
        CONDITION_STYLES[condition]
      )}
    >
      {condition}
    </span>
  );
}

const MAINT_STATUS_STYLES: Record<MaintenanceStatus, string> = {
  Scheduled:
    "bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-500/10 dark:text-sky-400",
  "In Progress":
    "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-400",
  Completed:
    "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-400",
  Cancelled:
    "bg-slate-100 text-slate-600 ring-slate-500/20 dark:bg-slate-700/40 dark:text-slate-400",
};

export function MaintenanceStatusBadge({
  status,
}: {
  status: MaintenanceStatus;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
        MAINT_STATUS_STYLES[status]
      )}
    >
      {status}
    </span>
  );
}

const PRIORITY_STYLES: Record<MaintenancePriority, string> = {
  Low: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  Medium: "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400",
  High: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
  Critical: "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400",
};

export function PriorityBadge({ priority }: { priority: MaintenancePriority }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold",
        PRIORITY_STYLES[priority]
      )}
    >
      {priority}
    </span>
  );
}
