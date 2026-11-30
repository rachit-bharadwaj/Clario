# ADAS Features Module

## Overview
Configurable registry of ADAS functions under validation (e.g. `BSM`, `CWA`, `LDP`, `CMSR`) with feature-level outcome aggregates.

## API Endpoints
- `POST /api/features` — Register an ADAS feature (`ENGINEER`, `ADMIN`)
- `GET /api/features` — List all configured ADAS features
- `GET /api/features/:code/summary` — Feature-level aggregate summary
