# Jersey Genie — Backend Architecture

## System Design Document v1.0

### Lazy Dragon Fruit | FIFA World Cup 2026

-----

## 1. SYSTEM OVERVIEW

Jersey Genie is a spin-to-claim micro-site operating as a disguised game. The backend must support:

- A dual-wheel randomization engine with weighted probability
- Real-time user session and state management
- A claim and payment pipeline connected to an external payment portal
- A live data pipeline from FIFA as the primary external source
- XP accumulation and conversion logic
- A phase-aware tournament state machine
- An admin dashboard with live system control and debug logging
- Manual inventory tracking tied to claim events

The system runs in two distinct lifetime phases:

- **Loop 1 (Launch):** Spin, claim, predict — jersey acquisition only
- **Loop 2 (Post-launch):** XP spend, vintage acquisition, upgrade system — unlocked when triggered by admin

-----

## 2. USER CHANNELS

### 2.1 General Users

- No mandatory account creation at entry
- Session initiated on first spin
- Email captured at claim event (required for refund eligibility and order fulfillment)
- User record created on first claim — email as primary identifier
- Subsequent sessions linked by email or persistent session token

### 2.2 Admin Users

- Separate authentication channel — role-based access control (RBAC)
- Two admin seats at launch (owner + partner)
- Admin credentials stored separately from general user records
- Admin session grants access to dashboard — never exposed to consumer UI
- Admin route: separate subdomain or path, not linked from consumer site
  - Suggested: `admin.jerseygenie.co.za` or `/sys/admin` with auth gate
- Future admin seats can be provisioned without code changes

### 2.3 Auth Strategy

- General users: passwordless — email + magic link or OTP at claim
- Admin users: email + password + optional 2FA
- JWT tokens for session management, short expiry on admin tokens
- Refresh token rotation — admin sessions do not persist indefinitely

-----

## 3. CORE DATA MODELS

### 3.1 Participant (Team)

```
participant {
  id:               string        // FIFA team code e.g. "BEL"
  name:             string        // "Belgium"
  flag_asset:       string        // path to flag image asset
  kit_image:        string        // path to jersey image asset
  confederation:    string        // UEFA / CONMEBOL / CAF etc
  world_cups_won:   integer       // fixed historical data
  tournament_appearances: integer // fixed historical data
  band:             integer       // 1 (favorite) to 4 (fielder)
  baseline_weight:  float         // set pre-tournament, never changes
  current_multiplier: float       // adjusted per phase, default 1.0
  status:           enum          // ACTIVE | ELIMINATED
  eliminated_at:    string|null   // phase name when eliminated
  group:            string        // group stage assignment
}
```

### 3.2 Price Band

```
price_band {
  id:               string        // "budget" | "mid" | "premium" | "collector"
  label:            string        // display name
  min:              integer       // ZAR, rounded
  max:              integer       // ZAR, rounded
  rounding:         integer       // nearest 100 or 200
  active:           boolean
}
```

### 3.3 Spin Event

```
spin_event {
  id:               string        // uuid
  session_id:       string
  user_id:          string|null   // null until claim
  timestamp:        datetime
  participant_id:   string        // result of wheel 1
  price:            integer       // result of wheel 2 (ZAR)
  price_band:       string        // band that produced the price
  phase:            string        // tournament phase at time of spin
  multiplier_applied: float       // multiplier at time of spin
  outcome:          enum          // CLAIMED | RESPUN
}
```

### 3.4 Claim

```
claim {
  id:               string        // uuid
  user_id:          string
  spin_event_id:    string
  participant_id:   string        // team backed
  price:            integer       // ZAR
  payment_status:   enum          // PENDING | PAID | FAILED | REFUNDED
  payment_ref:      string|null   // payment portal reference (TBC)
  prediction_active: boolean      // true = user backing this team to win
  refund_eligible:  boolean       // true if team still active
  refund_issued:    boolean
  created_at:       datetime
  fulfilled:        boolean       // jersey physically dispatched
  fulfilled_at:     datetime|null
}
```

### 3.5 User

```
user {
  id:               string        // uuid
  email:            string        // primary identifier
  channel:          enum          // GENERAL | ADMIN
  created_at:       datetime
  xp_balance:       integer       // current XP
  xp_total_earned:  integer       // lifetime XP earned
  xp_multiplier:    float         // correction multiplier, default 1.0
  claims:           claim[]       // array of claim IDs
  prediction:       string|null   // participant_id of backed team
  session_tokens:   string[]
}
```

### 3.6 Tournament State

```
tournament_state {
  current_phase:    enum          // PRE_TOURNAMENT | GROUP_STAGE |
                                  // ROUND_OF_32 | ROUND_OF_16 |
                                  // QUARTER_FINALS | SEMI_FINALS |
                                  // THIRD_PLACE | FINAL | CONCLUDED
  active_bands:     integer       // number of active bands (compresses per phase)
  participants_remaining: integer
  last_updated:     datetime
  data_source:      string        // "FIFA_OFFICIAL" default
  phase_locked:     boolean       // true = admin has locked phase manually
}
```

### 3.7 Inventory Item

```
inventory_item {
  id:               string
  participant_id:   string        // team
  size:             string        // S | M | L | XL | XXL
  quantity:         integer       // manually set by admin
  reserved:         integer       // claimed but not yet paid
  fulfilled:        integer       // paid and dispatched
  available:        integer       // quantity - reserved - fulfilled
  last_updated:     datetime
  updated_by:       string        // admin user id
}
```

### 3.8 XP Transaction

```
xp_transaction {
  id:               string
  user_id:          string
  type:             enum          // EARN | SPEND | CORRECTION
  amount:           integer       // XP value
  source:           string        // "SPIN" | "CLAIM" | "ADMIN_CORRECTION"
  reference_id:     string|null   // spin_event_id or claim_id
  timestamp:        datetime
  note:             string|null   // admin notes for corrections
}
```

-----

## 4. RANDOMIZATION ENGINE

### 4.1 Wheel 1 — Jersey / Participant Selection

The participant wheel is a weighted probability array. At each spin, a participant is selected using weighted random sampling.

**Weight calculation:**

```
effective_weight = baseline_weight × current_multiplier

Where:
  baseline_weight   Set pre-tournament from odds/ranking data
                    Lower probability team = higher baseline_weight
                    (inverse relationship — underdogs surface more)
  current_multiplier  Adjusted at phase transitions
                      Converges toward 1.0 as phases reduce
```

**Floor constraint:**
Band 1 (Favorites) must appear at minimum once every 8 spins per user session. A session counter tracks spins since last Band 1 result. If counter reaches 8 without a Band 1 result, the next spin forces a Band 1 selection. Price wheel still randomizes independently.

**Elimination handling:**
On phase transition, eliminated participants are set to `status: ELIMINATED` and `baseline_weight: 0`. They are removed from the sampling pool immediately. No spin can surface an eliminated team after transition is processed.

**Band compression per phase:**

```
PRE_TOURNAMENT:   4 bands active
GROUP_STAGE:      4 bands active
ROUND_OF_16:      3 bands active (bottom band merges into band 3)
QUARTER_FINALS:   3 bands active
SEMI_FINALS:      2 bands active
FINAL:            1 band active (multiplier difference only)
```

### 4.2 Wheel 2 — Price Selection

Operates independently of Wheel 1. Resolves simultaneously in UI but calculated separately.

**Price calculation:**

```
base_price = randomInteger(band.min, band.max)
rounded_price = round(base_price, band.rounding)
final_price = rounded_price × participant.current_multiplier
display_price = round(final_price, 100)  // always clean output

Price bands (ZAR) — TO BE CONFIRMED:
  budget:     R400  – R800    round to nearest R100
  mid:        R900  – R1,600  round to nearest R100
  premium:    R1,800 – R2,800 round to nearest R200
  collector:  R3,000 – R5,000 round to nearest R200
```

**Price band assignment:**
Price band is selected independently — weighted toward mid range. Budget and collector bands are rarer. Admin can adjust band weights via dashboard.

-----

## 5. TOURNAMENT STATE MACHINE

### 5.1 Phase Transitions

Phase transitions are discrete admin-triggered events, informed by FIFA data.

On phase transition:

1. Admin confirms phase change in dashboard
1. System processes eliminations — sets eliminated participants to inactive
1. Band compression recalculated
1. Multipliers recalculated for remaining participants
1. Spin pool updated — eliminated teams removed
1. All active sessions notified of pool update
1. Phase transition logged with timestamp and admin ID

### 5.2 FIFA Data Integration

- **Primary source:** FIFA Official API / FIFA.com data feeds
- **Usage:** Participant list, match schedule, match results, phase progression
- **Integration type:** Scheduled polling + admin-confirmed phase triggers
  - System polls FIFA feed on match completion schedule
  - Admin confirms phase transition manually — no automatic phase changes
  - This prevents data errors from causing unintended pool changes
- **Fixed data (pre-tournament):** Loaded once at build time
  - 48 participant records, historical data, flag assets, kit images
- **Live data (tournament-active):** Phase results, elimination confirmations
- **Odds data:** TBD — separate legal provider to be confirmed by Ooo
  - Used for baseline weight seeding only
  - Loaded pre-tournament, does not update live

### 5.3 Spike Period Events

```
spike_event {
  id:               string
  match_id:         string        // FIFA match reference
  team_a:           string        // participant_id
  team_b:           string        // participant_id
  kickoff:          datetime
  status:           enum          // UPCOMING | LIVE | CONCLUDED
  narrative:        string        // admin-authored context note
  display_from:     datetime      // when to show in UI
  display_until:    datetime      // when to hide
}
```

Spike events are created and managed by admin. They surface in the tunnel header and spike overlay. They are not automated — admin authors the narrative note and sets display window.

-----

## 6. XP SYSTEM

### 6.1 Earn Logic (Loop 1)

```
Per spin:   100 XP (flat rate — current placeholder)
Per claim:  TBD — to be defined post-launch based on user data
```

XP is credited to user account on spin resolution. If user is not yet registered (pre-claim), XP is held against session token and transferred to user record on claim/registration.

### 6.2 Conversion Logic

XP-to-real-currency conversion rate is **deferred until post-launch.**

Current state:

- XP accumulates as a pure integer
- No conversion rate set
- Display in UI as raw XP value

Post-launch correction mechanism:

- When conversion rate is established, admin sets `conversion_rate` in system config
- Users who accumulated XP pre-conversion receive a `CORRECTION` XP transaction
- Correction applies a multiplier to their existing balance to ensure parity
- No user is negatively affected by the establishment of conversion logic
- Correction transaction is logged with admin ID, timestamp, and note
- Users are notified via email at correction event

### 6.3 Spend Logic (Loop 2 — locked at launch)

- XP spent in cabinet store
- Direct acquisition of vintage jerseys
- Upgrade trait purchases
- Spend transactions logged against user record
- Inventory check required before spend confirmation

-----

## 7. ADMIN DASHBOARD

### 7.1 Access

- Separate auth channel — admin credentials only
- Route isolated from consumer site
- Session timeout: 4 hours with re-auth prompt

### 7.2 Dashboard Modules

**System Status Panel**

- Current tournament phase
- Active participants in wheel pool
- Total spins (session / daily / lifetime)
- Total claims (pending / paid / fulfilled)
- Live user sessions count
- Last FIFA data sync timestamp
- Payment portal status (TBC — integration point)

**Weighting Control**

- View current band assignments per participant
- Adjust baseline_weight per participant (with confirmation prompt)
- Adjust current_multiplier per participant or bulk per band
- Preview weighted distribution before saving
- All changes logged with admin ID and timestamp

**XP Control**

- View current earn rate settings
- Adjust XP per spin rate
- Issue manual XP correction to individual user or all users
- Set conversion rate when ready
- View XP transaction log

**Phase Management**

- View current tournament phase
- Trigger phase transition (requires confirmation)
- Input eliminated teams per transition
- View and edit spike period events
- Manual phase lock (prevents accidental trigger)

**Inventory Management**

- View inventory per participant per size
- Update available quantities manually
- View reserved vs fulfilled per item
- Flag out-of-stock items (blocks claim for that participant)
- Export order list for fulfillment

**User Management**

- Search user by email
- View user claim history
- View user XP balance and transaction log
- Issue manual refund flag (triggers payment portal refund — TBC)
- Suspend user session if required

**Refund Management**

- View all claims with prediction status
- Post-tournament: bulk process refunds for winning team claimants
- Individual refund override
- Refund log with payment portal references

### 7.3 Debug Terminal

**Live Error Log**

- Real-time stream of application errors
- Severity levels: INFO | WARN | ERROR | CRITICAL
- Each entry: timestamp, severity, source module, error message, stack trace
- Persistent storage — logs retained for minimum 90 days
- No log data is lost between admin sessions — terminal loads historical log on open
- Filter by: severity, time range, source module

**Log entry structure:**

```
{
  id:         string
  timestamp:  datetime
  severity:   enum        // INFO | WARN | ERROR | CRITICAL
  module:     string      // "SPIN_ENGINE" | "PAYMENT" | "FIFA_SYNC" |
                          // "AUTH" | "INVENTORY" | "XP" | "PHASE"
  message:    string
  stack:      string|null
  user_id:    string|null // if error is user-session related
  request_id: string|null
}
```

**Terminal features:**

- Live tail mode (auto-scroll to latest)
- Pause / resume live feed
- Search log by keyword or user ID
- Export log range as CSV or JSON
- Critical errors trigger admin notification (email or push — TBC)

-----

## 8. PAYMENT PORTAL INTEGRATION

**Status: OPEN — provider TBC (to be confirmed today)**

Integration point requirements (provider-agnostic):

- Accepts: amount (ZAR integer), user email, claim ID, participant ID
- Returns: payment reference, status (PAID | FAILED | PENDING)
- Webhook: payment status updates post to backend endpoint
- On PAID: claim status updated, inventory reserved → fulfilled, XP credited if applicable
- On FAILED: claim status updated, inventory reservation released, user notified
- Refund trigger: admin-initiated via dashboard, passed to payment portal with original payment reference

-----

## 9. INVENTORY & FULFILLMENT

Manual process. No automation.

**Flow:**

1. User completes claim and payment
1. Claim record marked PAID
1. Inventory item `reserved` decremented, `fulfilled` incremented
1. Admin receives notification of new fulfilled claim
1. Admin manually processes physical dispatch
1. Admin marks claim `fulfilled: true` in dashboard
1. User receives fulfillment confirmation email

**Out of stock handling:**

- If `available = 0` for a participant + size combination, claim is blocked at payment step
- User is shown alternative size options or informed of unavailability
- Admin can update inventory at any time via dashboard
- No automated restock — manual input only

-----

## 10. DATA SOURCES SUMMARY

|Source              |Type    |Data                                         |Update Frequency           |
|--------------------|--------|---------------------------------------------|---------------------------|
|FIFA Official API   |External|Participants, schedule, results, phases      |Per match / admin-confirmed|
|Odds Provider (TBC) |External|Pre-tournament rankings/odds for band seeding|Once, pre-tournament       |
|Payment Portal (TBC)|External|Payment processing, refunds                  |Per transaction            |
|Admin Dashboard     |Internal|Weights, inventory, XP rates, spike events   |Admin-triggered            |
|Fixed Asset Store   |Internal|Flags, kit images, historical data           |Build time                 |

-----

## 11. OPEN INTEGRATION POINTS

|Item                          |Status     |Notes                                    |
|------------------------------|-----------|-----------------------------------------|
|Payment portal provider       |TBD today  |Integration spec to follow               |
|Odds/predictions data supplier|TBD        |Legal provider, Ooo to source            |
|FIFA API access level         |TBD        |Official API or public data feed         |
|Admin notification channel    |TBD        |Email or push for critical errors        |
|XP conversion rate            |Post-launch|Correction mechanism built, rate deferred|
|Price band ranges (ZAR)       |Draft      |To be confirmed against supplier pricing |
|Loop 2 unlock trigger         |TBD        |Admin-triggered or metric-triggered      |

-----

## 12. TECHNOLOGY STACK RECOMMENDATIONS

*(Recommendations only — final decisions at build stage)*

|Layer      |Suggestion                             |Reason                                             |
|-----------|---------------------------------------|---------------------------------------------------|
|Frontend   |React / Next.js                        |Component state for game loop, SSR for static pages|
|Backend API|Node.js / Express or Next.js API routes|JS consistency across stack                        |
|Database   |PostgreSQL                             |Relational integrity for claims, users, inventory  |
|Realtime   |Supabase or Socket.io                  |Live debug terminal, session state                 |
|Auth       |Supabase Auth or Auth.js               |RBAC support, magic link for general users         |
|Hosting    |Vercel + Supabase                      |Fast deploy, edge functions, managed DB            |
|FIFA data  |Scheduled cron job                     |Polls FIFA feed on match schedule                  |
|Logging    |Pino + persistent DB table             |Structured logs, queryable, no loss                |

-----

*Jersey Genie — Lazy Dragon Fruit | World Cup 2026 | Confidential*
*Backend Architecture Document v1.0*