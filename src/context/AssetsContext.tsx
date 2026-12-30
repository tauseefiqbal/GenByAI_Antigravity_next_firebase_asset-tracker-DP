"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useAuth } from "./AuthContext";
import type {
  ActivityAction,
  ActivityLog,
  Asset,
  AssetInput,
  MaintenanceInput,
  MaintenanceRecord,
} from "@/types/asset";
import {
  createFirestoreAsset,
  createFirestoreMaintenance,
  deleteFirestoreAsset,
  deleteFirestoreMaintenance,
  seedUserStarterDataIfNew,
  subscribeUserActivities,
  subscribeUserAssets,
  subscribeUserMaintenance,
  updateFirestoreAsset,
  updateFirestoreMaintenance,
} from "@/lib/firebase/assets-service";
import {
  createSeedActivities,
  createSeedAssets,
  createSeedMaintenance,
  DEMO_USER_ID,
} from "@/lib/seed-data";
import { generateId } from "@/lib/utils";

const STORAGE_ASSETS = "assetpulse_demo_assets_v1";
const STORAGE_MAINTENANCE = "assetpulse_demo_maintenance_v1";
const STORAGE_ACTIVITIES = "assetpulse_demo_activities_v1";

interface AssetsContextValue {
  assets: Asset[];
  maintenance: MaintenanceRecord[];
  activities: ActivityLog[];
  loading: boolean;
  error: string | null;
  dataMode: "firebase" | "demo";
  addAsset: (input: AssetInput) => Promise<Asset>;
  updateAsset: (id: string, updates: Partial<AssetInput>) => Promise<void>;
  deleteAsset: (id: string) => Promise<void>;
  addMaintenance: (
    input: MaintenanceInput,
    markAssetInMaintenance?: boolean
  ) => Promise<MaintenanceRecord>;
  updateMaintenance: (
    id: string,
    updates: Partial<MaintenanceInput>
  ) => Promise<void>;
  deleteMaintenance: (id: string) => Promise<void>;
}

const AssetsContext = createContext<AssetsContextValue | undefined>(undefined);

function readStorage<T>(key: string, fallback: () => T): T {
  if (typeof window === "undefined") return fallback();
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      const initial = fallback();
      window.localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback();
  }
}

export function AssetsProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading, firebaseEnabled } = useAuth();
  const isLiveFirebase = Boolean(firebaseEnabled && user && !user.isDemo);
  const dataMode: "firebase" | "demo" = isLiveFirebase ? "firebase" : "demo";

  const [assets, setAssets] = useState<Asset[]>([]);
  const [maintenance, setMaintenance] = useState<MaintenanceRecord[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const checkedSeedUsersRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    setError(null);

    if (authLoading) {
      setAssets([]);
      setMaintenance([]);
      setActivities([]);
      setLoading(true);
      return;
    }

    if (isLiveFirebase && user) {
      setAssets([]);
      setMaintenance([]);
      setActivities([]);
      setLoading(true);
      let loadedAssets = false;
      let cancelled = false;

      if (!checkedSeedUsersRef.current.has(user.uid)) {
        checkedSeedUsersRef.current.add(user.uid);
        seedUserStarterDataIfNew(user.uid, user.displayName).catch((err) => {
          if (!cancelled) {
            setError(
              err instanceof Error
                ? err.message
                : "Failed to initialize starter assets."
            );
          }
        });
      }

      const unsubAssets = subscribeUserAssets(
        user.uid,
        (items) => {
          setAssets(items);
          loadedAssets = true;
          setLoading(false);
        },
        (err) => {
          setError(err.message);
          setLoading(false);
        }
      );

      const unsubMaint = subscribeUserMaintenance(
        user.uid,
        (items) => setMaintenance(items),
        (err) => {
          if (!loadedAssets) setError(err.message);
        }
      );

      const unsubActs = subscribeUserActivities(user.uid, (logs) =>
        setActivities(logs)
      );

      return () => {
        cancelled = true;
        unsubAssets();
        unsubMaint();
        unsubActs();
      };
    }

    if (!user?.isDemo && firebaseEnabled) {
      setAssets([]);
      setMaintenance([]);
      setActivities([]);
      setLoading(false);
      return;
    }

    // Demo Mode (localStorage persisted)
    const demoAssets = readStorage<Asset[]>(STORAGE_ASSETS, () =>
      createSeedAssets(DEMO_USER_ID)
    );
    const demoMaint = readStorage<MaintenanceRecord[]>(STORAGE_MAINTENANCE, () =>
      createSeedMaintenance(DEMO_USER_ID)
    );
    const demoActs = readStorage<ActivityLog[]>(STORAGE_ACTIVITIES, () =>
      createSeedActivities(DEMO_USER_ID)
    );
    setAssets(demoAssets);
    setMaintenance(demoMaint);
    setActivities(demoActs);
    setLoading(false);
  }, [authLoading, firebaseEnabled, isLiveFirebase, user]);

  const persistDemo = useCallback(
    (
      nextAssets?: Asset[],
      nextMaintenance?: MaintenanceRecord[],
      nextActivities?: ActivityLog[]
    ) => {
      if (nextAssets) {
        setAssets(nextAssets);
        window.localStorage.setItem(STORAGE_ASSETS, JSON.stringify(nextAssets));
      }
      if (nextMaintenance) {
        setMaintenance(nextMaintenance);
        window.localStorage.setItem(
          STORAGE_MAINTENANCE,
          JSON.stringify(nextMaintenance)
        );
      }
      if (nextActivities) {
        const trimmed = nextActivities.slice(0, 40);
        setActivities(trimmed);
        window.localStorage.setItem(STORAGE_ACTIVITIES, JSON.stringify(trimmed));
      }
    },
    []
  );

  const appendDemoActivity = useCallback(
    (payload: {
      assetId?: string;
      assetTag?: string;
      assetName: string;
      action: ActivityAction;
      details: string;
    }) => {
      const entry: ActivityLog = {
        id: generateId("act"),
        userId: DEMO_USER_ID,
        actor: user?.displayName ?? "Alex Rivera",
        timestamp: new Date().toISOString(),
        ...payload,
      };
      return [entry, ...activities];
    },
    [activities, user]
  );

  const addAsset = useCallback(
    async (input: AssetInput): Promise<Asset> => {
      if (isLiveFirebase && user) {
        return createFirestoreAsset(user.uid, user.displayName, input);
      }
      if (firebaseEnabled && !user) {
        throw new Error("Please sign in or launch Demo Mode to add assets.");
      }
      const now = new Date().toISOString();
      const created: Asset = {
        ...input,
        id: generateId("ast"),
        userId: DEMO_USER_ID,
        createdAt: now,
        updatedAt: now,
      };
      const nextActs = appendDemoActivity({
        assetId: created.id,
        assetTag: created.assetTag,
        assetName: created.name,
        action: "created",
        details: `Added ${created.category} asset (${created.status}) in ${created.department}`,
      });
      persistDemo([created, ...assets], undefined, nextActs);
      return created;
    },
    [firebaseEnabled, isLiveFirebase, user, assets, appendDemoActivity, persistDemo]
  );

  const updateAsset = useCallback(
    async (id: string, updates: Partial<AssetInput>): Promise<void> => {
      const existing = assets.find((a) => a.id === id);
      if (isLiveFirebase && user) {
        await updateFirestoreAsset(
          user.uid,
          user.displayName,
          id,
          updates,
          existing?.name,
          existing?.assetTag
        );
        return;
      }

      const now = new Date().toISOString();
      const nextAssets = assets.map((a) =>
        a.id === id ? { ...a, ...updates, updatedAt: now } : a
      );
      const nextActs = appendDemoActivity({
        assetId: id,
        assetTag: updates.assetTag ?? existing?.assetTag,
        assetName: updates.name ?? existing?.name ?? "Asset",
        action: updates.status ? "status_changed" : "updated",
        details: updates.status
          ? `Status changed to ${updates.status}`
          : "Updated asset details",
      });
      persistDemo(nextAssets, undefined, nextActs);
    },
    [isLiveFirebase, user, assets, appendDemoActivity, persistDemo]
  );

  const deleteAsset = useCallback(
    async (id: string): Promise<void> => {
      const target = assets.find((a) => a.id === id);
      if (isLiveFirebase && user && target) {
        await deleteFirestoreAsset(user.uid, user.displayName, target);
        return;
      }

      const nextAssets = assets.filter((a) => a.id !== id);
      const nextMaint = maintenance.filter((m) => m.assetId !== id);
      const nextActs = target
        ? appendDemoActivity({
            assetId: target.id,
            assetTag: target.assetTag,
            assetName: target.name,
            action: "deleted",
            details: `Deleted asset ${target.assetTag} from inventory`,
          })
        : activities;
      persistDemo(nextAssets, nextMaint, nextActs);
    },
    [
      isLiveFirebase,
      user,
      assets,
      maintenance,
      activities,
      appendDemoActivity,
      persistDemo,
    ]
  );

  const addMaintenance = useCallback(
    async (
      input: MaintenanceInput,
      markAssetInMaintenance = false
    ): Promise<MaintenanceRecord> => {
      if (isLiveFirebase && user) {
        const created = await createFirestoreMaintenance(
          user.uid,
          user.displayName,
          input
        );
        if (markAssetInMaintenance && input.status !== "Completed") {
          await updateFirestoreAsset(
            user.uid,
            user.displayName,
            input.assetId,
            { status: "Maintenance" },
            input.assetName,
            input.assetTag
          );
        }
        return created;
      }
      if (firebaseEnabled && !user) {
        throw new Error(
          "Please sign in or launch Demo Mode to log maintenance."
        );
      }

      const now = new Date().toISOString();
      const created: MaintenanceRecord = {
        ...input,
        id: generateId("mnt"),
        userId: DEMO_USER_ID,
        createdAt: now,
        updatedAt: now,
      };

      const nextAssets =
        markAssetInMaintenance && input.status !== "Completed"
          ? assets.map((a) =>
              a.id === input.assetId
                ? { ...a, status: "Maintenance" as const, updatedAt: now }
                : a
            )
          : undefined;

      const nextActs = appendDemoActivity({
        assetId: input.assetId,
        assetTag: input.assetTag,
        assetName: input.assetName,
        action: "maintenance_logged",
        details: `${input.status} (${input.priority}): ${input.title}`,
      });

      persistDemo(nextAssets, [created, ...maintenance], nextActs);
      return created;
    },
    [
      firebaseEnabled,
      isLiveFirebase,
      user,
      assets,
      maintenance,
      appendDemoActivity,
      persistDemo,
    ]
  );

  const updateMaintenance = useCallback(
    async (id: string, updates: Partial<MaintenanceInput>): Promise<void> => {
      if (isLiveFirebase) {
        await updateFirestoreMaintenance(id, updates);
        return;
      }
      const now = new Date().toISOString();
      const nextMaint = maintenance.map((m) =>
        m.id === id ? { ...m, ...updates, updatedAt: now } : m
      );
      persistDemo(undefined, nextMaint, undefined);
    },
    [isLiveFirebase, maintenance, persistDemo]
  );

  const deleteMaintenance = useCallback(
    async (id: string): Promise<void> => {
      if (isLiveFirebase) {
        await deleteFirestoreMaintenance(id);
        return;
      }
      const nextMaint = maintenance.filter((m) => m.id !== id);
      persistDemo(undefined, nextMaint, undefined);
    },
    [isLiveFirebase, maintenance, persistDemo]
  );

  return (
    <AssetsContext.Provider
      value={{
        assets,
        maintenance,
        activities,
        loading,
        error,
        dataMode,
        addAsset,
        updateAsset,
        deleteAsset,
        addMaintenance,
        updateMaintenance,
        deleteMaintenance,
      }}
    >
      {children}
    </AssetsContext.Provider>
  );
}

export function useAssets(): AssetsContextValue {
  const ctx = useContext(AssetsContext);
  if (!ctx) {
    throw new Error("useAssets must be used within an AssetsProvider");
  }
  return ctx;
}
