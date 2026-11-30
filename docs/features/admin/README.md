# Admin & Saved Filters

## Overview
Role-based administration (`ADMIN` only) for user role management, audit log inspection, and failed import diagnostics, plus personal saved filter presets.

## API Endpoints
- `GET /api/admin/users` — List users (`ADMIN`)
- `PATCH /api/admin/users/:id/role` — Update user role (`ADMIN`)
- `GET /api/admin/audit-logs` — Paginated audit logs (`ADMIN`)
- `GET /api/admin/failed-imports` — Failed import jobs (`ADMIN`)
- `GET /api/saved-filters`, `POST /api/saved-filters`, `DELETE /api/saved-filters/:id`

## Frontend
- `web/app/(main)/admin/page.tsx`
