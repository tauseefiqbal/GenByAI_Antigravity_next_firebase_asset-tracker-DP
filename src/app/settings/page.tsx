"use client";

import React from "react";
import { Cloud, Database, Download, Moon, Sun, User } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useAssets } from "@/context/AssetsContext";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";

export default function SettingsPage() {
  const { assets, maintenance, activities, dataMode } = useAssets();
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      assets,
      maintenance,
      activities,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `assetpulse-export-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Settings &amp; Preferences
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage your account profile, appearance theme, and personal data exports.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Account Profile */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/90">
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
              <User className="h-4.5 w-4.5 text-indigo-500" />
              Account Profile
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Your signed-in identity and sync mode
            </p>

            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/40">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Name
                </span>
                <span className="text-xs font-semibold text-slate-900 dark:text-white">
                  {user?.displayName ?? "Guest"}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/40">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Email
                </span>
                <span className="font-mono text-xs text-slate-700 dark:text-slate-200">
                  {user?.email ?? "Not signed in"}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/40">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Data Sync
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                  {dataMode === "firebase" ? (
                    <>
                      <Cloud className="h-3.5 w-3.5" /> Cloud Firestore
                    </>
                  ) : (
                    <>
                      <Database className="h-3.5 w-3.5" /> Local Demo Mode
                    </>
                  )}
                </span>
              </div>
            </div>
          </section>

          {/* Appearance */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/90">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Appearance
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Choose how AssetPulse looks on your device
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setTheme("light")}
                className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                  theme === "light"
                    ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                <Sun className="h-4 w-4" />
                Light Mode
              </button>

              <button
                type="button"
                onClick={() => setTheme("dark")}
                className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                  theme === "dark"
                    ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                <Moon className="h-4 w-4" />
                Dark Mode
              </button>
            </div>
          </section>
        </div>

        {/* Personal Data Export */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/90">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Export Your Data
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Download a JSON backup of your {assets.length} tracked assets,{" "}
            {maintenance.length} maintenance tickets, and {activities.length} recent activity records.
          </p>

          <div className="mt-4">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
            >
              <Download className="h-3.5 w-3.5" />
              Download JSON Backup
            </button>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
