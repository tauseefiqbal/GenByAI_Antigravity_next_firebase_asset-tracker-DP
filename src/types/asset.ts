export const ASSET_CATEGORIES = [
  "Laptops",
  "Desktops & Workstations",
  "Servers & Infrastructure",
  "Monitors & Displays",
  "Mobile Devices",
  "Networking",
  "Software Licenses",
  "Office Equipment",
  "Vehicles",
] as const;

export type AssetCategory = (typeof ASSET_CATEGORIES)[number];

export const ASSET_STATUSES = [
  "Active",
  "Assigned",
  "Available",
  "Maintenance",
  "Retired",
] as const;

export type AssetStatus = (typeof ASSET_STATUSES)[number];

export const ASSET_CONDITIONS = [
  "New",
  "Excellent",
  "Good",
  "Fair",
  "Poor",
] as const;

export type AssetCondition = (typeof ASSET_CONDITIONS)[number];

export const DEPARTMENTS = [
  "Engineering",
  "Product & Design",
  "IT Operations",
  "Sales & Marketing",
  "Finance & Legal",
  "People & HR",
  "Executive",
  "Facilities",
] as const;

export type Department = (typeof DEPARTMENTS)[number];

export const MAINTENANCE_STATUSES = [
  "Scheduled",
  "In Progress",
  "Completed",
  "Cancelled",
] as const;

export type MaintenanceStatus = (typeof MAINTENANCE_STATUSES)[number];

export const MAINTENANCE_PRIORITIES = [
  "Low",
  "Medium",
  "High",
  "Critical",
] as const;

export type MaintenancePriority = (typeof MAINTENANCE_PRIORITIES)[number];

export interface Asset {
  id: string;
  userId: string;
  assetTag: string;
  name: string;
  description?: string;
  category: AssetCategory;
  status: AssetStatus;
  condition: AssetCondition;
  serialNumber: string;
  manufacturer: string;
  model: string;
  department: Department;
  assignedTo: string;
  location: string;
  purchaseDate: string; // YYYY-MM-DD
  purchaseCost: number;
  salvageValue: number;
  usefulLifeYears: number;
  warrantyExpiry?: string; // YYYY-MM-DD
  notes?: string;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export type AssetInput = Omit<Asset, "id" | "userId" | "createdAt" | "updatedAt">;

export interface MaintenanceRecord {
  id: string;
  userId: string;
  assetId: string;
  assetName: string;
  assetTag: string;
  title: string;
  description?: string;
  status: MaintenanceStatus;
  priority: MaintenancePriority;
  vendor: string;
  cost: number;
  scheduledDate: string; // YYYY-MM-DD
  completedDate?: string; // YYYY-MM-DD
  createdAt: string;
  updatedAt: string;
}

export type MaintenanceInput = Omit<
  MaintenanceRecord,
  "id" | "userId" | "createdAt" | "updatedAt"
>;

export type ActivityAction =
  | "created"
  | "updated"
  | "deleted"
  | "status_changed"
  | "maintenance_logged"
  | "assigned";

export interface ActivityLog {
  id: string;
  userId: string;
  assetId?: string;
  assetTag?: string;
  assetName: string;
  action: ActivityAction;
  details: string;
  actor: string;
  timestamp: string;
}

export interface CategoryBreakdown {
  category: AssetCategory;
  count: number;
  purchaseValue: number;
  currentValue: number;
  color: string;
}

export interface StatusBreakdown {
  status: AssetStatus;
  count: number;
  value: number;
  color: string;
}

export interface DepartmentBreakdown {
  department: Department;
  count: number;
  purchaseValue: number;
  currentValue: number;
}

export interface MonthlyTrendPoint {
  month: string;
  label: string;
  totalValue: number;
  bookValue: number;
  acquisitions: number;
  acquisitionSpend: number;
  maintenanceCost: number;
}

export interface DepreciationPoint {
  year: string;
  label: string;
  bookValue: number;
  accumulatedDepreciation: number;
}

export interface WarrantyBucket {
  quarter: string;
  count: number;
  value: number;
}

export interface DashboardSummary {
  totalAssets: number;
  activeCount: number;
  assignedCount: number;
  availableCount: number;
  maintenanceCount: number;
  retiredCount: number;
  totalPurchaseValue: number;
  totalCurrentValue: number;
  totalDepreciation: number;
  utilizationRate: number;
  expiringWarrantyCount: number;
  expiredWarrantyCount: number;
  totalMaintenanceSpend: number;
  openMaintenanceCount: number;
}
