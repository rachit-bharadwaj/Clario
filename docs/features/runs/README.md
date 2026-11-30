# Test Runs Feature

## Overview
Searchable, filterable Test Run Explorer and Test Run Detail view displaying source outcomes, environment, software build, time alignment state, metrics, and attached artifacts.

## API Endpoints
- `POST /api/runs` — Create a test run record (`ENGINEER`, `ADMIN`)
- `GET /api/runs` — Search and filter test runs with pagination
- `GET /api/runs/:id` — Get test run details with artifacts and metrics

## Frontend
- `web/features/runs/` — `RunExplorer.tsx`, `RunDetail.tsx`, `runService.ts`
- `web/app/(main)/runs/page.tsx` & `web/app/(main)/runs/[id]/page.tsx`
