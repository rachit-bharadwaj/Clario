<div align="center">
  <img src="web/public/icons/common/clario-logo.svg" alt="Clario" width="56" height="56" />
  <h1>Clario</h1>
  <p><strong>System-Level ADAS Validation &amp; Telemetry Insights Platform</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js" />
    <img src="https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React" />
    <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/NestJS-Backend-E0234E?style=flat-square&logo=nestjs&logoColor=white" alt="NestJS" />
    <img src="https://img.shields.io/badge/Recharts-v3-0284C7?style=flat-square" alt="Recharts" />
  </p>
</div>

---

## Overview

**Clario** is an engineering workbench built for **ADAS (Advanced Driver Assistance Systems)** validation teams operating across **HIL**, **SIL**, **Proving Ground**, and **Real-World Fleet** environments. It replaces static BI reporting with interactive coverage matrices, run-to-run build comparisons, data-chain monitoring, and synchronized camera/radar event investigation.

## Core Capabilities

| Module | Route | Purpose |
| :--- | :--- | :--- |
| **Validation Coverage Matrix** | `/coverage` | Feature × Environment readiness matrix (`BSM`, `CWA`, `LDP`, `CMSR` across `HIL`, `SIL`, `Proving Ground`, `Real-World`) with sensor modality filtering and visual pass/fail charts. |
| **Test Run Explorer** | `/runs` | Filterable execution log with **Environment**, **Outcome**, **ADAS Feature**, and **Sensor Modality** (`Radar`, `Camera`, `Fusion`) slicing. |
| **Run Detail & Telemetry** | `/runs/[id]` | Interactive Recharts visualizations for KPIs vs. target thresholds, 0–60s signal telemetry (`Speed`, `TTC`), and sensor pipeline health. |
| **Investigation Workbench** | `/runs/[id]/investigate` | Synchronized **Front Camera + BEV Radar** playback locked to an interactive **Event & Log Timeline** for root-cause analysis. |
| **Build Comparison** | `/compare` | Side-by-side software build regression comparison with environment compatibility checks. |
| **Data Chain & Imports** | `/data-chain`, `/imports` | Pipeline health monitoring and structured Excel/CSV log ingestion. |

## Screenshots

> Add your screenshots to `docs/screenshots/` using the filenames below.

| Validation Coverage Matrix | Test Run Explorer |
| :---: | :---: |
| ![Coverage Matrix](docs/screenshots/coverage.png) | ![Test Run Explorer](docs/screenshots/runs.png) |

| Run Detail &amp; Telemetry | Investigation Workbench (Camera + BEV Radar) |
| :---: | :---: |
| ![Run Detail](docs/screenshots/run-detail.png) | ![Investigation Workbench](docs/screenshots/investigate.png) |

## Architecture

```text
Clario/
├── web/                  # Next.js 16 (App Router, Tailwind CSS v4, shadcn/ui, Recharts)
│   ├── app/(main)/       # Dashboard routes: /coverage, /runs, /compare, /data-chain, /imports
│   ├── features/         # Domain modules (runs, compare, investigation, campaigns, auth)
│   └── public/           # Static assets & ADAS sensor media
├── backend/              # NestJS REST API, Drizzle ORM, signal/event/run modules
└── docker-compose.yml    # Local infrastructure orchestration
```

## Quick Start

### 1. Start Infrastructure & Backend

```bash
docker compose up -d
cd backend
pnpm install
pnpm run start:dev
```

### 2. Start Frontend

```bash
cd web
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Verification

```bash
cd web
pnpm exec tsc --noEmit
pnpm build
```
