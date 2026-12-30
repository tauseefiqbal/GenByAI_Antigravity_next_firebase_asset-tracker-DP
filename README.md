# AssetPulse — Enterprise Asset Tracker with Dashboard & Graphs

A full-stack asset management web application built with **Next.js (App Router, TypeScript, Tailwind CSS)** and **Firebase (Authentication & Cloud Firestore)**.

## Features

- **Executive Dashboard (`/`)**:
  - KPI cards for Portfolio Book Value, Tracked Assets, Utilization Rate, and Maintenance/Warranty Alerts.
  - Interactive Recharts visualizations:
    - 12-Month Portfolio Purchase Cost vs. Depreciated Book Value Area Chart
    - Category Capital Allocation Donut Chart
    - Asset Lifecycle Status Bar Chart
    - Department Capital Allocation Comparison Chart
  - High-value asset preview, warranty/maintenance alerts, and activity trail.
- **Asset Inventory (`/assets` & `/assets/[id]`)**:
  - Full CRUD lifecycle with Zod-validated forms, search, multi-facet filters (category, status, department), column sorting, and CSV export.
  - Asset detail view with straight-line depreciation curve graph, warranty status indicator, specifications, and linked service history.
- **Analytics & Financial Graphs (`/analytics`)**:
  - 4-year portfolio depreciation forecast, capital acquisitions vs. maintenance spend composed chart, original cost vs. book value by category, upcoming warranty expiration timeline by quarter, and department valuation ledger with CSV export.
- **Maintenance & Warranty Tracker (`/maintenance`)**:
  - Schedule and resolve repair/preventive service tickets, auto-transition asset status, and monitor expiring warranties.
- **Firebase Backend + Instant Demo Mode**:
  - Real-time Cloud Firestore listeners (`onSnapshot`) + Firebase Auth (Email/Password & Google Sign-In) secured by user-scoped `firestore.rules` and composite `firestore.indexes.json`.
  - Automatically runs in an interactive **Local Demo Mode** with sample assets when `.env.local` is not configured.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Connecting Firebase

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com).
2. Enable **Authentication** (Email/Password and Google) and **Cloud Firestore**.
3. Copy `.env.example` to `.env.local` and fill in your Firebase Web App config (`NEXT_PUBLIC_FIREBASE_*`).
4. Deploy Firestore rules and composite indexes:
   ```bash
   firebase deploy --only firestore:rules,firestore:indexes
   ```

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Production Next.js build
- `npm run start` — Serve production build
- `npm run typecheck` — Strict TypeScript check (`tsc --noEmit`)
- `npm run lint` — ESLint check
