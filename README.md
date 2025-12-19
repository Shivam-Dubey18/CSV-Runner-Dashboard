# CSV Runner Dashboard (React.js + shadcn/ui)

## Project overview

Challenge: **CSV Runner Dashboard**

Built: A React (JavaScript) dashboard that lets users upload a CSV containing running activity (`date`, `person`, `miles run`) and then shows:

- **Validation + errors** for bad CSVs (missing headers, invalid date format, non-numeric miles, etc.)
- **Overall view**: summary metrics + charts
- **Per-person view**: select a person and see their metrics + chart

## Assumptions

- **Date format**: `YYYY-MM-DD` only (strict) to avoid locale ambiguity.
- **Miles run**: must be a **finite number >= 0**.
- **Headers**: must include **exactly these required columns** (case/whitespace-insensitive):
  - `date`
  - `person`
  - `miles run`
- **Empty lines**: ignored.

## Prerequisites

- **Node.js**: 18+ recommended (works on modern Node; verified locally with Node 22).
- No database.

## Setup

### Install

```bash
cd csv-runner-dashboard
npm install --include=dev
```

Note: Some environments default to omitting devDependencies; this project needs devDependencies for `vite`.

### Env

- **No environment variables are required** for this assignment (no `.env` needed).

## Run & verify

### Run

```bash
npm run dev
```

Then open the local URL Vite prints in the terminal (usually `http://localhost:5173`).

### Acceptance checklist verification (step-by-step)

#### 1) Sample CSV + instructions

- Download the sample from the app UI (“Download sample CSV”), or open:
  - `public/sample.csv`

#### 2) Overall and per-person charts/views

- Upload `public/sample.csv`
- Confirm:
  - **Overall tab** shows:
    - Line chart: **Total miles by date**
    - Bar chart: **Total miles by person**
  - **Per person tab** lets you select a person and shows their line chart + metrics

#### 3) Metrics computed correctly

Upload `public/sample.csv` and verify:

- **Overall metrics** are computed across *all valid rows*
  - total, average, min, max
- **Per-person metrics** are computed from only the selected person’s rows

#### 4) Error handling for invalid CSV

Try these failure cases (you should see a red “CSV validation errors” alert):

- **Missing header**: rename `miles run` → `miles` in the CSV header
- **Bad date**: use `12/01/2025` instead of `2025-12-01`
- **Bad miles**: set `miles run` to `abc`
- **Negative miles**: set `miles run` to `-1`

## Features & limitations

- **Works**:
  - CSV upload, parse, validation
  - Overall + per-person dashboards
  - Metrics (avg/min/max/total)
  - Charts (Recharts)
  - Empty states + error states
- **Limitations**:
  - Very large files could be slow (client-side parsing); no pagination/virtualization yet.
  - No export of cleaned data yet.

## Notes on architecture

- **`src/features/dashboard/`**
  - `csv.js`: CSV parsing + header/type validation + row-level errors
  - `metrics.js`: aggregation helpers (overall + grouped)
  - `Dashboard.jsx`: UI + state management
  - `Charts.jsx`: Recharts components
- **`src/components/ui/`**: small shadcn-style UI primitives used by the dashboard

State/data approach:

- Uploaded CSV → `runs[]` in component state
- Derived values via `useMemo` (metrics, grouped runs, chart series) for clarity and performance

## Accessibility & UI

- File input has an accessible label (`sr-only`) and supports keyboard interaction.
- Tabs and Select use Radix primitives for keyboard navigation and focus management.
- Clear empty state (“Upload to get started”) and destructive alert styling for errors.
- Tailwind design tokens ensure consistent spacing/typography and adequate contrast in light/dark tokens.

