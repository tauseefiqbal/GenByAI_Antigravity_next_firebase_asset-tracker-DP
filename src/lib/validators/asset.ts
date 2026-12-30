import { z } from "zod";
import {
  ASSET_CATEGORIES,
  ASSET_CONDITIONS,
  ASSET_STATUSES,
  DEPARTMENTS,
  MAINTENANCE_PRIORITIES,
  MAINTENANCE_STATUSES,
} from "@/types/asset";

export const assetInputSchema = z.object({
  assetTag: z
    .string()
    .trim()
    .min(2, "Asset tag must be at least 2 characters")
    .max(40, "Asset tag must be at most 40 characters"),
  name: z
    .string()
    .trim()
    .min(2, "Asset name must be at least 2 characters")
    .max(160, "Asset name must be at most 160 characters"),
  description: z.string().trim().max(1000).optional().default(""),
  category: z.enum(ASSET_CATEGORIES),
  status: z.enum(ASSET_STATUSES),
  condition: z.enum(ASSET_CONDITIONS),
  serialNumber: z
    .string()
    .trim()
    .min(1, "Serial number is required")
    .max(100),
  manufacturer: z.string().trim().min(1, "Manufacturer is required").max(100),
  model: z.string().trim().min(1, "Model is required").max(120),
  department: z.enum(DEPARTMENTS),
  assignedTo: z.string().trim().max(120).optional().default("Unassigned"),
  location: z.string().trim().min(1, "Location is required").max(120),
  purchaseDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Purchase date must be YYYY-MM-DD"),
  purchaseCost: z.coerce
    .number()
    .min(0, "Purchase cost cannot be negative")
    .max(100_000_000, "Purchase cost exceeds maximum"),
  salvageValue: z.coerce
    .number()
    .min(0, "Salvage value cannot be negative")
    .max(100_000_000)
    .optional()
    .default(0),
  usefulLifeYears: z.coerce
    .number()
    .int("Useful life must be a whole number of years")
    .min(1, "Minimum useful life is 1 year")
    .max(30, "Maximum useful life is 30 years"),
  warrantyExpiry: z
    .string()
    .regex(/^(\d{4}-\d{2}-\d{2})?$/, "Warranty expiry must be YYYY-MM-DD")
    .optional()
    .default(""),
  notes: z.string().trim().max(2000).optional().default(""),
});

export const assetUpdateSchema = assetInputSchema.partial();

export const maintenanceInputSchema = z.object({
  assetId: z.string().min(1, "Please select an asset"),
  assetName: z.string().min(1),
  assetTag: z.string().min(1),
  title: z
    .string()
    .trim()
    .min(2, "Title must be at least 2 characters")
    .max(160),
  description: z.string().trim().max(1500).optional().default(""),
  status: z.enum(MAINTENANCE_STATUSES),
  priority: z.enum(MAINTENANCE_PRIORITIES),
  vendor: z.string().trim().min(1, "Vendor or technician is required").max(120),
  cost: z.coerce.number().min(0, "Cost cannot be negative").max(10_000_000),
  scheduledDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Scheduled date must be YYYY-MM-DD"),
  completedDate: z
    .string()
    .regex(/^(\d{4}-\d{2}-\d{2})?$/, "Completed date must be YYYY-MM-DD")
    .optional()
    .default(""),
});

export const maintenanceUpdateSchema = maintenanceInputSchema.partial();

export type ValidatedAssetInput = z.infer<typeof assetInputSchema>;
export type ValidatedMaintenanceInput = z.infer<typeof maintenanceInputSchema>;
