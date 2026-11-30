# Data Chain Feature

## Overview
Monitors ingestion and processing pipeline stage health from MongoDB `chain_stage_results`, kept strictly separate from ADAS functional test outcomes.

## API Endpoints
- `GET /api/data-chain/runs/:runId` — Stage results for a run
- `GET /api/data-chain/summary` — Aggregated stage statuses & average durations

## Frontend
- `web/app/(main)/data-chain/page.tsx`
