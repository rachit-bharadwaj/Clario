# Investigation Workspace, Signals, Events, Annotations & Reports

## Overview
Evidence investigation layer for inspecting bounded signal time windows, timeline events, time-alignment state, human annotations, and traceable JSON report exports.

## API Endpoints
- `GET /api/runs/:runId/signals` — List available signal definitions
- `GET /api/runs/:runId/signals/:key/window?start=...&end=...` — Bounded, downsampled signal window
- `GET /api/runs/:runId/events` — Run timeline events
- `GET /api/runs/:runId/annotations` — List annotations
- `POST /api/runs/:runId/annotations` — Create annotation (`ENGINEER`, `ADMIN`)
- `GET /api/reports/runs/:id/export` — Export traceable run report

## Frontend
- `web/features/investigation/` — `InvestigationWorkspace.tsx`, `investigationService.ts`
- `web/app/(main)/runs/[id]/investigate/page.tsx`
