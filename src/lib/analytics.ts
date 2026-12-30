import {
  ASSET_CATEGORIES,
  ASSET_STATUSES,
  DEPARTMENTS,
  type Asset,
  type AssetCategory,
  type AssetStatus,
  type CategoryBreakdown,
  type DashboardSummary,
  type DepartmentBreakdown,
  type DepreciationPoint,
  type MaintenanceRecord,
  type MonthlyTrendPoint,
  type StatusBreakdown,
  type WarrantyBucket,
} from "@/types/asset";

export const CATEGORY_COLORS: Record<AssetCategory, string> = {
  Laptops: "#6366f1",
  "Desktops & Workstations": "#8b5cf6",
  "Servers & Infrastructure": "#0ea5e9",
  "Monitors & Displays": "#14b8a6",
  "Mobile Devices": "#10b981",
  Networking: "#f59e0b",
  "Software Licenses": "#ec4899",
  "Office Equipment": "#64748b",
  Vehicles: "#ef4444",
};

export const STATUS_COLORS: Record<AssetStatus, string> = {
  Active: "#10b981",
  Assigned: "#6366f1",
  Available: "#0ea5e9",
  Maintenance: "#f59e0b",
  Retired: "#64748b",
};

/**
 * Straight-line depreciation calculation as of a given reference date.
 */
export function calculateCurrentBookValue(
  asset: Pick<Asset, "purchaseCost" | "salvageValue" | "usefulLifeYears" | "purchaseDate">,
  asOf: Date = new Date()
): number {
  const purchase = new Date(`${asset.purchaseDate}T00:00:00`);
  if (Number.isNaN(purchase.getTime()) || asOf <= purchase) {
    return asset.purchaseCost;
  }

  const salvage = Math.min(asset.salvageValue || 0, asset.purchaseCost);
  const depreciableBase = Math.max(0, asset.purchaseCost - salvage);
  const lifeMs = Math.max(1, asset.usefulLifeYears) * 365.25 * 24 * 60 * 60 * 1000;
  const elapsedMs = asOf.getTime() - purchase.getTime();
  const fraction = Math.min(1, Math.max(0, elapsedMs / lifeMs));

  return Math.round(asset.purchaseCost - depreciableBase * fraction);
}

export function getWarrantyState(
  warrantyExpiry?: string,
  asOf: Date = new Date()
): "none" | "expired" | "expiring" | "valid" {
  if (!warrantyExpiry) return "none";
  const expiry = new Date(`${warrantyExpiry}T23:59:59`);
  if (Number.isNaN(expiry.getTime())) return "none";
  const diffDays = (expiry.getTime() - asOf.getTime()) / (1000 * 60 * 60 * 24);
  if (diffDays < 0) return "expired";
  if (diffDays <= 90) return "expiring";
  return "valid";
}

export function computeDashboardSummary(
  assets: Asset[],
  maintenance: MaintenanceRecord[],
  asOf: Date = new Date()
): DashboardSummary {
  let activeCount = 0;
  let assignedCount = 0;
  let availableCount = 0;
  let maintenanceCount = 0;
  let retiredCount = 0;
  let totalPurchaseValue = 0;
  let totalCurrentValue = 0;
  let expiringWarrantyCount = 0;
  let expiredWarrantyCount = 0;

  for (const asset of assets) {
    if (asset.status === "Active") activeCount++;
    else if (asset.status === "Assigned") assignedCount++;
    else if (asset.status === "Available") availableCount++;
    else if (asset.status === "Maintenance") maintenanceCount++;
    else if (asset.status === "Retired") retiredCount++;

    totalPurchaseValue += asset.purchaseCost;
    totalCurrentValue += calculateCurrentBookValue(asset, asOf);

    const warrantyState = getWarrantyState(asset.warrantyExpiry, asOf);
    if (warrantyState === "expiring") expiringWarrantyCount++;
    if (warrantyState === "expired") expiredWarrantyCount++;
  }

  const operationalAssets = assets.length - retiredCount;
  const utilizedAssets = activeCount + assignedCount;
  const utilizationRate =
    operationalAssets > 0
      ? Math.round((utilizedAssets / operationalAssets) * 100)
      : 0;

  const totalMaintenanceSpend = maintenance.reduce((acc, m) => acc + (m.cost || 0), 0);
  const openMaintenanceCount = maintenance.filter(
    (m) => m.status === "Scheduled" || m.status === "In Progress"
  ).length;

  return {
    totalAssets: assets.length,
    activeCount,
    assignedCount,
    availableCount,
    maintenanceCount,
    retiredCount,
    totalPurchaseValue,
    totalCurrentValue,
    totalDepreciation: Math.max(0, totalPurchaseValue - totalCurrentValue),
    utilizationRate,
    expiringWarrantyCount,
    expiredWarrantyCount,
    totalMaintenanceSpend,
    openMaintenanceCount,
  };
}

export function computeCategoryBreakdown(
  assets: Asset[],
  asOf: Date = new Date()
): CategoryBreakdown[] {
  const map = new Map<AssetCategory, CategoryBreakdown>();

  for (const cat of ASSET_CATEGORIES) {
    map.set(cat, {
      category: cat,
      count: 0,
      purchaseValue: 0,
      currentValue: 0,
      color: CATEGORY_COLORS[cat],
    });
  }

  for (const asset of assets) {
    const entry = map.get(asset.category);
    if (!entry) continue;
    entry.count += 1;
    entry.purchaseValue += asset.purchaseCost;
    entry.currentValue += calculateCurrentBookValue(asset, asOf);
  }

  return Array.from(map.values())
    .filter((item) => item.count > 0)
    .sort((a, b) => b.purchaseValue - a.purchaseValue);
}

export function computeStatusBreakdown(
  assets: Asset[],
  asOf: Date = new Date()
): StatusBreakdown[] {
  return ASSET_STATUSES.map((status) => {
    const matching = assets.filter((a) => a.status === status);
    return {
      status,
      count: matching.length,
      value: matching.reduce(
        (sum, item) => sum + calculateCurrentBookValue(item, asOf),
        0
      ),
      color: STATUS_COLORS[status],
    };
  });
}

export function computeDepartmentBreakdown(
  assets: Asset[],
  asOf: Date = new Date()
): DepartmentBreakdown[] {
  return DEPARTMENTS.map((department) => {
    const matching = assets.filter((a) => a.department === department);
    return {
      department,
      count: matching.length,
      purchaseValue: matching.reduce((sum, a) => sum + a.purchaseCost, 0),
      currentValue: matching.reduce(
        (sum, a) => sum + calculateCurrentBookValue(a, asOf),
        0
      ),
    };
  })
    .filter((d) => d.count > 0)
    .sort((a, b) => b.purchaseValue - a.purchaseValue);
}

export function computeMonthlyTrends(
  assets: Asset[],
  maintenance: MaintenanceRecord[],
  monthsCount = 12,
  asOf: Date = new Date()
): MonthlyTrendPoint[] {
  const points: MonthlyTrendPoint[] = [];

  for (let i = monthsCount - 1; i >= 0; i--) {
    const monthEnd = new Date(asOf.getFullYear(), asOf.getMonth() - i + 1, 0, 23, 59, 59);
    const monthStart = new Date(asOf.getFullYear(), asOf.getMonth() - i, 1, 0, 0, 0);
    const monthKey = `${monthStart.getFullYear()}-${String(monthStart.getMonth() + 1).padStart(2, "0")}`;
    const label = new Intl.DateTimeFormat("en-US", {
      month: "short",
      year: "2-digit",
    }).format(monthStart);

    const ownedByMonthEnd = assets.filter((a) => {
      const p = new Date(`${a.purchaseDate}T00:00:00`);
      return !Number.isNaN(p.getTime()) && p <= monthEnd;
    });

    const acquiredInMonth = assets.filter((a) => {
      const p = new Date(`${a.purchaseDate}T00:00:00`);
      return !Number.isNaN(p.getTime()) && p >= monthStart && p <= monthEnd;
    });

    const maintInMonth = maintenance.filter((m) => {
      const d = new Date(`${m.scheduledDate}T00:00:00`);
      return !Number.isNaN(d.getTime()) && d >= monthStart && d <= monthEnd;
    });

    const totalValue = ownedByMonthEnd.reduce((sum, a) => sum + a.purchaseCost, 0);
    const bookValue = ownedByMonthEnd.reduce(
      (sum, a) => sum + calculateCurrentBookValue(a, monthEnd),
      0
    );
    const acquisitionSpend = acquiredInMonth.reduce((sum, a) => sum + a.purchaseCost, 0);
    const maintenanceCost = maintInMonth.reduce((sum, m) => sum + (m.cost || 0), 0);

    points.push({
      month: monthKey,
      label,
      totalValue,
      bookValue,
      acquisitions: acquiredInMonth.length,
      acquisitionSpend,
      maintenanceCost,
    });
  }

  return points;
}

export function computeAssetDepreciationCurve(asset: Asset): DepreciationPoint[] {
  const purchase = new Date(`${asset.purchaseDate}T00:00:00`);
  const startYear = Number.isNaN(purchase.getTime())
    ? new Date().getFullYear()
    : purchase.getFullYear();

  const points: DepreciationPoint[] = [];
  for (let yr = 0; yr <= asset.usefulLifeYears; yr++) {
    const checkDate = new Date(
      startYear + yr,
      purchase.getMonth(),
      purchase.getDate()
    );
    const bookValue =
      yr === 0
        ? asset.purchaseCost
        : calculateCurrentBookValue(asset, checkDate);
    points.push({
      year: String(startYear + yr),
      label: yr === 0 ? `Y0 (${startYear})` : `Y${yr} (${startYear + yr})`,
      bookValue,
      accumulatedDepreciation: Math.max(0, asset.purchaseCost - bookValue),
    });
  }
  return points;
}

export function computePortfolioForecast(
  assets: Asset[],
  yearsAhead = 4,
  asOf: Date = new Date()
): DepreciationPoint[] {
  const points: DepreciationPoint[] = [];
  const totalPurchase = assets.reduce((sum, a) => sum + a.purchaseCost, 0);

  for (let yr = 0; yr <= yearsAhead; yr++) {
    const targetDate = new Date(
      asOf.getFullYear() + yr,
      asOf.getMonth(),
      asOf.getDate()
    );
    const bookValue = assets.reduce(
      (sum, a) => sum + calculateCurrentBookValue(a, targetDate),
      0
    );
    points.push({
      year: String(targetDate.getFullYear()),
      label: yr === 0 ? "Current" : `+${yr} Yr (${targetDate.getFullYear()})`,
      bookValue,
      accumulatedDepreciation: Math.max(0, totalPurchase - bookValue),
    });
  }

  return points;
}

export function computeWarrantyTimeline(
  assets: Asset[],
  asOf: Date = new Date()
): WarrantyBucket[] {
  const buckets: WarrantyBucket[] = [];
  const baseYear = asOf.getFullYear();
  const baseQuarter = Math.floor(asOf.getMonth() / 3);

  for (let offset = 0; offset < 6; offset++) {
    const totalQ = baseQuarter + offset;
    const year = baseYear + Math.floor(totalQ / 4);
    const q = (totalQ % 4) + 1;
    const startMonth = (q - 1) * 3;
    const qStart = new Date(year, startMonth, 1);
    const qEnd = new Date(year, startMonth + 3, 0, 23, 59, 59);

    const expiring = assets.filter((a) => {
      if (!a.warrantyExpiry) return false;
      const exp = new Date(`${a.warrantyExpiry}T00:00:00`);
      return !Number.isNaN(exp.getTime()) && exp >= qStart && exp <= qEnd;
    });

    buckets.push({
      quarter: `Q${q} ${String(year).slice(-2)}`,
      count: expiring.length,
      value: expiring.reduce((sum, a) => sum + a.purchaseCost, 0),
    });
  }

  return buckets;
}
