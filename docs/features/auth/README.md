# Auth Feature

## Overview
OAuth 2.0 authentication using Google and GitHub via Passport.js in NestJS, issuing JWTs with server-side RBAC (`VIEWER`, `ENGINEER`, `ADMIN`).

## API Endpoints
All endpoints are documented in Swagger at `/api/docs` under the `auth` tag:
- `GET /api/auth/google` — Initiate Google OAuth login
- `GET /api/auth/google/callback` — Google OAuth callback
- `GET /api/auth/github` — Initiate GitHub OAuth login
- `GET /api/auth/github/callback` — GitHub OAuth callback
- `GET /api/auth/me` — Get current authenticated user
- `POST /api/auth/logout` — Clear auth cookie

## Frontend
- `web/features/auth/` — `LoginCard.tsx`, `authService.ts`, `authStore.ts`, `auth.types.ts`
- `web/app/(auth)/login/page.tsx` — Login page
- `web/app/(auth)/auth/callback/page.tsx` — OAuth callback handler
