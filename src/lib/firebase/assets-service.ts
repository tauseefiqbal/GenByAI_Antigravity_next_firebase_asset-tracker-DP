import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from "firebase/firestore";
import { getFirebaseClient } from "./client";
import type {
  ActivityAction,
  ActivityLog,
  Asset,
  AssetInput,
  MaintenanceInput,
  MaintenanceRecord,
} from "@/types/asset";
import {
  createSeedActivities,
  createSeedAssets,
  createSeedMaintenance,
} from "@/lib/seed-data";
import { generateId } from "@/lib/utils";

const pendingSeedByUser = new Map<string, Promise<void>>();
const completedSeedByUser = new Set<string>();

export async function seedUserStarterData(
  userId: string,
  actor?: string
): Promise<void> {
  if (completedSeedByUser.has(userId)) {
    return;
  }

  const existing = pendingSeedByUser.get(userId);
  if (existing) {
    return existing;
  }

  const run = (async () => {
    const { db } = getFirebaseClient();
    if (!db) return;

    const batch = writeBatch(db);
    const idPrefix = `${userId}_`;

    const assets = createSeedAssets(userId).map((asset) => ({
      ...asset,
      id: `${idPrefix}${asset.id}`,
      userId,
    }));

    const maintenance = createSeedMaintenance(userId).map((record) => ({
      ...record,
      id: `${idPrefix}${record.id}`,
      assetId: `${idPrefix}${record.assetId}`,
      userId,
    }));

    const activities = createSeedActivities(userId).map((entry) => ({
      ...entry,
      id: `${idPrefix}${entry.id}`,
      ...(entry.assetId ? { assetId: `${idPrefix}${entry.assetId}` } : {}),
      actor: actor?.trim() || entry.actor,
      userId,
    }));

    for (const asset of assets) {
      batch.set(doc(db, "assets", asset.id), asset);
    }
    for (const record of maintenance) {
      batch.set(doc(db, "maintenanceLogs", record.id), record);
    }
    for (const entry of activities) {
      batch.set(doc(db, "activityLogs", entry.id), entry);
    }

    await batch.commit();
    completedSeedByUser.add(userId);
  })().finally(() => {
    pendingSeedByUser.delete(userId);
  });

  pendingSeedByUser.set(userId, run);
  return run;
}

export async function seedUserStarterDataIfNew(
  userId: string,
  actor?: string
): Promise<boolean> {
  if (completedSeedByUser.has(userId)) {
    return false;
  }

  const { db } = getFirebaseClient();
  if (!db) return false;

  const existingPending = pendingSeedByUser.get(userId);
  if (existingPending) {
    await existingPending;
    return false;
  }

  const [assetsSnap, activitiesSnap] = await Promise.all([
    getDocs(query(collection(db, "assets"), where("userId", "==", userId), limit(1))),
    getDocs(query(collection(db, "activityLogs"), where("userId", "==", userId), limit(1))),
  ]);

  if (completedSeedByUser.has(userId) || pendingSeedByUser.has(userId)) {
    await pendingSeedByUser.get(userId);
    return false;
  }

  if (!assetsSnap.empty || !activitiesSnap.empty) {
    completedSeedByUser.add(userId);
    return false;
  }

  await seedUserStarterData(userId, actor);
  return true;
}

export function subscribeUserAssets(
  userId: string,
  onData: (assets: Asset[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const { db } = getFirebaseClient();
  if (!db) return () => {};

  const q = query(collection(db, "assets"), where("userId", "==", userId));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => ({
          ...(d.data() as Omit<Asset, "id">),
          id: d.id,
        }))
        .sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""));
      onData(items);
    },
    (error) => {
      onError?.(error);
    }
  );
}

export function subscribeUserMaintenance(
  userId: string,
  onData: (records: MaintenanceRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const { db } = getFirebaseClient();
  if (!db) return () => {};

  const q = query(
    collection(db, "maintenanceLogs"),
    where("userId", "==", userId)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => ({
          ...(d.data() as Omit<MaintenanceRecord, "id">),
          id: d.id,
        }))
        .sort((a, b) =>
          (b.scheduledDate ?? "").localeCompare(a.scheduledDate ?? "")
        );
      onData(items);
    },
    (error) => {
      onError?.(error);
    }
  );
}

export function subscribeUserActivities(
  userId: string,
  onData: (logs: ActivityLog[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const { db } = getFirebaseClient();
  if (!db) return () => {};

  const q = query(
    collection(db, "activityLogs"),
    where("userId", "==", userId)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => ({
          ...(d.data() as Omit<ActivityLog, "id">),
          id: d.id,
        }))
        .sort((a, b) => (b.timestamp ?? "").localeCompare(a.timestamp ?? ""));
      onData(items.slice(0, 30));
    },
    (error) => {
      onError?.(error);
    }
  );
}

export async function createFirestoreAsset(
  userId: string,
  actor: string,
  input: AssetInput
): Promise<Asset> {
  const { db } = getFirebaseClient();
  if (!db) throw new Error("Firebase is not configured.");

  const id = generateId("ast");
  const now = new Date().toISOString();
  const asset: Asset = {
    ...input,
    id,
    userId,
    createdAt: now,
    updatedAt: now,
  };

  await setDoc(doc(db, "assets", id), asset);
  await logFirestoreActivity(userId, actor, {
    assetId: id,
    assetTag: asset.assetTag,
    assetName: asset.name,
    action: "created",
    details: `Added ${asset.category} asset (${asset.status}) in ${asset.department}`,
  });

  return asset;
}

export async function updateFirestoreAsset(
  userId: string,
  actor: string,
  id: string,
  updates: Partial<AssetInput>,
  existingName?: string,
  existingTag?: string
): Promise<void> {
  const { db } = getFirebaseClient();
  if (!db) throw new Error("Firebase is not configured.");

  const now = new Date().toISOString();
  await updateDoc(doc(db, "assets", id), {
    ...updates,
    updatedAt: now,
  });

  const action: ActivityAction = updates.status ? "status_changed" : "updated";
  const details = updates.status
    ? `Updated status to ${updates.status}`
    : `Updated asset metadata`;

  await logFirestoreActivity(userId, actor, {
    assetId: id,
    assetTag: updates.assetTag ?? existingTag,
    assetName: updates.name ?? existingName ?? "Asset",
    action,
    details,
  });
}

export async function deleteFirestoreAsset(
  userId: string,
  actor: string,
  asset: Pick<Asset, "id" | "name" | "assetTag">
): Promise<void> {
  const { db } = getFirebaseClient();
  if (!db) throw new Error("Firebase is not configured.");

  await deleteDoc(doc(db, "assets", asset.id));
  await logFirestoreActivity(userId, actor, {
    assetId: asset.id,
    assetTag: asset.assetTag,
    assetName: asset.name,
    action: "deleted",
    details: `Removed asset ${asset.assetTag} from inventory`,
  });
}

export async function createFirestoreMaintenance(
  userId: string,
  actor: string,
  input: MaintenanceInput
): Promise<MaintenanceRecord> {
  const { db } = getFirebaseClient();
  if (!db) throw new Error("Firebase is not configured.");

  const id = generateId("mnt");
  const now = new Date().toISOString();
  const record: MaintenanceRecord = {
    ...input,
    id,
    userId,
    createdAt: now,
    updatedAt: now,
  };

  await setDoc(doc(db, "maintenanceLogs", id), record);
  await logFirestoreActivity(userId, actor, {
    assetId: input.assetId,
    assetTag: input.assetTag,
    assetName: input.assetName,
    action: "maintenance_logged",
    details: `${input.status} (${input.priority}): ${input.title}`,
  });

  return record;
}

export async function updateFirestoreMaintenance(
  id: string,
  updates: Partial<MaintenanceInput>
): Promise<void> {
  const { db } = getFirebaseClient();
  if (!db) throw new Error("Firebase is not configured.");

  await updateDoc(doc(db, "maintenanceLogs", id), {
    ...updates,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteFirestoreMaintenance(id: string): Promise<void> {
  const { db } = getFirebaseClient();
  if (!db) throw new Error("Firebase is not configured.");

  await deleteDoc(doc(db, "maintenanceLogs", id));
}

async function logFirestoreActivity(
  userId: string,
  actor: string,
  payload: {
    assetId?: string;
    assetTag?: string;
    assetName: string;
    action: ActivityAction;
    details: string;
  }
): Promise<void> {
  const { db } = getFirebaseClient();
  if (!db) return;

  const id = generateId("act");
  const entry: ActivityLog = {
    id,
    userId,
    actor,
    timestamp: new Date().toISOString(),
    assetName: payload.assetName,
    action: payload.action,
    details: payload.details,
    ...(payload.assetId ? { assetId: payload.assetId } : {}),
    ...(payload.assetTag ? { assetTag: payload.assetTag } : {}),
  };
  await setDoc(doc(db, "activityLogs", id), entry);
}
