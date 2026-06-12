---
name: Kit Hunter Checkpoint B
description: Brand rename (Jersey Genie→Kit Hunter, LDF→PitchSide) and Locker Room feature — decisions and constraints.
---

## Brand rename scope
- "Jersey Genie" → "Kit Hunter" in: `index.html` (all meta tags), `Partners.tsx` (text + FlowNode labels), `AdminDashboard.tsx` header.
- "LDF" → PitchSide SVG img in: `ComingSoonOverlay.tsx` header right slot.
- "by PitchSide Football" was already in ComingSoonOverlay logo block from prior session.
- `artifacts/jersey-genie/public/brand/` holds all 5 PitchSide SVG assets:
  - `ps-wordmark.svg` (ps-05) — wide wordmark, used as tiny header mark
  - `ps-logo-sm.svg` (ps-06) — medium mark, used in Locker Room title area
  - `ps-logo-xs.svg` (ps-07) — compact mark
  - `ps-text-lg.svg` (ps-19) — large text variant
  - `ps-logo-lg.svg` (ps-22) — large mark
- SVG paths default to black fill — apply `filter: brightness(0) invert(1)` for white on dark background.

## Locker Room (Locker.tsx)
- Completely rebuilt for Checkpoint B. The old Locker.tsx was a static vintage jerseys rack; new one is a real user claims view.
- Fetches `/api/user/my-claims` with `x-auth-token` header (user UUID from localStorage `jg_auth_token`).
- Shows: claim cards (flag, team, jersey type badge, price, payment status pill), stats bar, prediction banner.
- Jersey type is inferred from price: >= 2500 = AUTHENTIC, else REPLICA (no jersey_type column in claims table).
- States: LoginPrompt (no auth token) → EmptyState (no claims) → populated card list.
- Navigation: accessed via "MY KITS — LOCKER ROOM" button in LoggedInPanel (AuthOverlay).

## API endpoint — /api/user/my-claims
- Route: `GET /api/user/my-claims` in `artifacts/api-server/src/routes/user.ts`.
- Auth: `x-auth-token` header must match a valid user UUID in usersTable.
- Joins claimsTable + participantsTable via LEFT JOIN on participant_id.
- Returns: id, participant_id, price, payment_status, prediction_active, refund_eligible, refund_issued, created_at, fulfilled, team (participant name), flag_asset.
- `participantsTable` is exported from `@workspace/db` via `export * from "./schema"`.

## Navigation to Locker Room
- AuthOverlay LoggedInPanel (regular users): "MY KITS — LOCKER ROOM" button calls `setPosition("locker")` + closes overlay.
- Admin users skip this button (they go to admin dashboard instead).
- Back from Locker → calls `setPosition("kitroom")`.
