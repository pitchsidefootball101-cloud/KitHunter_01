---
name: Kit Hunter Checkpoint C
description: Prediction flow, Locker Room prediction UI, Admin Participants Panel — decisions and constraints.
---

## Prediction API — PUT/DELETE /api/user/prediction
- Route: `PUT /api/user/prediction` in `artifacts/api-server/src/routes/user.ts`
- Auth: `x-auth-token` header (user UUID)
- Body: `{ claim_id: string }`
- Validates claim belongs to user AND payment_status === "PAID" (only paid kits can be predictions)
- Sets ALL user claims to `prediction_active = false`, then sets target to `true`
- Updates `users.prediction` to the participant name (not ID)
- `DELETE /api/user/prediction` — clears all prediction_active flags and sets users.prediction = null
- Prediction can only be on one claim at a time (enforced server-side)

## Locker Room — Prediction UI
- Each kit card shows prediction controls only when `payment_status === "PAID"`
- If `claim.prediction_active === true` → shows "YOUR PICK" badge + flare border + "CLEAR" button
- If no prediction set and claim is PAID → shows "PICK ⭐" button
- If different claim is prediction and this is PAID → shows "CHANGE" button
- Prediction toast feedback appears after API call, auto-dismisses after 2500ms
- Active prediction summary shown in the header area of Locker Room
- "SET YOUR WORLD CUP PICK" prompt shown if user has paid kits but no prediction set

## Admin Participants Panel (Module 5B)
- Uses `useGetWeights` hook (returns participant_id, name, baseline_weight, current_multiplier, band, status)
- Summary stats: Active count, Eliminated count, Band 1 and Band 2 active/total breakdown
- Filters: search by name, filter by status (ALL/ACTIVE/ELIMINATED), filter by band (ALL/B1/B2/B3/B4)
- Table: flag (via getFlagUrl with empty flag_asset → name-based ISO lookup), team name, band badge (colored), status (IN/OUT), baseline weight, multiplier
- Eliminated rows shown at 40% opacity
- Empty state prompts to run API-Football sync
- Located in AdminDashboard.tsx after PhaseManagement, before UserTracking

## Band colour coding
- Band 1: text-flare (red/warm) — top tier demand
- Band 2: text-gold — high tier demand
- Band 3: text-neon (green) — mid tier demand
- Band 4: text-ash — base/unknown tier

## LaunchPadAdmin fixes
- "Supabase auth not connected" → "DB-backed auth active — register/login live" (status: PENDING→READY)
- "Full user registration data connects when Supabase auth is live (Stage 2)" → "User registration data is DB-backed and live."
