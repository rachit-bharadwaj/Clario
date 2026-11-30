# Campaigns Feature

## Overview
Manages ADAS validation campaigns with server-side search, platform filtering, and source-backed KPI summaries (numerator/denominator/pass rate).

## API Endpoints
- `POST /api/campaigns` — Create campaign (`ENGINEER`, `ADMIN`)
- `GET /api/campaigns` — List campaigns with pagination & search
- `GET /api/campaigns/:id` — Get campaign details
- `GET /api/campaigns/:id/summary` — Get campaign outcome breakdown & pass rate

## Frontend
- `web/features/campaigns/` — `CampaignList.tsx`, `CampaignCard.tsx`, `campaignService.ts`, `campaignStore.ts`
- `web/app/(main)/campaigns/page.tsx`
