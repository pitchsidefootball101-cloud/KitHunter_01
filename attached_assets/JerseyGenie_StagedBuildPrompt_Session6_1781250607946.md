# Jersey Genie — Staged Build Prompt

## Session 6 | Three Stages with Checkpoints

### Do not proceed past a checkpoint without explicit permission

-----

## CRITICAL INSTRUCTION

This prompt is divided into three stages with a checkpoint after each. At every checkpoint:

1. Stop all build work completely
1. Report what was completed, what is working, and any issues encountered
1. Wait for explicit permission before proceeding to the next stage
1. Do not begin the next stage until permission is given

This is not optional. Credits are being managed carefully. Partial completion of a working stage is more valuable than a broken full build.

-----

## STAGE 3 — API CONNECTIONS

Connect all external services. The application is already scaffolded with placeholder connection points. This stage populates those points with live data.

### 3.1 Supabase — Full Connection

Environment variables are already set. Connect all scaffolded database calls to Supabase.

Tables to confirm exist and are connected:

- `users`
- `spin_events`
- `claims`
- `xp_transactions`
- `inventory_items`
- `orders`
- `user_pins`
- `partner_activations`
- `analytics_events`
- `logs`
- `tournament_state`
- `participants`
- `spike_events`
- `price_bands`

For any table that does not yet exist in Supabase, create it using the schema defined in the Backend Architecture document. If that document is not available, use the data models defined in the Integration Map.

Auth connection:

- General user: email + magic link or OTP via Supabase Auth
- Admin user: email + password, `adm_` prefix detection, role stored in user metadata
- Confirm auth overlay connects to Supabase Auth on both login and registration flows
- Confirm session tokens are issued and stored correctly

### 3.2 API-Football — Port 1

```
Base URL: https://v3.football.api-sports.io
Key: process.env.API_FOOTBALL_KEY
```

Required data pulls:

**Participants (48 teams):**

```javascript
GET /teams?league=1&season=2026
// league=1 is FIFA World Cup
// Pull: team name, team ID, country code, logo URL
// Store in participants table
```

**Fixtures / Match Schedule:**

```javascript
GET /fixtures?league=1&season=2026
// Pull: match date, time, home team, away team, round, status
// Store relevant fields for spike period scheduling
```

**Standings / Rankings:**

```javascript
GET /standings?league=1&season=2026
// Pull: current group standings during tournament
// Used for phase transition awareness
```

Data normalisation — transform all API-Football responses into internal participant format before storing:

```javascript
const normaliseParticipant = (raw) => ({
  id:             raw.team.id.toString(),
  name:           raw.team.name,
  iso_code:       raw.team.code.toLowerCase(),
  logo_url:       raw.team.logo,
  confederation:  raw.team.country, // map to confederation separately
  band:           null,  // set by admin after odds data loaded
  baseline_weight: null, // set by admin after odds data loaded
  current_multiplier: 1.0,
  status:         'ACTIVE'
})
```

On successful pull: populate participants table, confirm count = 48, log success in debug terminal.

On failure: log error with severity ERROR, surface in admin API connections panel, do not break the application — use cached/placeholder data.

### 3.3 Flags — flagcdn.com

Replace all broken or missing flag references with flagcdn.com URLs:

```javascript
const getFlagUrl = (isoCode) =>
  `https://flagcdn.com/w80/${isoCode.toLowerCase()}.png`
```

Apply to:

- Kit room dossier / clipboard panel
- Tunnel wall claimed jersey slots
- Claim confirmation page
- Any other location where a flag is referenced

Add fallback for failed flag loads:

```javascript
onError={(e) => { e.target.style.display = 'none' }}
// or show a neutral placeholder
```

### 3.4 Google Sheets — Order Pipeline

```
Sheet ID: process.env.GOOGLE_SHEETS_ID
Service account: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL
Private key: process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY
```

On claim PAID event, write a new row to the order sheet:

```javascript
const orderRow = [
  claim.id,
  user.email,
  participant.name,
  claim.jersey_type,    // REPLICA or AUTHENTIC
  claim.size,
  claim.price_paid,
  new Date().toISOString(),
  'PENDING'             // fulfillment status
]
```

Confirm write on test order. Log success/failure in debug terminal.

### 3.5 Payment Portals

Four payment options are presented on the claim confirmation page. Each opens in a new tab on selection and confirm.

Configure redirect URLs for each:

```
PEACH_PAYMENTS: process.env.PEACH_PAYMENTS_KEY
YOCO:           process.env.YOCO_SECRET_KEY
STRIPE:         process.env.STRIPE_SECRET_KEY / STRIPE_PUBLIC_KEY
PAYFAST:        process.env.PAYFAST_MERCHANT_ID / PAYFAST_MERCHANT_KEY
```

For any provider whose credentials are not yet in env: render the option as visible but disabled with label “Coming soon” — do not remove it from the UI.

Webhook endpoint for payment confirmation:

```
POST /api/payment/webhook
```

Must handle PAID and FAILED status from all four providers. On PAID: update claim status, write to Google Sheet, credit XP. On FAILED: release inventory reservation, notify user.

### 3.6 Opening Match Spike Period

Add the first spike period to the spike_events table:

```javascript
{
  id: 'spike_opening_match_2026',
  match: 'FIFA World Cup 2026 — Opening Match',
  team_a: 'Mexico',   // confirm against API-Football fixture data
  team_b: 'Host TBC', // confirm against API-Football fixture data
  kickoff: '2026-06-11T20:00:00-06:00', // confirm timezone from fixture
  status: 'LIVE',
  narrative: 'The tournament is underway. Every team is still in contention. Spin now before the field starts to narrow.',
  display_from: '2026-06-11T00:00:00',
  display_until: '2026-06-12T03:00:00'
}
```

Confirm actual teams and kickoff time from API-Football fixture data before inserting.

### 3.7 Admin Dashboard — Live Data

Replace all placeholder values in the admin dashboard with live data from Supabase and API-Football:

- System status panel: pull real session count, spin count, claim count from Supabase
- Participant table in weight control: pull from participants table
- Order table: pull from orders table
- Analytics panel: pull from analytics_events table
- API connections panel: show real connection status for each service

### 3.8 Multiplier Logic — Connect to Pricing

Confirmed price floors:

```javascript
const PRICE_FLOORS = { replica: 1600, authentic: 2500 }
```

Confirmed band multiplier ranges:

```javascript
const BAND_MULTIPLIERS = {
  1: { min: 1.6, max: 1.9 }, // Favorites
  2: { min: 1.3, max: 1.5 }, // Contenders
  3: { min: 1.1, max: 1.2 }, // Fielders
  4: { min: 1.0, max: 1.0 }, // Outside — floor only
}
```

Price calculation:

```javascript
const calculatePrice = (band, jerseyType, phaseMultiplier) => {
  const floor = PRICE_FLOORS[jerseyType]
  const range = BAND_MULTIPLIERS[band]
  const multiplier = randomInRange(range.min, range.max)
  const raw = floor * multiplier * phaseMultiplier
  return roundToClean(Math.max(floor, raw))
}

const roundToClean = (price) => {
  if (price >= 2000) return Math.round(price / 200) * 200
  return Math.round(price / 100) * 100
}
```

Verify price output varies meaningfully by band. Test: Band 1 should produce significantly higher prices than Band 4. Log test results to debug terminal.

-----

## ✋ CHECKPOINT A

Stop here. Do not proceed to the bug sweep or Stage 5.

Report the following:

1. Which services connected successfully (Supabase, API-Football, Google Sheets, payment portals)
1. Which services failed or have missing credentials — and why
1. Whether participant data loaded correctly (count, sample names)
1. Whether flags are rendering
1. Whether multiplier logic is producing varied prices by band
1. Any errors encountered — paste from debug terminal

Wait for permission before continuing.

-----

## BUG SWEEP — Targeted Check Only

Do not rebuild. Check each item against current state. If resolved, log and move on. Only fix what is confirmed still broken.

**Check 1 — Shirt swiping**
Test: in the kit room, swipe up to pull a jersey. Does the swipe gesture trigger correctly on mobile viewport?

- If working: log RESOLVED, continue
- If broken: identify the gesture handler, fix swipe detection, retest

**Check 2 — Locker room transition post-jersey-pull**
Test: pull a jersey in the kit room, then navigate to the locker room. Does it open cleanly?

- If working: log RESOLVED, continue
- If broken: force clear all overlay states before locker transition fires

**Check 3 — Back button routing**
Test each back button:

- Locker → Kit Room ✓ or ✗
- Kit Room → Tunnel ✓ or ✗
- Claim confirmation → Kit Room base state ✓ or ✗
- Static pages → Tunnel ✓ or ✗
- If any fail: replace router.back() with explicit route target for that specific button only

**Check 4 — Static page scroll**
Test: do How It Works, T&C, Partners pages scroll to bottom?

- If working: log RESOLVED, continue
- If broken: locate and scope the no-scroll CSS rule to game spaces only

**Check 5 — Admin dashboard scroll**
Test: does the admin dashboard scroll through all modules?

- If working: log RESOLVED, continue
- If broken: same fix as Check 4

Log results for all five checks. Fix only confirmed broken items.

-----

## ✋ CHECKPOINT B

Stop here. Do not proceed to Stage 5.

Report the following:

1. Bug sweep results — which were resolved, which were fixed, which remain broken
1. Any new issues surfaced during the sweep
1. Confirmation that the application is stable and testable before visual changes are applied

Wait for permission before continuing.

-----

## STAGE 5 — SKIN UPDATE

Apply the visual language from the Design Specification (v1.0) and Cosmetic Treatment Visual Direction 02. This is a visual rebuild of how each space feels — not a CSS colour swap. Read the design intent carefully before touching any component.

**The coherence test:** Before any design decision, ask: *does this know where it is?* An element that could exist on any app fails. An element that feels mounted on stone, lit from a specific direction, in a specific space — passes.

### 5.1 Colour Tokens — Apply Globally

Replace all existing colour references with these confirmed tokens:

```css
--void:        #0D0D0D;  /* dominant field — near black */
--forest:      #1A3A2A;  /* structural surfaces, panels, shelf interiors */
--gold:        #C9A84C;  /* display text, CTAs, XP indicators, headings */
--ash:         #3A3A3A;  /* inactive states, locked elements */
--grey:        #A0A0A0;  /* body copy, metadata, secondary labels */
--bone:        #F2F2F2;  /* jersey surfaces, primary content foreground */

/* Cosmetic treatment additions */
--neon-green:  #B8FF57;  /* projected/digital layer — use sparingly */
--amber:       #E8A030;  /* practical light sources, warm highlights */
--stone:       #2A2218;  /* material/stone layer undertone */
```

### 5.2 Typography — Apply Globally

```css
/* Display / Environmental */
font-family: 'Bebas Neue', sans-serif;
/* Use for: logotype, screen titles, floor CTA, ticker labels,
   CTAs, price display, country names */

/* UI / Body */
font-family: 'Arial', sans-serif;
/* Use for: clipboard content, metadata panels,
   navigation labels, static page body copy */

/* Data / Numbers */
font-variant-numeric: tabular-nums;
/* Apply to: XP counts, prices, scores, countdowns
   Numbers must never reflow — fixed-width rendering */
```

### 5.3 Tunnel — Visual Rebuild

**Architecture:**

- First-person perspective corridor
- Converging perspective lines — walls, ceiling, floor all converge toward vanishing point
- Vanishing point at centre frame — door visible at end, slightly ajar, warm light bleeding through gap
- Overall tone: very dark, textured, pre-match

**Lighting (from Cosmetic Treatment):**

- General ambient: near zero
- Cool projected sources: digital displays on walls casting coloured pools
- Strip lighting at floor level — cool, directional
- Warm practicals: recessed into each wall niche, lighting each jersey slot from within
- Vanishing point: bright, pulling movement forward

**Left wall — jersey slots:**

- Carved recesses in stone/concrete wall
- Each recess has its own warm practical light source
- Claimed jerseys hang inside recesses — front facing, lit from within
- Empty recesses: lit but empty — a hanger visible, no jersey
- Jerseys recede into depth along the wall perspective

**Right wall — classic kit slots:**

- Same recess structure as left wall
- Fully desaturated at launch
- Warm light present but dimmed — form readable, colour withheld
- Lock is felt as desaturation, not absence

**Ticker — overhead display:**
Replace the current header bar with a continuous scrolling ticker mounted overhead:

- Spans full width of frame
- Scrolls continuously right to left, no pause, no loop gap
- Styled as a stadium scoreboard — backlit, slightly industrial
- Content: XP balance | Next fixture | Spike status
- Font: Bebas Neue, monospaced numerics for values
- Colour: –gold text on dark panel

```javascript
// Ticker content format
const tickerItems = [
  `XP: ${user.xp_balance.toLocaleString()}`,
  `NEXT: ${nextFixture.team_a} vs ${nextFixture.team_b} · ${nextFixture.time} SAST`,
  spike.active ? `SPIKE ACTIVE: ${spike.team} jerseys ×${spike.multiplier} until KO` : null
].filter(Boolean)
```

**Floor CTA:**
Replace the bottom button with perspective-correct text on the floor:

- Text: “ENTER KIT ROOM”
- Rendered as if painted or projected onto the floor surface
- Moves slowly toward vanishing point — continuous, subtle drift
- Style: Bebas Neue, bold, large tracking, uppercase
- Reads as environmental signage, not a button
- Tappable — same navigation function as before

**Splash overlay:**
On first load (or every load until dismissed), show a splash screen over the tunnel:

- Background: –void with subtle pitch-grid texture
- Centre: main logo / wordmark (use placeholder text in Bebas Neue if asset not yet available)
- Below logo: countdown to [next milestone — confirm from tournament schedule]
- Below countdown: account creation / login prompt
- Navigation icons from persistent nav visible, slightly larger than standard size
- Dismiss: tap anywhere outside the account creation area, or on explicit close
- The game is not locked — splash is an overlay, not a gate

### 5.4 Kit Room — Visual Rebuild

**Architecture:**

- Interior room — changing room energy, functional, slightly worn
- Camera positioned inside room looking toward jersey rack
- Two doorways always visible: left (back to tunnel), right (locker room)
- Right doorway: warm light visible through the gap — amber, partially obscured

**Lighting:**

- General: bright overhead neutral-warm, functional
- Warm practicals on the rack — under or backlighting individual jerseys
- Overhead display in background — same family as tunnel ticker but slower/static

**State 1 — Pre-spin:**

- Jersey rack fills centre frame
- Multiple jerseys on horizontal rail, angled vanishing point right — depth, abundance implied
- Jersey silhouettes visible but not detailed — shapes suggesting different kits
- Bottom CTA bar: “SWIPE TO PULL A JERSEY” — Bebas Neue, full width
- No clipboard visible

**State 2 — Post-spin (result):**

- Hand rises into frame holding one jersey forward — illustrated, front-of-frame
- Jersey held by hand is the spin result — team colours if asset available, blank template if not
- Clipboard rises from below on deceleration curve — covers lower 55% of screen
- Rack rail still visible above clipboard — spatial context preserved

**Clipboard contents:**

```
[FLAG]  NATION NAME          ← Bebas Neue, large
        [BAND LABEL]         ← e.g. "CONTENDER" — smaller, --grey
────────────────────────────
        R 1,600              ← Price — Bebas Neue, --gold, dominant
        BASE × 1.4 = R1,600  ← Calculation line — Arial, small, --grey
────────────────────────────
[A — RESPIN]    [B — CLAIM]  ← A wider, B narrower
```

**Respin animation — three beats:**

1. Hand returns current jersey to rack — smooth, purposeful
1. Hand reaches into rack
1. Hand pulls new jersey forward
   Total duration: under 1.5 seconds. Clipboard drops during beat 1, rises with new data after beat 3.

**Doorways:**

- Left doorway: dark opening, tunnel atmosphere visible beyond — cool light
- Right doorway: warm amber light visible, partially obscured — locker room implied

### 5.5 Locker Room — Visual Rebuild

**Architecture:**

- Single player’s locker, point of view facing directly into it
- Underground, pre-match, intimate
- Darker and more textured than kit room
- Warm-neutral lighting — amber, stone-white

**Lighting:**

- General: mid-level diffused overhead
- Warm practicals inside each locker bay
- Shelf lighting projected top-down onto folded kit
- Light comes from within the architecture, not projected onto it

**Left side — jersey rail:**

- Infinite rail running left to right with depth perspective
- Jerseys hang on rail, scroll left/right
- Rail implies depth — jerseys recede into distance in both directions
- Scrolling brings jerseys forward and back along perspective
- Jersey placeholder boxes at correct scale until assets arrive

**Right side — shelving:**

- Bottom: boots and shin pads — 3D objects on shelf, atmospheric
- Middle shelves: Digital Pin and Real Pin placeholder objects — stylised 3D, sitting on shelf surface
- Top shelf: trophy placeholder — neutral object, atmospheric

**Locked state:**

- Full desaturation except XP counter
- Lock message: “Unlocks when you’re ready. Keep spinning.”
- Warm light still present but dimmed — form readable, not inviting

### 5.6 Claimed Jersey Close-up (Screen 1B)

This is a fourth confirmed space accessible by tapping a tunnel wall panel.

**State — claimed jersey:**

- Camera has stepped forward and angled toward wall panel
- Jersey large, centred, hung on hanger, front-facing
- Below jersey: metadata panel styled as stadium display
  
  ```
  NATION NAME
  Claimed: [date]
  Price paid: R[amount]
  ```
- Left/right arrows to navigate between claimed jerseys
- Back: camera returns to tunnel position

**State — empty slot:**

- Same camera position
- Empty hanger visible — no jersey
- Metadata panel reads: “Nothing claimed yet. Get spinning.”
- Tap floor CTA or back to return to tunnel

### 5.7 Persistent Nav — Updated

The persistent header has been replaced by the tunnel ticker for in-game screens. The three static page icons (How It Works, T&C, Partners) and the account button persist across all screens as a minimal floating element — low visual weight, always accessible.

Position: top right corner, small icon cluster
Style: semi-transparent dark background, –gold icons, does not compete with game elements

### 5.8 Jersey Placeholder Scaling

In every position where a jersey vector will appear, render a correctly proportioned outlined placeholder:

- Aspect ratio: approximately 3:4 portrait for front-facing
- Side profile: approximately 2:3
- Fill: transparent with –ash border and small label `[JERSEY]`
- This allows the illustrator to confirm exact dimensions

Positions:

- Tunnel wall recesses — portrait, contained within recess
- Kit room rack — side profile, multiple, reduced scale
- Kit room foreground (hand-held) — large portrait, dominant
- Locker rail — portrait, side profile
- Claim confirmation page — portrait, moderate size

### 5.9 Motion Principles — Apply

- Camera transitions: smooth, weighted, directional. Not instant cuts. Slight deceleration at destination.
- Ticker: continuous, uninterrupted. No loop gap.
- Clipboard: rises on deceleration curve, drops same way in reverse
- Respin hand: three beats, fluid, under 1.5s total
- XP counter: animates upward on earn, brief
- Locked states: static desaturation only — no pulsing, no attention-seeking
- Ambient: the scene breathes slowly. Environment shifts subtly. Nothing is fully static.

-----

## ✋ CHECKPOINT C

Stop here.

Report the following:

1. Which visual components were updated successfully
1. Which components need asset files not yet available (note placeholder state)
1. Whether the ticker is running correctly with live data
1. Whether the splash overlay appears on load and dismisses correctly
1. Whether the three-space navigation feels spatially coherent
1. Any performance issues — frame rate, animation stuttering, load time
1. Screenshot descriptions of current state per space if possible

Wait for permission before any further work.

-----

*Jersey Genie — Lazy Dragon Fruit | World Cup 2026 | Confidential*
*Staged Build Prompt — Session 6*