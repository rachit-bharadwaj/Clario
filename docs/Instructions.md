# Clario — ADAS Validation Workbench: Implementation Instructions

> **Document version:** 1.0  
> **Created:** 2026-11-29  
> **Status:** Active implementation guide  
> **Source PRD:** [ADAS_Validation_Workbench_PRD(Clario)_v1.0.pdf](./ADAS_Validation_Workbench_PRD(Clario)_v1.0.pdf)

---

## 1. Project Overview

**Clario** (codename: ADAS Validation Workbench) is a web application for ADAS validation engineers to import test packages, review campaigns/test runs, investigate evidence (video + signals), annotate findings, and export traceable reports.

**Product boundary:** Analysis and evidence-consumption layer. It does **NOT** execute tests, decode proprietary formats, or make vehicle-safety decisions.

---

## 2. Tech Stack

| Layer | Technology | Notes |
|-------|-----------|-------|
| **Frontend** | Next.js 15 (App Router), React 19, TypeScript | Frontend-only (SSR + static). No API routes. |
| **State Management** | Zustand | Lightweight, scalable stores per feature |
| **HTTP Client** | Axios | With interceptors for auth tokens, error handling |
| **UI System** | Tailwind CSS v4 + shadcn/ui | Accessible primitives, information-dense layouts |
| **Charts** | Apache ECharts (via echarts-for-react) | Signal plots, metric charts, trend visualizations |
| **Tables** | TanStack Table v8 | Server-side sorting, filtering, pagination |
| **Backend** | NestJS 11 (TypeScript) | Sole API server. Modular architecture. |
| **Relational DB** | PostgreSQL 16 + Drizzle ORM | Structured domain data (see §4) |
| **Document DB** | MongoDB 7 + Mongoose 8 | Semi-structured/flexible data (see §4) |
| **Job Queue** | pg-boss | PostgreSQL-backed queue — zero extra infra, free on Render |
| **Object Storage** | MinIO (local dev) | S3-compatible. Production: Cloudflare R2 (free tier) or equivalent |
| **Auth** | OAuth 2.0 — Google + GitHub | Via Passport.js strategies in NestJS. No email/password. |
| **API Docs** | Swagger (via @nestjs/swagger) | Auto-generated from decorators. Updated with every API change. |
| **Video** | Native HTML5 `<video>` | Upgrade to a player library only if frame-level sync demands it |
| **Deployment Target** | Render (free tier) | All services must be deployable on Render free tier |

---

## 3. Repository Structure (Monorepo Monolithic)

```
Clario/
├── frontend/                        # Next.js application
│   ├── public/
│   ├── src/
│   │   ├── app/                     # Next.js App Router pages
│   │   │   ├── (auth)/              # Auth-related pages (login, callback)
│   │   │   ├── (dashboard)/         # Protected layout group
│   │   │   │   ├── layout.tsx
│   │   │   │   ├── page.tsx         # Home / Workspace
│   │   │   │   ├── campaigns/
│   │   │   │   ├── features/
│   │   │   │   ├── runs/
│   │   │   │   ├── investigation/
│   │   │   │   ├── compare/
│   │   │   │   ├── data-chain/
│   │   │   │   ├── imports/
│   │   │   │   └── admin/
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   │
│   │   ├── features/                # Feature-based architecture (core)
│   │   │   ├── auth/
│   │   │   │   ├── components/
│   │   │   │   │   ├── LoginButton.tsx      # ThisCase.tsx
│   │   │   │   │   └── OAuthCallback.tsx
│   │   │   │   ├── hooks/
│   │   │   │   │   └── useAuth.ts           # likeThis.ts
│   │   │   │   ├── stores/
│   │   │   │   │   └── authStore.ts
│   │   │   │   ├── services/
│   │   │   │   │   └── authService.ts
│   │   │   │   ├── types/
│   │   │   │   │   └── auth.types.ts
│   │   │   │   └── index.ts                 # barrel export
│   │   │   │
│   │   │   ├── campaigns/
│   │   │   │   ├── components/
│   │   │   │   │   ├── CampaignCard.tsx
│   │   │   │   │   ├── CampaignList.tsx
│   │   │   │   │   ├── CampaignFilters.tsx
│   │   │   │   │   └── CampaignOverview.tsx
│   │   │   │   ├── hooks/
│   │   │   │   │   └── useCampaigns.ts
│   │   │   │   ├── stores/
│   │   │   │   │   └── campaignStore.ts
│   │   │   │   ├── services/
│   │   │   │   │   └── campaignService.ts
│   │   │   │   ├── types/
│   │   │   │   │   └── campaign.types.ts
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   ├── runs/
│   │   │   │   ├── components/
│   │   │   │   │   ├── RunExplorer.tsx
│   │   │   │   │   ├── RunDetail.tsx
│   │   │   │   │   ├── RunFilters.tsx
│   │   │   │   │   └── RunMetrics.tsx
│   │   │   │   ├── hooks/
│   │   │   │   ├── stores/
│   │   │   │   ├── services/
│   │   │   │   ├── types/
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   ├── investigation/
│   │   │   │   ├── components/
│   │   │   │   │   ├── InvestigationWorkspace.tsx
│   │   │   │   │   ├── VideoPlayer.tsx
│   │   │   │   │   ├── SignalPlot.tsx
│   │   │   │   │   ├── SignalSelector.tsx
│   │   │   │   │   ├── EventTimeline.tsx
│   │   │   │   │   ├── SharedTimeline.tsx
│   │   │   │   │   └── DataQualityPanel.tsx
│   │   │   │   ├── hooks/
│   │   │   │   │   ├── useTimeSync.ts
│   │   │   │   │   └── useSignalData.ts
│   │   │   │   ├── stores/
│   │   │   │   │   └── investigationStore.ts
│   │   │   │   ├── services/
│   │   │   │   ├── types/
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   ├── features/              # ADAS feature views (BSM, CWA, etc.)
│   │   │   ├── imports/               # Package import & upload
│   │   │   ├── compare/               # Build/campaign comparison
│   │   │   ├── data-chain/            # Data-chain monitoring
│   │   │   ├── annotations/           # Investigation notes
│   │   │   ├── reports/               # Report export
│   │   │   └── admin/                 # User/role management
│   │   │
│   │   ├── shared/                    # Cross-feature shared code
│   │   │   ├── components/
│   │   │   │   ├── ui/                # shadcn/ui components (auto-generated)
│   │   │   │   ├── layout/
│   │   │   │   │   ├── Sidebar.tsx
│   │   │   │   │   ├── Header.tsx
│   │   │   │   │   ├── Breadcrumbs.tsx
│   │   │   │   │   └── PageWrapper.tsx
│   │   │   │   ├── DataTable.tsx
│   │   │   │   ├── FilterBar.tsx
│   │   │   │   ├── StatusBadge.tsx
│   │   │   │   ├── EmptyState.tsx
│   │   │   │   ├── LoadingState.tsx
│   │   │   │   └── ErrorBoundary.tsx
│   │   │   ├── hooks/
│   │   │   │   ├── useFilters.ts
│   │   │   │   ├── usePagination.ts
│   │   │   │   └── useDebounce.ts
│   │   │   ├── lib/
│   │   │   │   ├── axios.ts           # Axios instance with interceptors
│   │   │   │   ├── utils.ts           # cn() and common utils
│   │   │   │   └── constants.ts
│   │   │   ├── types/
│   │   │   │   ├── api.types.ts       # Shared API response types
│   │   │   │   └── common.types.ts
│   │   │   └── providers/
│   │   │       ├── AuthProvider.tsx
│   │   │       ├── QueryProvider.tsx
│   │   │       └── ThemeProvider.tsx
│   │   │
│   │   └── styles/
│   │       └── globals.css
│   │
│   ├── next.config.ts
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   ├── package.json
│   └── components.json               # shadcn/ui config
│
├── backend/                           # NestJS application
│   ├── src/
│   │   ├── main.ts                    # Bootstrap + Swagger setup
│   │   ├── app.module.ts              # Root module
│   │   │
│   │   ├── modules/                   # Feature modules (NestJS modules)
│   │   │   ├── auth/
│   │   │   │   ├── auth.module.ts
│   │   │   │   ├── auth.controller.ts
│   │   │   │   ├── auth.service.ts
│   │   │   │   ├── strategies/
│   │   │   │   │   ├── google.strategy.ts
│   │   │   │   │   └── github.strategy.ts
│   │   │   │   ├── guards/
│   │   │   │   │   ├── jwt-auth.guard.ts
│   │   │   │   │   └── roles.guard.ts
│   │   │   │   ├── decorators/
│   │   │   │   │   ├── current-user.decorator.ts
│   │   │   │   │   └── roles.decorator.ts
│   │   │   │   └── dto/
│   │   │   │
│   │   │   ├── users/
│   │   │   │   ├── users.module.ts
│   │   │   │   ├── users.controller.ts
│   │   │   │   ├── users.service.ts
│   │   │   │   └── dto/
│   │   │   │
│   │   │   ├── campaigns/
│   │   │   │   ├── campaigns.module.ts
│   │   │   │   ├── campaigns.controller.ts
│   │   │   │   ├── campaigns.service.ts
│   │   │   │   └── dto/
│   │   │   │
│   │   │   ├── runs/
│   │   │   │   ├── runs.module.ts
│   │   │   │   ├── runs.controller.ts
│   │   │   │   ├── runs.service.ts
│   │   │   │   └── dto/
│   │   │   │
│   │   │   ├── imports/
│   │   │   │   ├── imports.module.ts
│   │   │   │   ├── imports.controller.ts
│   │   │   │   ├── imports.service.ts
│   │   │   │   ├── processors/        # pg-boss job processors
│   │   │   │   │   └── import.processor.ts
│   │   │   │   ├── adapters/          # Format adapters (CSV/JSON first)
│   │   │   │   │   ├── adapter.interface.ts
│   │   │   │   │   └── csv-json.adapter.ts
│   │   │   │   └── dto/
│   │   │   │
│   │   │   ├── signals/
│   │   │   ├── events/
│   │   │   ├── metrics/
│   │   │   ├── annotations/
│   │   │   ├── artifacts/
│   │   │   ├── features/
│   │   │   ├── compare/
│   │   │   ├── data-chain/
│   │   │   ├── reports/
│   │   │   └── admin/
│   │   │
│   │   ├── database/
│   │   │   ├── postgres/
│   │   │   │   ├── drizzle.module.ts
│   │   │   │   ├── drizzle.provider.ts
│   │   │   │   ├── schema/             # Drizzle schema files
│   │   │   │   │   ├── users.schema.ts
│   │   │   │   │   ├── campaigns.schema.ts
│   │   │   │   │   ├── runs.schema.ts
│   │   │   │   │   ├── features.schema.ts
│   │   │   │   │   ├── scenarios.schema.ts
│   │   │   │   │   ├── metrics.schema.ts
│   │   │   │   │   ├── annotations.schema.ts
│   │   │   │   │   ├── import-jobs.schema.ts
│   │   │   │   │   ├── audit-logs.schema.ts
│   │   │   │   │   └── index.ts        # barrel export
│   │   │   │   └── migrations/
│   │   │   │
│   │   │   └── mongo/
│   │   │       ├── mongo.module.ts
│   │   │       └── schemas/            # Mongoose schemas
│   │   │           ├── signal-segment.schema.ts
│   │   │           ├── package-manifest.schema.ts
│   │   │           ├── ingestion-log.schema.ts
│   │   │           ├── chain-stage.schema.ts
│   │   │           ├── event-data.schema.ts
│   │   │           └── artifact-metadata.schema.ts
│   │   │
│   │   ├── common/                     # Shared backend utilities
│   │   │   ├── filters/
│   │   │   │   └── http-exception.filter.ts
│   │   │   ├── interceptors/
│   │   │   │   ├── logging.interceptor.ts
│   │   │   │   └── transform.interceptor.ts
│   │   │   ├── pipes/
│   │   │   │   └── validation.pipe.ts
│   │   │   ├── decorators/
│   │   │   ├── dto/
│   │   │   │   └── pagination.dto.ts
│   │   │   ├── interfaces/
│   │   │   └── utils/
│   │   │
│   │   ├── storage/                    # Object storage abstraction
│   │   │   ├── storage.module.ts
│   │   │   ├── storage.service.ts
│   │   │   └── storage.interface.ts
│   │   │
│   │   └── config/
│   │       ├── app.config.ts
│   │       ├── database.config.ts
│   │       ├── auth.config.ts
│   │       └── storage.config.ts
│   │
│   ├── drizzle.config.ts              # Drizzle Kit config
│   ├── nest-cli.json
│   ├── tsconfig.json
│   ├── tsconfig.build.json
│   └── package.json
│
├── shared/                            # Shared types/contracts between FE & BE
│   ├── types/
│   │   ├── api-responses.ts
│   │   ├── domain-entities.ts
│   │   └── enums.ts
│   ├── contracts/
│   │   ├── manifest.schema.ts         # Zod schemas for package validation
│   │   ├── campaign.schema.ts
│   │   ├── run.schema.ts
│   │   └── signal.schema.ts
│   ├── constants/
│   │   └── statuses.ts
│   ├── package.json
│   └── tsconfig.json
│
├── docs/                              # All documentation
│   ├── Instructions.md                # THIS FILE
│   ├── ADAS_Validation_Workbench_PRD(Clario)_v1.0.pdf
│   ├── ADAS_Validation_Workbench_One_Page_Brief.pdf
│   ├── api/                           # Swagger JSON exports & API notes
│   │   └── README.md
│   ├── features/                      # Per-feature documentation
│   │   ├── auth/
│   │   │   └── README.md
│   │   ├── campaigns/
│   │   ├── runs/
│   │   ├── investigation/
│   │   ├── imports/
│   │   ├── compare/
│   │   ├── data-chain/
│   │   ├── annotations/
│   │   ├── reports/
│   │   └── admin/
│   └── architecture/
│       ├── database-schema.md
│       ├── data-flow.md
│       └── decisions/                 # Architecture Decision Records (ADRs)
│
├── examples/
│   └── package-v1/                    # Documented synthetic test package
│
├── scripts/
│   ├── seed.ts                        # Database seeding
│   └── generate-sample-package.ts     # Generate synthetic test packages
│
├── docker-compose.yml                 # PostgreSQL, MongoDB, MinIO
├── .env.example
├── .gitignore
├── package.json                       # Root package.json (workspace config)
├── turbo.json                         # Turborepo config (optional)
└── README.md
```

---

## 4. Data Storage Split

### PostgreSQL (Drizzle ORM) — Relational / Structured
All data with strict schemas, relationships, and query requirements:

| Table | Purpose |
|-------|---------|
| `users` | OAuth profiles, roles, preferences |
| `workspaces` | Access boundaries, project grouping |
| `campaigns` | Validation campaigns with metadata |
| `adas_features` | Feature definitions (BSM, CWA, LDP, CMSR, extensible) |
| `scenarios` | Driving situation definitions |
| `test_cases` | Test procedure definitions |
| `test_runs` | Individual test executions (core entity) |
| `measurements` | Logical measurement recordings per run |
| `metric_definitions` | Metric catalog (name, unit, version, formula) |
| `metric_observations` | Metric values per run |
| `annotations` | Human investigation notes |
| `import_jobs` | Ingestion lifecycle tracking |
| `audit_logs` | Security and action audit trail |
| `saved_filters` | User filter presets |
| `artifacts` | Artifact registry (checksum, type, storage URI) |

### MongoDB (Mongoose) — Non-relational / Flexible
Data with variable/nested structures, high-volume writes, or schema evolution:

| Collection | Purpose |
|------------|---------|
| `signal_segments` | Time-series signal data (timestamp/value pairs with channel metadata) |
| `package_manifests` | Raw imported package manifests (varying structure per version) |
| `ingestion_logs` | Detailed per-file processing logs (warnings, errors, diagnostics) |
| `chain_stage_results` | Pipeline stage status records (variable fields per stage type) |
| `event_data` | Run events with flexible payload (source-dependent structure) |
| `artifact_extended_metadata` | Nested artifact metadata (codec info, frame rates, channel lists) |
| `signal_definitions` | Signal catalog with conversion/calibration metadata |

---

## 5. Naming Conventions

### Frontend Files
| Type | Convention | Example |
|------|-----------|---------|
| React components | `ThisCase.tsx` | `CampaignCard.tsx`, `RunExplorer.tsx` |
| Pages / layouts (Next.js convention) | `lowercase` | `page.tsx`, `layout.tsx`, `loading.tsx` |
| TypeScript modules | `likeThis.ts` | `campaignService.ts`, `useAuth.ts` |
| Stores (Zustand) | `likeThisStore.ts` | `authStore.ts`, `campaignStore.ts` |
| Hooks | `useThisName.ts` | `useCampaigns.ts`, `useTimeSync.ts` |
| Types | `likeThis.types.ts` | `campaign.types.ts`, `api.types.ts` |
| Constants | `likeThis.ts` | `constants.ts`, `statuses.ts` |

### Backend Files
| Type | Convention | Example |
|------|-----------|---------|
| Modules | `feature.module.ts` | `campaigns.module.ts` |
| Controllers | `feature.controller.ts` | `campaigns.controller.ts` |
| Services | `feature.service.ts` | `campaigns.service.ts` |
| DTOs | `verb-noun.dto.ts` | `create-campaign.dto.ts` |
| Schemas (Drizzle) | `feature.schema.ts` | `campaigns.schema.ts` |
| Schemas (Mongoose) | `feature.schema.ts` | `signal-segment.schema.ts` |
| Guards | `name.guard.ts` | `jwt-auth.guard.ts` |
| Strategies | `provider.strategy.ts` | `google.strategy.ts` |

### General
| Item | Convention |
|------|-----------|
| Folders | `kebab-case` |
| Environment variables | `SCREAMING_SNAKE_CASE` |
| Database tables (PG) | `snake_case` |
| MongoDB collections | `snake_case` |
| API endpoints | `kebab-case` (e.g., `/api/import-jobs`) |
| TypeScript interfaces | `PascalCase` with `I` prefix only for DI interfaces |
| TypeScript types | `PascalCase` |
| Enums | `PascalCase` with `SCREAMING_SNAKE` values |

---

## 6. Architecture Principles

### 6.1 Microservice-Ready Monolith
- Each NestJS **module** is a self-contained bounded context
- Modules communicate through **well-defined service interfaces**, never direct DB access across modules
- Each module owns its own database schemas/collections
- Shared types live in the `shared/` package, not scattered
- The module structure maps 1:1 to potential future microservices
- Use **dependency injection** everywhere — no hardcoded dependencies

### 6.2 Frontend Feature Architecture
- Each feature folder is **self-contained**: components, hooks, stores, services, types
- Features never import directly from another feature's internals — use barrel exports (`index.ts`)
- Cross-feature shared code lives in `shared/`
- Each feature's store (Zustand) is independent and composable
- API calls go through feature-specific service files using the shared Axios instance

### 6.3 API Design
- RESTful endpoints with consistent response envelope:
  ```json
  {
    "success": true,
    "data": { ... },
    "meta": { "page": 1, "limit": 20, "total": 100 },
    "timestamp": "2026-11-29T10:00:00Z"
  }
  ```
- Error responses:
  ```json
  {
    "success": false,
    "error": {
      "code": "CHECKSUM_MISMATCH",
      "message": "Human-readable description",
      "details": { ... }
    },
    "timestamp": "2026-11-29T10:00:00Z"
  }
  ```
- All list endpoints: server-side pagination, filtering, sorting
- Use Swagger decorators (`@ApiTags`, `@ApiOperation`, `@ApiResponse`) on **every** endpoint
- Validate all input with `class-validator` + `class-transformer`

### 6.4 Data Integrity (from PRD)
- **Source result is authoritative** — never invent pass/fail verdicts
- **No silent data repair** — surface all warnings/gaps
- **Preserve original artifacts** immutably with checksums
- **Idempotent imports** — re-importing the same package doesn't create duplicates
- **Separate test outcome from data quality** — they are independent dimensions

---

## 7. Authentication & Authorization

### OAuth Flow
1. Frontend redirects to `/api/auth/google` or `/api/auth/github`
2. NestJS Passport strategy handles OAuth callback
3. On success: create/update user in PostgreSQL, issue JWT
4. JWT stored in httpOnly cookie (or localStorage if needed for Render constraints)
5. Frontend Axios interceptor attaches JWT to all API requests

### Role-Based Access Control (RBAC)
| Role | Permissions |
|------|-------------|
| `VIEWER` | Read campaigns/runs, inspect permitted artifacts, export reports |
| `ENGINEER` | Viewer + import packages, create annotations/bookmarks, save views |
| `ADMIN` | Engineer + manage users/roles, import policies, job diagnostics |

- Roles enforced **server-side** via NestJS guards — not just UI hiding
- Default role on first OAuth sign-in: `VIEWER` (admin promotes)

---

## 8. Background Jobs (pg-boss)

**Why pg-boss:** PostgreSQL-backed, zero additional infrastructure, works on Render free tier.

### Job Types
| Job | Purpose | Priority |
|-----|---------|----------|
| `import.process` | Parse and normalize uploaded package | P0 |
| `import.validate-checksums` | Verify file integrity | P0 |
| `signal.extract` | Extract signal segments to MongoDB | P0 |
| `report.generate` | Generate export report | P1 |
| `artifact.thumbnail` | Generate video thumbnails | P2 |

### Job Lifecycle
- Jobs created when user uploads a package
- Worker polls pg-boss in the **same NestJS process** (no separate worker for MVP/Render)
- Job states: `created` → `active` → `completed` / `failed` / `expired`
- Failed jobs are retried with exponential backoff (max 3 attempts)
- Dead jobs surface in admin diagnostics

---

## 9. Object Storage

### Local Development: MinIO
- Runs in Docker Compose
- S3-compatible API
- Buckets: `original-artifacts`, `derived-artifacts`, `signal-data`, `thumbnails`

### Production: Cloudflare R2 (or equivalent free S3-compatible)
- Same S3 API — the `StorageService` abstraction makes this seamless
- Signed URLs for secure artifact access (short-lived)
- Never expose permanent bucket credentials

---

## 10. Swagger / API Documentation

### Setup
- Configured in `main.ts` using `SwaggerModule.setup()`
- Available at `http://localhost:3001/api/docs` in development
- Auto-generated from controller decorators

### Rules
- **Every controller method** gets `@ApiOperation`, `@ApiResponse`, `@ApiParam`/`@ApiQuery`
- **Every DTO** gets `@ApiProperty` on each field
- Group endpoints with `@ApiTags('feature-name')`
- After building or updating any API, the Swagger spec is automatically current
- Export Swagger JSON to `docs/api/swagger.json` periodically

---

## 11. Feature Implementation Order (PRD Phases)

### Phase 1 — Working Data Foundation (MVP Core)
1. **Project scaffolding** — monorepo setup, Docker Compose, configs
2. **Auth** — OAuth (Google + GitHub), JWT, RBAC guards
3. **Database schemas** — PostgreSQL (Drizzle) + MongoDB (Mongoose) setup
4. **Imports** — Package upload, manifest validation, import job lifecycle
5. **Ingestion worker** — CSV/JSON adapter, checksum validation, normalization

### Phase 2 — Validation Discovery UI
6. **Campaigns** — CRUD, search, filters, campaign overview
7. **Features** — ADAS feature views, feature-level metrics
8. **Runs** — Run explorer, run detail, server-side filtering

### Phase 3 — Evidence Investigation
9. **Signals** — Signal window API, signal selector, signal plots
10. **Investigation workspace** — Video player, synchronized timeline, event markers
11. **Annotations** — Create/edit annotations with evidence references
12. **Reports** — Export run/campaign reports

### Phase 4 — Data-Chain & Comparison
13. **Data-chain** — Import chain-stage records, stage status views
14. **Compare** — Build/campaign comparison with compatibility checks

### Phase 5 — Admin & Polish
15. **Admin** — User/role management, import diagnostics, audit views
16. **Saved filters** — Personal filter presets
17. **Coverage** — Only when expected populations are defined

---

## 12. Documentation Requirements

### After Each Feature Completion
1. Create/update `docs/features/<feature>/README.md` with:
   - Feature overview and user stories addressed
   - API endpoints (summary table linking to Swagger)
   - Database schema changes
   - Frontend pages and components added
   - State management approach
   - Known limitations / future work
2. Update Swagger decorators (auto-updates API docs)
3. Update `docs/architecture/database-schema.md` if schema changed

### Documentation Structure
```
docs/
├── Instructions.md              # This file
├── api/
│   ├── README.md               # API overview and conventions
│   └── swagger.json            # Exported Swagger spec
├── features/
│   ├── auth/README.md
│   ├── campaigns/README.md
│   ├── runs/README.md
│   ├── investigation/README.md
│   ├── imports/README.md
│   ├── compare/README.md
│   ├── data-chain/README.md
│   ├── annotations/README.md
│   ├── reports/README.md
│   └── admin/README.md
└── architecture/
    ├── database-schema.md
    ├── data-flow.md
    └── decisions/
        ├── ADR-001-product-boundary.md
        ├── ADR-002-monolith-with-worker.md
        ├── ADR-003-source-of-truth.md
        └── ...
```

---

## 13. Environment Configuration

### `.env.example`
```env
# App
NODE_ENV=development
PORT=3001

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:3001/api

# PostgreSQL
DATABASE_URL=postgresql://clario:clario@localhost:5432/clario

# MongoDB
MONGODB_URI=mongodb://clario:clario@localhost:27017/clario

# Auth - Google OAuth
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_CALLBACK_URL=http://localhost:3001/api/auth/google/callback

# Auth - GitHub OAuth
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
GITHUB_CALLBACK_URL=http://localhost:3001/api/auth/github/callback

# JWT
JWT_SECRET=change-me-in-production
JWT_EXPIRATION=7d

# MinIO / S3
S3_ENDPOINT=http://localhost:9000
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin
S3_BUCKET_ARTIFACTS=original-artifacts
S3_BUCKET_DERIVED=derived-artifacts
S3_REGION=us-east-1
S3_FORCE_PATH_STYLE=true

# Frontend URL (for OAuth redirects)
FRONTEND_URL=http://localhost:3000
```

---

## 14. Docker Compose Services

```yaml
services:
  postgres:
    image: postgres:16-alpine
    ports: ["5432:5432"]
    environment:
      POSTGRES_DB: clario
      POSTGRES_USER: clario
      POSTGRES_PASSWORD: clario
    volumes:
      - pgdata:/var/lib/postgresql/data

  mongodb:
    image: mongo:7
    ports: ["27017:27017"]
    environment:
      MONGO_INITDB_ROOT_USERNAME: clario
      MONGO_INITDB_ROOT_PASSWORD: clario
      MONGO_INITDB_DATABASE: clario
    volumes:
      - mongodata:/data/db

  minio:
    image: minio/minio
    ports:
      - "9000:9000"
      - "9001:9001"
    environment:
      MINIO_ROOT_USER: minioadmin
      MINIO_ROOT_PASSWORD: minioadmin
    command: server /data --console-address ":9001"
    volumes:
      - miniodata:/data

volumes:
  pgdata:
  mongodata:
  miniodata:
```

---

## 15. Gravitas Compliance

All implementation work follows the Gravitas engineering reliability runtime:

1. **Ground before mutating** — Read target files before editing
2. **Stay in declared scope** — Only modify files within the feature being implemented
3. **Completion needs evidence** — Verify with actual test/build output
4. **Never exact-retry a failure** — Change approach on failure
5. **Satisfy the contract** — Meet acceptance criteria from PRD
6. **Say what you can't verify** — Mark uncertain claims explicitly

### For each feature implementation:
- Emit a **policy record** (planning level: direct/compact/deep)
- Emit **decision records** for non-trivial changes
- Provide **evidence** (build output, test results)
- End with **What Changed / Evidence / Why** output format

---

## 16. Quality Standards

### Every Feature Must Have:
- [ ] Acceptance criteria from PRD met
- [ ] Permission checks enforced server-side
- [ ] Empty, loading, error, partial-data states handled in UI
- [ ] Data provenance visible (source, import, timestamps)
- [ ] Swagger decorators on all API endpoints
- [ ] Feature documentation in `docs/features/<feature>/`
- [ ] No hard-coded dashboard figures
- [ ] Accessible UI (keyboard navigation, color-independent status)

### Code Quality:
- TypeScript strict mode enabled
- ESLint + Prettier configured
- No `any` types without explicit justification
- Meaningful error messages (not generic "Something went wrong")

---

## 17. Render Deployment Notes

### Free Tier Constraints:
- **Web services**: Spin down after 15 min inactivity (cold start ~30s)
- **PostgreSQL**: 1 GB storage, auto-suspend after 90 days inactivity
- **No Redis** on free tier — hence pg-boss for job queue
- **No persistent disk** — MinIO won't work in production on Render; use Cloudflare R2

### Deployment Plan:
| Service | Render Type | Notes |
|---------|-------------|-------|
| Frontend (Next.js) | Static Site or Web Service | SSR needs Web Service |
| Backend (NestJS) | Web Service | Includes pg-boss worker in-process |
| PostgreSQL | Managed Database | Free tier (1 GB) |
| MongoDB | External (MongoDB Atlas free) | Render doesn't offer free MongoDB |
| Object Storage | Cloudflare R2 | 10 GB free, S3-compatible |
