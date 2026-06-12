---
name: Jersey Genie Stage 3 API wiring
description: Decisions and constraints from the Stage 3 API connections build — auth, pricing, flags, payments, admin integrations.
---

## Auth
- `users` table now has `password_hash TEXT` (nullable) — added via drizzle-kit push.
- `POST /api/auth/register` and `POST /api/auth/login` live in `artifacts/api-server/src/routes/auth.ts`.
- bcryptjs (pure JS, no native bindings) is installed in api-server — use this, not `bcrypt`.
- Token is the user UUID stored in `localStorage` as `jg_auth_token` — simple for Phase 1, upgrade to JWT later.
- Admin auth stays env-var based (VITE_ADMIN_EMAIL / VITE_ADMIN_PASSWORD / VITE_ADMIN_KEY) — no DB lookup.
- Session XP migrates to new account on register via `session_id` body param.

**Why:** No Supabase credentials exist — DB is Replit PostgreSQL via Drizzle. All "Supabase Auth" references in the spec mean this custom auth implementation.

## Price multiplier logic (spin-engine.ts)
- Confirmed price floors: replica R1600, authentic R2500.
- Band multipliers: Band 1 → 1.6–1.9, Band 2 → 1.3–1.5, Band 3 → 1.1–1.2, Band 4 → 1.0 (floor only).
- Phase multipliers wired in spin.ts (PRE_TOURNAMENT 1.0 → FINAL 2.0).
- Old PriceBandDef / selectPriceBand kept for backward compatibility but calculatePrice now takes `(participantBand, phaseMultiplier, jerseyType)`.

## Flags (flagcdn.com)
- `getFlagUrl(participant, size)` utility in `artifacts/jersey-genie/src/lib/utils.ts`.
- Priority: flag_asset if it's a full URL → TEAM_ISO_MAP name lookup → prefix match → placeholder.
- TEAM_ISO_MAP covers ~50 World Cup teams. When API-Football sync runs, flag_asset gets the logo URL.

## Google Sheets (claim.ts)
- `writeOrderToGoogleSheets()` called on PAID webhook. Silently WARNs when credentials missing.
- Credentials needed: GOOGLE_SHEETS_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY.
- When credentials present: install `googleapis` in api-server then uncomment the stubbed block.

## API-Football sync (admin.ts)
- `POST /api/admin/sync/api-football` — returns MISSING_KEY when API_FOOTBALL_KEY not set.
- When key set: fetches `v3.football.api-sports.io/teams?league=1&season=2026`, upserts by name.
- Sets `flag_asset` to team logo URL from API-Football response.

## Payment portal (PaymentOverlay.tsx)
- 4 provider tiles: Peach (PEACH_PAYMENTS_KEY), Yoco (YOCO_SECRET_KEY), Stripe (STRIPE_SECRET_KEY + STRIPE_PUBLIC_KEY), PayFast (PAYFAST_MERCHANT_ID + PAYFAST_MERCHANT_KEY).
- All tiles show "SOON" — `isActive` is hardcoded `false` until credentials are added.
- CONTINUE → advances to email overlay for dev/test flow.

## API Connections admin panel (AdminDashboard.tsx)
- Module 0 "API CONNECTIONS" — fetches `GET /api/admin/api-connections`, shows per-service status.
- "Sync API-Football" button calls `POST /api/admin/sync/api-football`.
- `GET /api/admin/api-connections` returns database + 6 external services with CONNECTED/MISSING_KEY status.

## Replit path routing
- No Vite proxy needed. Replit routes `/api` → port 8080 at the platform level.
- Direct `fetch("/api/auth/login")` from the frontend works without any proxy config.
