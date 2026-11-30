# Compare Feature

## Overview
Compares two software builds with explicit environment and population compatibility checks, surfacing structured warnings when populations are incomplete or mixed.

## API Endpoints
- `GET /api/compare?baselineBuild=...&targetBuild=...&environment=...`

## Frontend
- `web/features/compare/components/CompareView.tsx`
- `web/app/(main)/compare/page.tsx`
