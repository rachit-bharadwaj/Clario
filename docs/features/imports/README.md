# Imports & Ingestion Feature

## Overview
Handles validation package manifest uploads, Zod schema validation, SHA-256 checksum idempotency, immutable storage in MinIO/S3, and background processing via `pg-boss`.

## API Endpoints
All endpoints are documented in Swagger at `/api/docs` under the `imports` tag:
- `POST /api/imports` — Upload a package manifest (`ENGINEER`, `ADMIN`)
- `GET /api/imports` — List import jobs with pagination
- `GET /api/imports/:id` — Get import job status and MongoDB ingestion logs
- `POST /api/imports/:id/retry` — Retry a failed/partial import job (`ENGINEER`, `ADMIN`)
