"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Box,
  CheckCircle2,
  Cloud,
  Download,
  Layers,
  Lock,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  TrendingDown,
  Wrench,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";

const FEATURES = [
  {
    icon: Box,
    title: "Centralized Asset Inventory",
    description:
      "Catalog laptops, servers, displays, software licenses, fleet vehicles, and office equipment with tags, serials, assignees, and locations.",
    accent: "text-indigo-600 bg-indigo-50 dark:text-indigo-400 dark:bg-indigo-500/15",
  },
  {
    icon: BarChart3,
    title: "Interactive Analytics & Graphs",
    description:
      "Visualize capital allocation across departments, category breakdowns, status distributions, and 12-month portfolio valuation trends.",
    accent: "text-violet-600 bg-violet-50 dark:text-violet-400 dark:bg-violet-500/15",
  },
  {
    icon: TrendingDown,
    title: "Automated Depreciation Curves",
    description:
      "Compute real-time straight-line book value, retained equity, salvage value, and multi-year depreciation forecasts per asset.",
    accent: "text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-500/15",
  },
  {
    icon: Wrench,
    title: "Maintenance & Ticket Tracking",
    description:
      "Schedule preventive service, prioritize critical hardware repairs, track vendor costs, and keep full service histories attached to each asset.",
    accent: "text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-500/15",
  },
  {
    icon: ShieldCheck,
    title: "Warranty & Lifecycle Alerts",
    description:
      "Spot expiring or expired warranties and assets awaiting repair before operational downtime catches your IT team off guard.",
    accent: "text-rose-600 bg-rose-50 dark:text-rose-400 dark:bg-rose-500/15",
  },
  {
    icon: Lock,
    title: "Private Cloud Firestore Sync",
    description:
      "Every account gets isolated, real-time Firestore storage secured with per-user rules plus one-click JSON backups anytime.",
    accent: "text-sky-600 bg-sky-50 dark:text-sky-400 dark:bg-sky-500/15",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Create your account",
    description:
      "Sign up with email or Google in seconds. Your workspace is automatically provisioned with 18 realistic starter assets in Cloud Firestore.",
  },
  {
    step: "02",
    title: "Register & assign assets",
    description:
      "Add hardware, software licenses, or equipment with purchase cost, useful life, warranty expiry, department, and assignee.",
  },
  {
    step: "03",
    title: "Monitor value & maintenance",
    description:
      "Track depreciation health, log repair tickets, monitor lifecycle alerts, and export JSON snapshots whenever you need them.",
  },
];

const PREVIEW_CATEGORIES = [
  { label: "Vehicles & Fleet", pct: 35, value: "$68.0k", color: "bg-indigo-500" },
  { label: "Software Licenses", pct: 22, value: "$41.7k", color: "bg-violet-500" },
  { label: "Servers & Infra", pct: 18, value: "$26.1k", color: "bg-emerald-500" },
  { label: "Workstations & Laptops", pct: 25, value: "$31.9k", color: "bg-sky-500" },
];

export function PublicHomePage() {
  const router = useRouter();
  const { user, enterDemoMode } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const handleLaunchDemo = () => {
    enterDemoMode();
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#090d16] dark:text-slate-100">
      {/* Sticky Public Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/80">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-500/30">
              <Box className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                AssetPulse
              </p>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Asset Intelligence
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex dark:text-slate-300">
            <a
              href="#features"
              className="transition hover:text-indigo-600 dark:hover:text-indigo-400"
            >
              Features
            </a>
            <a
              href="#workflow"
              className="transition hover:text-indigo-600 dark:hover:text-indigo-400"
            >
              How It Works
            </a>
            <a
              href="#security"
              className="transition hover:text-indigo-600 dark:hover:text-indigo-400"
            >
              Cloud Sync
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Toggle theme"
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            {user ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700"
              >
                Open Dashboard
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700"
                >
                  Get Started
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/70 dark:border-slate-800/70">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-40 -z-10 flex justify-center blur-3xl"
        >
          <div className="h-80 w-[44rem] rounded-full bg-gradient-to-tr from-indigo-500/20 via-violet-500/15 to-sky-400/20 dark:from-indigo-500/15 dark:via-violet-600/15 dark:to-sky-500/10" />
        </div>

        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50/80 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
              <Cloud className="h-3.5 w-3.5" />
              Real-Time Enterprise Asset Management
            </div>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
              Complete visibility over every{" "}
              <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-violet-400">
                enterprise asset
              </span>
              .
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Track hardware, software licenses, fleet vehicles, and infrastructure
              in one place. Monitor live book value, forecast depreciation, schedule
              maintenance, and catch warranty expirations automatically.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {user ? (
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-indigo-500/25 transition hover:bg-indigo-700"
                >
                  Go to Executive Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/signup"
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-indigo-500/25 transition hover:bg-indigo-700"
                  >
                    Create Free Account
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={handleLaunchDemo}
                    className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/80 px-5 py-3 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100/80 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300 dark:hover:bg-indigo-500/25"
                  >
                    <Sparkles className="h-4 w-4" />
                    Try Interactive Demo
                  </button>
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Sign In
                  </Link>
                </>
              )}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                18 starter assets included on signup
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Per-user Firestore isolation
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Light &amp; Dark workspace
              </span>
            </div>
          </div>

          {/* Illustrative Product Preview Card (Static Showcase) */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900/95 dark:shadow-black/30">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  <span className="ml-2 text-xs font-medium text-slate-400">
                    AssetPulse Workspace Preview
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Live Cloud Sync
                </span>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-800/50">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Total Book Value
                  </p>
                  <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                    $148.6k
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                    78% retained
                  </p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-800/50">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Tracked Assets
                  </p>
                  <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                    18
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                    7 categories
                  </p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-800/50">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Open Tickets
                  </p>
                  <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                    2
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                    1 high priority
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    Portfolio Allocation Snapshot
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    Sample workspace
                  </span>
                </div>
                <div className="mt-3 space-y-2.5">
                  {PREVIEW_CATEGORIES.map((item) => (
                    <div key={item.label}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-600 dark:text-slate-300">
                          {item.label}
                        </span>
                        <span className="font-mono font-semibold text-slate-900 dark:text-white">
                          {item.value}
                        </span>
                      </div>
                      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-700/70">
                        <div
                          className={`h-full rounded-full ${item.color}`}
                          style={{ width: `${item.pct * 2.4}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-xl border border-indigo-200/70 bg-indigo-50/70 px-3.5 py-2.5 text-xs text-indigo-800 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-300">
                <span className="flex items-center gap-2 font-medium">
                  <Activity className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                  Sign in to access your interactive dashboard &amp; live inventory
                </span>
                <Link
                  href={user ? "/dashboard" : "/login"}
                  className="shrink-0 font-semibold underline-offset-2 hover:underline"
                >
                  {user ? "Open" : "Sign in"}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">
            Platform Capabilities
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Everything IT &amp; Finance teams need to track lifecycle value
          </h2>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
            Built with Next.js 15, Tailwind CSS, Recharts, and Firebase Cloud Firestore
            for fast filtering, real-time updates, and crystal-clear reporting.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/90"
              >
                <div
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${feature.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Workflow Section */}
      <section
        id="workflow"
        className="border-y border-slate-200/80 bg-white/70 dark:border-slate-800/80 dark:bg-slate-900/40"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">
              How It Works
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Up and running in under a minute
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/90"
              >
                <span className="inline-flex rounded-lg bg-indigo-50 px-2.5 py-1 font-mono text-xs font-bold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                  STEP {item.step}
                </span>
                <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Security / Cloud Sync Highlights */}
      <section id="security" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-700 p-8 text-white shadow-xl sm:p-12">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-indigo-100">
                <Layers className="h-3.5 w-3.5" />
                Built for Real-Time Teams
              </div>
              <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
                Ready to take control of your asset portfolio?
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-indigo-100">
                Create an account to start with 18 pre-populated Cloud Firestore
                starter assets, or explore the full interface right away in Demo Mode.
                Export your entire workspace to JSON anytime.
              </p>

              <div className="mt-5 flex flex-wrap gap-4 text-xs font-medium text-indigo-100">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-300" />
                  Firestore Auth &amp; Owner Rules
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Download className="h-4 w-4 text-emerald-300" />
                  Instant JSON Backups
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:col-span-4 lg:flex-col">
              {user ? (
                <Link
                  href="/dashboard"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
                >
                  Open Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/signup"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
                  >
                    Create Free Account
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={handleLaunchDemo}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                  >
                    <Sparkles className="h-4 w-4" />
                    Launch Interactive Demo
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-white py-8 dark:border-slate-800 dark:bg-slate-950/60">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-white">
              <Box className="h-3.5 w-3.5" />
            </div>
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              AssetPulse
            </span>
            <span>· Enterprise Asset Tracker &amp; Analytics</span>
          </div>
          <div className="flex items-center gap-5">
            <Link
              href="/login"
              className="transition hover:text-indigo-600 dark:hover:text-indigo-400"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="transition hover:text-indigo-600 dark:hover:text-indigo-400"
            >
              Create Account
            </Link>
            <button
              type="button"
              onClick={handleLaunchDemo}
              className="transition hover:text-indigo-600 dark:hover:text-indigo-400"
            >
              Interactive Demo
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
