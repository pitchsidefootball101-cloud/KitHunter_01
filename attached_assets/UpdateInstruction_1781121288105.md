# Jersey Genie — Build Update Instruction

## Delta from Session 2 Design Decisions

### References: Wireframes v1.0 | Backend v1.0 | Integration Map v1.0

-----

## HOW TO USE THIS DOCUMENT

This instruction captures all design and system decisions made after the three founding documents were written. Do not rewrite those documents. Apply these updates as amendments. Each update references the document and section it affects.

-----

## 1. WIREFRAMES — UPDATES

### 1.1 Position 3 — Replace Cabinet with Locker / Changing Room

**Replaces:** Position 3 — The Cabinet entirely

**New spatial description:**
Point of view is a single player’s locker inside a changing room. The user is facing their locker directly.

Layout zones:

```
┌─────────────────────────────┐
│  [XP ◆ 000]    [▶ JUN 15]  │  ← Persistent header
├─────────────────────────────┤
│                             │
│  ┌───────────────┐  ┌─────┐ │  ← Left: jersey rack (scrollable)
│  │ ◀  [JERSEY] ▶ │  │BOOT │ │    Right: locker shelf items
│  │               │  │     │ │
│  │  [vintage]    │  ├─────┤ │
│  │  [national]   │  │SHIN │ │
│  │  [jersey]     │  │PAD  │ │
│  │               │  │     │ │
│  └───────────────┘  ├─────┤ │
│                     │ ◆ PIN│ │  ← Digital pins shelf
│                     │     │ │    XP purchasable
│                     ├─────┤ │
│                     │ ★ PIN│ │  ← Real pins shelf
│                     │     │ │    Partner activation earned
│                     └─────┘ │
│                             │
│  ┌──────────────────────┐  │  ← Acquire / spend interface
│  │  [ACQUIRE]  ◆ [cost] │  │
│  └──────────────────────┘  │
├─────────────────────────────┤
│  ← BACK TO KIT ROOM         │
└─────────────────────────────┘
```

**Spatial notes:**

- Jersey rack: scrollable left/right. Direct selection — no spin required.
  Vintage national jerseys only at launch. Club jerseys added later.
  Pricing logic deferred — TBC.
- Right side locker shelves (top to bottom):
  - Boots / shin pads — aesthetic, contextual, non-interactive at launch
  - Digital Pins shelf — XP purchasable pins, trait effects on weighting
  - Real Pins shelf — earned via real-world partner activations, QR-triggered
- Pins display as collectible objects on their respective shelves
- Stacked pins visually accumulate on shelf — count shown per pin type

**Locked state (Loop 1 launch):**
Same logic as previous cabinet locked state. Space visible, desaturated.
XP balance visible and accumulating. Lock message present.

```
┌──────────────────────────┐
│  UNLOCKS WHEN YOU'RE     │
│  READY. KEEP SPINNING.   │
└──────────────────────────┘
```

-----

### 1.2 Tunnel — Right Wall Clarification

**Section:** Position 1 — The Tunnel

**Update:** Right wall dark slots are NOT locker-themed. They retain the same visual structure as the left wall jersey slots — same slot shape, fully dark at launch. They populate with vintage/classic jerseys as stock becomes available. Some classics expected early in the promotional run. No locker aesthetic bleeds into the tunnel.

-----

### 1.3 Pin System — New Overlay

**Add to:** Overlay States section

**New overlay: Pin Detail (triggered by tapping a pin on locker shelf)**

```
┌─────────────────────────────┐
│  ✕                          │
│                             │
│  [PIN ICON]  PIN NAME       │  ← Bebas Neue
│  ──────────────────────     │
│  Type: Digital / Real       │
│  Effect: [trait description]│  e.g. "−8% on South American
│                             │         jerseys"
│  Region: [applicable region]│
│  Stackable: Yes             │
│  Current stack: ×[n]        │
│                             │
│  [ACQUIRE ◆ 200]            │  ← If digital, XP cost shown
│  [EARNED — ACTIVE]          │  ← If real pin, status shown
│                             │
└─────────────────────────────┘
```

-----

### 1.4 Static Pages — Add to Navigation Structure

**Add to:** Navigation Map section

**Three new standalone pages, accessible from persistent navigation across all screens:**

```
PERSISTENT NAV (all screens)
  → How It Works
  → Terms & Conditions
  → Partners

Placement: TBC — persistent icon cluster, position to be finalised
```

**How It Works — page structure:**

- Screenshot-style annotated walkthrough of the user journey
- Shows each screen with callout annotations:
  - What each element is
  - What is interactive
  - What information is displayed where
- Covers: Tunnel → Kit Room → Spin → Claim → Locker
- Ends with refund condition explained plainly
- Tone: instructional, not promotional
- No game UI chrome — clean white or dark background with annotated stills

**Terms & Conditions — page structure:**

- Full legal text, rigorous
- Key sections required:
  - Campaign duration and eligibility window
  - Refund eligibility conditions
  - Separation of spin mechanic from transaction
    (spin and claim are distinct events — no wager is placed,
    no outcome is purchased, price is revealed before commitment)
  - Gambling adjacency disclaimer
    (product is not a gambling platform, is not regulated as such,
    spin mechanic produces no financial commitment,
    user exercises free choice to transact or not after reveal)
  - Charity distribution note (backend only, not front-facing)
  - One refund per customer account / verified email
  - Jurisdiction and governing law
- Content: TBC — to be drafted separately when instructed
- Page structure: section headers, clean typographic hierarchy, no decoration

**Partners Page — page structure:**

- Partner listing: logo + partnership type description per partner
- Jersey suppliers listed (names TBC as relationships confirmed)
- Embedded visual diagram: supply and delivery chain map
  - Shows: Supplier → Jersey Genie → Customer
  - Shows fulfillment flow, not technical infrastructure
  - Does NOT expose: payment provider, hosting, database, technical stack
- New partners added as relationships formalise
- Pin partners (Real Pin activations) listed here when confirmed
- Tone: professional, credibility-forward, supplier-facing as much as consumer-facing

-----

### 1.5 Admin Dashboard — Add as Separate Wireframe Document

**Note:** Admin dashboard wireframe is a separate document to be produced in a future session. The following is the functional brief to inform that document when built.

**Admin dashboard functional requirements:**

Access & Auth:

- Separate subdomain or gated route
- Two admin seats at launch
- Role-based, session timeout 4 hours

Modules required:

**Analytics Panel**

- Jersey sales (count + revenue)
- Site visits
- Click metrics per interactive page element
- Spin-to-claim conversion rate
- Average spins before claim
- Respin rate per participant (which jerseys are respun most)
- Which jerseys landed most frequently
- XP accumulation rate — displayed as chart + adjustable via slider
- All metrics exportable as downloadable spreadsheet (CSV)
- Data presented lightly — charts where essential, tables preferred
- UI must be lightweight — no heavy rendering, processing server-side

**Weight Control**

- Slider per participant or per band
- Preview distribution before saving
- All adjustments logged with timestamp and admin ID

**XP Configuration**

- XP per spin rate — adjustable slider
- Conversion rate setting (deferred until post-launch)
- Bulk correction tool for retroactive XP multiplier

**Order Management**

- View all claims with status (pending / paid / fulfilled)
- Per order: user details, jersey spec, size, price paid
- Reset / debug individual orders
- On claim PAID: auto-generates order record
  Order record contains: user email, jersey (team + type), size, price paid, claim ID, timestamp
- Order record exportable as spreadsheet
- Order signal: on PAID status, record is pushed to designated spreadsheet
  (Google Sheets integration or CSV download — TBC)

**User Tracking**

- Search by email or user ID
- View: claimed items, spin history, XP balance, pin inventory, upgrade statistics
- Suspend session if required

**Phase Management**

- Trigger phase transitions
- Input eliminations
- Band compression preview
- Spike event creation and scheduling

**Debug Terminal**

- Live error log stream (websocket)
- Persistent log storage — no data lost between sessions
- Filter by severity, module, time range
- Export log range as CSV or JSON
- Critical errors trigger admin notification (channel TBC)

-----

## 2. BACKEND ARCHITECTURE — UPDATES

### 2.1 Add: Pin Data Models

**Add to:** Section 3 — Core Data Models

```
pin_type {
  id:               string
  name:             string
  type:             enum          // DIGITAL | REAL
  effect_type:      enum          // PRICE_REDUCTION | ACCURACY_INCREASE
  effect_value:     float         // base effect before curve applied
  region:           string|null   // applicable region or null for global
  participant_band: integer|null  // applicable band or null for all
  xp_cost:         integer|null   // null for Real Pins
  partner_id:       string|null   // null for Digital Pins
  stackable:        boolean       // always true at launch
  active:           boolean
}

user_pin {
  id:               string
  user_id:          string
  pin_type_id:      string
  quantity:         integer       // stack count
  acquired_at:      datetime
  source:           enum          // XP_PURCHASE | PARTNER_ACTIVATION
  partner_event_id: string|null
}

partner {
  id:               string
  name:             string
  logo_asset:       string
  partnership_type: string        // description for partners page
  active:           boolean
  pins_offered:     string[]      // pin_type ids
}

partner_activation {
  id:               string
  partner_id:       string
  qr_code:          string        // unique per activation event
  valid_from:       datetime
  valid_until:      datetime
  pin_type_id:      string        // which pin is issued on scan
  scan_count:       integer       // total scans logged
  data_captured:    object[]      // scan events with timestamp, user_id if known
}
```

-----

### 2.2 Update: Price Calculation Formula

**Replaces:** Section 4.2 price calculation formula

```
pin_reduction = sum of all active user_pin effects
  (each pin_type.effect_value × user_pin.quantity)

curve_factor = asymptotic_curve(
  pin_count,           // total pins stacked
  participant.band,    // 1 = tightest curve / highest floor
  tournament_phase     // later phase = tighter curve
)
// curve_factor approaches 0 as pin_count increases
// rate of approach is steeper for band 1, steeper in late phases
// floor is never exposed as hard limit — felt as diminishing returns

final_price = (base_price × phase_multiplier) × (1 - pin_reduction × curve_factor)
display_price = round(final_price, 100)
```

**Curve tuning:**

- curve_factor shape is admin-adjustable per band and per phase via dashboard sliders
- Default curve: logarithmic decay
- Power user reaches effective floor only after significant pin accumulation
- Floor is perceptually deferred — user experiences diminishing returns, not a wall

-----

### 2.3 Update: Favorite Sub-Ranking within Band 1

**Add to:** Section 4.1 — Wheel 1 Weighting

Within Band 1 (Favorites), a sub-ranking of top 3 applies:

Sub-ranking factors:

- FIFA world ranking (pre-tournament)
- Previous World Cup wins
- Recent international form — last 6 games (win rate, goals scored/conceded)
- Current tournament trajectory (updated per phase)

Top 3 within Band 1 carry:

- Tighter asymptotic curve on pin reduction (floor felt sooner)
- Slightly higher base price floor
- Multiplier managed to prevent price drops that would make correct-prediction refunds commercially damaging

Positions 4–6 in Band 1 carry standard Band 1 curve — softer management.

Sub-ranking data sourced from:

- FIFA official data (ranking, tournament trajectory)
- Odds provider (TBC) for pre-tournament form weighting
- Admin-adjustable override via dashboard

-----

### 2.4 Update: Spike Period Pricing Logic

**Add to:** Section 5.2 — Spike Period Events

Spike periods following phase transitions (weight change events) carry additional pricing behaviour:

- Underdogs/dark horses that have advanced carry lowered effective multiplier during spike window
- Price appears as a bargain relative to team’s new elevated status
- This is intentional — spike periods on advancing underdogs are primary margin opportunities
- Volume at accessible price point on low-refund-risk jerseys

Spike pricing modifier:

```
spike_price_modifier = base_price × phase_multiplier × spike_discount_factor
spike_discount_factor: admin-set per spike event (default: 0.85–0.90)
```

-----

### 2.5 Add: Order Signal Pipeline

**Add to:** Section 9 — Inventory & Fulfillment

On claim PAID event, system auto-generates order record:

```
order_record {
  id:               string
  claim_id:         string
  user_email:       string
  jersey_team:      string        // participant name
  jersey_type:      string        // CURRENT | VINTAGE
  size:             string
  price_paid:       integer       // ZAR
  timestamp:        datetime
  fulfillment_status: enum        // PENDING | DISPATCHED | COMPLETE
}
```

Order record is:

- Stored in database
- Exportable as CSV from admin dashboard
- Pushed to designated Google Sheet (integration TBC) or equivalent
- Admin notified of new order on dashboard

-----

### 2.6 Add: Analytics Tracking Requirements

**Add to:** Section 2 or new Section 13 — Analytics

Events to be tracked per user session:

|Event             |Data Captured                                          |
|------------------|-------------------------------------------------------|
|Site visit        |timestamp, referral source, session_id                 |
|Spin              |session_id, participant result, price result, timestamp|
|Respin            |session_id, spin_id, participant that was respun       |
|Claim initiation  |session_id, spin_id, participant_id, price             |
|Claim completion  |claim_id, payment status, timestamp                    |
|Page element click|element_id, page, session_id, timestamp                |
|Pin acquisition   |user_id, pin_type_id, source, timestamp                |
|Locker visit      |session_id, timestamp                                  |
|Static page visit |page_name, session_id, timestamp                       |
|QR scan (partner) |partner_activation_id, timestamp, user_id if known     |

Derived metrics (computed server-side, surfaced in admin dashboard):

- Spin-to-claim conversion rate
- Average spins before claim
- Respin rate per participant
- Most frequently landed jerseys
- XP accumulation rate (aggregate + per user)
- Jersey sales volume + revenue

-----

## 3. INTEGRATION MAP — UPDATES

### 3.1 Add: Pin Acquisition Flow

**Add to:** Section 4 — Cabinet / Locker State

**Digital Pin Purchase:**

```
POST /api/store/pin/purchase
Body: {
  pin_type_id: string
  user_id: string
  quantity: integer
}
Response: {
  success: boolean
  new_xp_balance: integer
  user_pin: UserPin
}
```

**Real Pin — QR Scan Event:**

```
POST /api/partner/scan
Body: {
  qr_code: string        // unique partner activation code
  session_id: string     // links to user if known
  user_id?: string       // if user is registered
}
Response: {
  success: boolean
  pin_issued: PinType
  user_pin: UserPin
  partner_name: string
  data_captured: boolean // confirms scan event logged
}
```

-----

### 3.2 Update: Price Calculation Response

**Update:** Section 3.2 — Spin Event response

Add to spin response:

```
active_pin_effects: {
  total_reduction: float     // combined pin reduction before curve
  curve_factor: float        // current curve factor for this participant
  effective_reduction: float // actual reduction applied
  floor_proximity: string    // "LOW" | "MID" | "HIGH" — how close to floor
                             // HIGH = user is feeling diminishing returns
}
```

`floor_proximity` is surfaced subtly in the dossier UI — not as a number but as a visual signal that the system is approaching its limit on this jersey. Exact UI treatment TBC.

-----

### 3.3 Add: Analytics Event Calls

**Add to:** Section 5 — Real-Time Data Streams

All tracked events fire as non-blocking background calls:

```
POST /api/analytics/event
Body: {
  event_type: string
  session_id: string
  user_id?: string
  data: object           // event-specific payload
  timestamp: datetime
}
// Fire and forget — no frontend handling required
// Failures logged silently, do not interrupt user session
```

-----

### 3.4 Add: Admin Analytics Endpoints

**Add to:** Section 6 — Admin Dashboard API Surface

```
GET /api/admin/analytics/summary
// Returns all derived metrics for dashboard panel

GET /api/admin/analytics/export?metric=string&from=datetime&to=datetime
// Returns CSV download of specified metric range

GET /api/admin/orders
// Returns all order records

GET /api/admin/orders/export
// Returns CSV of all orders for fulfillment

POST /api/admin/orders/:order_id/status
Body: { fulfillment_status: string }
// Update fulfillment status per order

GET /api/admin/partners
GET /api/admin/partners/:partner_id/scans
// Partner activation scan data
```

-----

## 5. ADDITIONAL CONFIRMED DECISIONS

### 5.1 Login System — Auth Layer

A user authentication layer is required before claim-level data capture. This is the first point at which user data enters the system.

**Auth strategy:**

- General users: passwordless — email + magic link or OTP
- Admin users: email + password
- Session management: JWT tokens
- Provider: Supabase Auth (not yet connected — scaffold only)

**First data capture on account creation:**

```
user_created {
  email:          string
  timestamp:      datetime
  referral_source: string|null
  session_id:     string        // links pre-auth session to user record
}
```

All subsequent events (spins, claims, XP, pins) attach to user record from registration, not from first claim.

**Supabase connection points — scaffold these, connect when ready:**

|Component          |Supabase Service                         |What connects                                  |
|-------------------|-----------------------------------------|-----------------------------------------------|
|User auth          |Supabase Auth                            |Registration, login, session tokens, magic link|
|User records       |Supabase DB — `users` table              |All user data, XP, predictions                 |
|Spin events        |Supabase DB — `spin_events` table        |All spin records                               |
|Claims             |Supabase DB — `claims` table             |All claim records                              |
|XP transactions    |Supabase DB — `xp_transactions` table    |XP earn/spend/correction                       |
|Inventory          |Supabase DB — `inventory_items` table    |Stock levels                                   |
|Orders             |Supabase DB — `orders` table             |Fulfillment records                            |
|Pins               |Supabase DB — `user_pins` table          |Pin inventory per user                         |
|Partner activations|Supabase DB — `partner_activations` table|QR scan events                                 |
|Analytics events   |Supabase DB — `analytics_events` table   |All tracked events                             |
|Error logs         |Supabase DB — `logs` table               |Debug terminal feed                            |
|Realtime           |Supabase Realtime                        |Admin debug terminal live stream               |
|File storage       |Supabase Storage                         |Flag assets, kit images, logo assets           |

**Build instruction:**
Scaffold all database table structures and auth flows with placeholder connection strings. Use environment variables for all Supabase credentials:

```
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

Nothing hardcoded. When Supabase project is created, drop credentials into env and system connects.

-----

### 5.2 Persistent Navigation — Header Placement Confirmed

**Update to wireframe Position 1, 2, and 3 headers:**

The persistent header now has three zones:

```
┌─────────────────────────────────────┐
│  [XP ◆ 000]  [ⓘ][§][🤝]  [▶ JUN 15]│
│  left         centre        right   │
└─────────────────────────────────────┘

Centre icons (always visible, all screens):
  ⓘ  → How It Works
  §  → Terms & Conditions
  🤝 → Partners

Each icon opens its respective standalone page.
Icons are small, low visual weight — they do not compete with game CTAs.
```

-----

### 5.3 Admin Dashboard — Components Over Wireframe

Admin dashboard does not require visual wireframing at this stage. All components listed in Section 1.5 of this document are to be built functional and working. Visual polish is not a priority. The component list in Section 1.5 is the sufficient build brief.

-----

### 5.4 Auth Overlay — Single Entry Point

One button in the persistent header handles all auth states. Placed in header alongside the three nav icons.

**Three overlay states from one button:**

- Create account — new general user
- Log in — returning general user
- Admin login — `adm_` prefix detected, routes to dashboard on success

**Admin identification:**
Admin users are identified by `adm_` prefix on email username before the `@` symbol.

```
adm_yourname@domain.com
```

On login, system checks for prefix. If present, assigns admin role via Supabase user metadata and routes to dashboard. Not exposed in consumer UI.

**Supabase user metadata on registration:**

```javascript
const isAdmin = email.startsWith('adm_')
supabase.auth.signUp({
  email,
  password,
  options: {
    data: { role: isAdmin ? 'admin' : 'general' }
  }
})
```

**Validation libraries — confirmed:**

- Supabase Auth — authentication, session management, email validation
- Zod — frontend validation before Supabase call

**Password rules enforced via Zod:**

General users:

- Minimum 8 characters
- At least one number
- At least one letter

Admin users:

- Minimum 12 characters
- At least one uppercase
- At least one number
- At least one special character

**Mock state (pre-Supabase connection):**
Admin credentials stored in env variables:

```
ADMIN_EMAIL=
ADMIN_PASSWORD=
```

Check against env on login. On match, set admin session flag in memory, route to dashboard. General user creation confirms overlay and routing works. Replaced with Supabase Auth calls when connected.

-----

### 5.5 Naming Convention Change — Pending

All references to Jersey Genie / JG in code, labels, routes, and assets to be replaced with new name. New name to be provided in next session. No action now — flagged for next update instruction.

-----

### 5.6 Real Pin Numbering Convention — Confirmed

Eight digit alphanumeric code per pin issuance. Generated at QR scan event. Unique per user per activation.

Format:

```
XX-XXXX-XX
e.g. JG-48271-KF
```

Two letter prefix (product or partner specific), four digit random core, two letter suffix.

-----

## 6. OPEN ITEMS ADDED THIS SESSION

|Item                           |Status  |Notes                                     |
|-------------------------------|--------|------------------------------------------|
|Locker jersey pricing logic    |Deferred|To be defined separately                  |
|Pin effect values and types    |Partial |System built, specific traits TBC         |
|Real Pin partner list          |Open    |Sports bar example only, more TBC         |
|Google Sheets order integration|TBC     |CSV export confirmed, push integration TBC|
|Persistent nav icon placement  |TBC     |Acknowledged, position to be finalised    |
|Terms & Conditions content     |TBC     |To be drafted when instructed             |
|Admin dashboard wireframe      |TBC     |Separate document, future session         |
|floor_proximity UI treatment   |TBC     |Signal confirmed, visual form TBC         |
|Spike discount factor defaults |TBC     |Admin-adjustable, starting values TBC     |

-----

*Jersey Genie — Lazy Dragon Fruit | World Cup 2026 | Confidential*
*Build Update Instruction — Session 2 Delta*