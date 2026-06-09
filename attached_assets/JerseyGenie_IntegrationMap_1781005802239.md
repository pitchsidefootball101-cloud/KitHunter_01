# Jersey Genie — System Integration Map

## Frontend ↔ Backend Contract v1.0

### Lazy Dragon Fruit | FIFA World Cup 2026

-----

## PURPOSE

This document maps every UI event in the wireframe to its corresponding backend call, defines what data the frontend requests and what the backend returns, and establishes the shared contract between the two systems. Any developer working on either side of the stack uses this document to ensure the frontend and backend speak the same language.

-----

## 1. SESSION INITIALISATION

**Trigger:** User lands on site (any entry point)

**Frontend action:** Request session token

**Backend call:**

```
POST /api/session/init
Body: { referral_source?: string }

Response: {
  session_id: string
  xp_balance: 0
  tournament_state: TournamentState
  active_participants: Participant[]
  price_bands: PriceBand[]
  spike_events: SpikeEvent[]   // upcoming + active only
}
```

**Frontend receives:**

- Session ID stored in memory / local context
- Tournament state determines which UI states are active
- Participant array populates the jersey wheel pool
- Price bands configure the price wheel
- Spike events populate header and overlay

**Notes:**

- No user record created at this point
- XP held against session token until claim
- If returning user (email known via cookie), session links to existing user record

-----

## 2. TUNNEL — HOME STATE

### 2.1 Load Tunnel

**Trigger:** Position 1 camera state active

**Data needed from backend:**

```
GET /api/user/state
Headers: session_id

Response: {
  xp_balance: integer
  claimed_items: Claim[]        // for wall display
  prediction: string|null       // participant_id if set
  spike_events: SpikeEvent[]    // current + upcoming
  tournament_state: TournamentState
}
```

**Frontend renders:**

- Left wall: claimed jerseys (flag + team name per slot, ordered by claim date)
- Right wall: Loop 2 slots (count matches Loop 2 inventory, all dark at launch)
- Header left: XP balance
- Header right: next spike event or live indicator
- Kit room opening: always navigable

### 2.2 Tap Claimed Jersey (Left Wall)

**Trigger:** User taps a displayed jersey

**Frontend action:** Open jersey detail overlay

**Data needed:**

```
GET /api/claim/:claim_id

Response: {
  claim: Claim
  participant: Participant
  payment_status: string
  prediction_active: boolean
  refund_eligible: boolean
}
```

**Frontend renders:** Jersey detail overlay with team info, price paid, prediction status, refund eligibility

### 2.3 Tap Spike Indicator (Header)

**Trigger:** User taps spike period element

**Frontend action:** Open spike overlay — data already loaded in session init, no additional call required

-----

## 3. KIT ROOM — SPIN STATE

### 3.1 Enter Kit Room

**Trigger:** Camera push from tunnel to kit room

**No additional backend call required** — participant pool and price bands already loaded in session init

**Frontend action:** Render jersey rack from active_participants array

### 3.2 Spin Event

**Trigger:** User taps grab zone / initiates spin

**Frontend action:** Request spin resolution from backend

**Backend call:**

```
POST /api/spin
Headers: session_id
Body: { timestamp: datetime }

Response: {
  spin_id: string
  participant: Participant      // selected by weighted random
  price: integer               // ZAR, rounded
  price_band: string
  multiplier_applied: float
  xp_earned: integer           // 100 at current rate
  session_xp_balance: integer  // updated balance
}
```

**Frontend receives:**

- Participant data renders dossier panel (flag, name, tier, history)
- Price renders in gold, Bebas Neue
- XP balance in header updates immediately
- Spin ID held in local state for claim or respin

**Animation sequence:**

1. Grab animation triggers on tap
1. Backend call fires simultaneously
1. Response arrives during animation (target: <300ms)
1. Jersey reveal on animation complete
1. Dossier panel slides up

### 3.3 Respin

**Trigger:** User taps RESPIN CTA

**Frontend action:** Dismiss reveal panel, clear current spin state, loop back to 3.2

**Backend call:** None — respin is a new spin event. Previous spin_event already logged with `outcome: RESPUN` via:

```
PATCH /api/spin/:spin_id
Body: { outcome: "RESPUN" }
```

Fire and forget — no response handling required

### 3.4 Claim

**Trigger:** User taps CLAIM CTA

**Frontend action:** Open payment overlay

**Backend call:**

```
POST /api/claim/initiate
Headers: session_id
Body: {
  spin_id: string
  participant_id: string
  price: integer
  set_as_prediction: boolean    // does user want to back this team?
}

Response: {
  claim_id: string
  inventory_available: boolean  // false if out of stock
  payment_details: {
    amount: integer
    currency: "ZAR"
    reference: string           // claim_id as payment reference
    // additional fields TBC pending payment portal confirmation
  }
}
```

**If inventory_available: false:**
Frontend shows out of stock message, offers respin. No claim created.

**If inventory_available: true:**
Frontend renders payment overlay with confirmed price and team

### 3.5 Payment Completion

**Trigger:** Payment portal returns success/failure

**Backend webhook (not frontend-triggered):**

```
POST /api/payment/webhook
Body: {
  payment_ref: string
  claim_id: string
  status: "PAID" | "FAILED"
  // additional fields TBC per payment portal
}
```

**On PAID:**

- Claim status → PAID
- Inventory: reserved → fulfilled
- User record created if new, or updated if existing
- XP session balance transferred to user record
- Confirmation email sent to user

**On FAILED:**

- Claim status → FAILED
- Inventory reservation released
- Frontend notified via polling or websocket
- User shown failure message with option to retry

### 3.6 User Email Capture

**Trigger:** On claim confirmation (post-payment)

**Backend call:**

```
POST /api/user/register
Headers: session_id
Body: { email: string }

Response: {
  user_id: string
  xp_balance: integer    // session XP now on user record
}
```

-----

## 4. CABINET — STORE STATE (LOOP 2, LOCKED AT LAUNCH)

### 4.1 Attempt Navigation to Cabinet

**Trigger:** User taps STORE in kit room footer

**Backend call:**

```
GET /api/store/status

Response: {
  unlocked: boolean
  xp_balance: integer
  // if unlocked: inventory items, upgrade options
}
```

**If unlocked: false:**
Frontend renders locked state overlay — locked cabinet visual, XP balance visible, lock message displayed

**If unlocked: true:**
Full cabinet state loads

### 4.2 Cabinet Load (Loop 2)

```
GET /api/store/inventory

Response: {
  vintage_items: InventoryItem[]
  upgrade_traits: UpgradeTrait[]
  user_xp: integer
}
```

### 4.3 XP Spend / Acquire

```
POST /api/store/acquire
Body: {
  item_id: string
  user_id: string
}

Response: {
  success: boolean
  new_xp_balance: integer
  xp_transaction_id: string
}
```

### 4.4 Upgrade Purchase

```
POST /api/store/upgrade
Body: {
  trait_id: string
  user_id: string
}

Response: {
  success: boolean
  new_xp_balance: integer
  weight_adjustments: object    // updated weights for user session
}
```

-----

## 5. REAL-TIME DATA STREAMS

### 5.1 XP Balance Updates

- XP balance updates delivered via optimistic UI (frontend updates immediately on spin response)
- Confirmed against backend on next state fetch
- No separate websocket required for XP

### 5.2 Spike Period Status

- Spike events polled every 60 seconds
- Active spike transitions (UPCOMING → LIVE → CONCLUDED) update header state
- No user action required

### 5.3 Phase Transition Notifications

- Frontend polls tournament state every 5 minutes
- On phase change detection: refresh participant pool, update band display
- User shown non-blocking notification: “Tournament has updated — pool refreshed”

### 5.4 Admin Debug Terminal

- Websocket connection: `ws://[admin-domain]/api/logs/stream`
- Delivers live LogEntry objects to terminal UI
- On connect: last 100 log entries delivered as backfill
- Persistent — terminal reconnects automatically on disconnect
- Historical logs available via:

```
GET /api/logs?severity=ERROR&from=datetime&to=datetime&module=string
```

-----

## 6. ADMIN DASHBOARD API SURFACE

### 6.1 System Status

```
GET /api/admin/status
Returns: live session count, spin/claim totals, FIFA sync status,
         payment portal status, last log entry
```

### 6.2 Weight Management

```
GET  /api/admin/weights              // view all participant weights
PATCH /api/admin/weights/:participant_id
Body: { baseline_weight?: float, current_multiplier?: float }
// All changes logged automatically
```

### 6.3 Phase Transition

```
POST /api/admin/phase/transition
Body: {
  new_phase: string
  eliminated_participant_ids: string[]
  confirmed: boolean               // must be true to execute
}
```

### 6.4 Spike Event Management

```
GET    /api/admin/spike-events
POST   /api/admin/spike-events      // create new
PATCH  /api/admin/spike-events/:id  // edit
DELETE /api/admin/spike-events/:id  // remove
```

### 6.5 XP Management

```
GET   /api/admin/xp/config
PATCH /api/admin/xp/config
Body: { xp_per_spin?: integer, conversion_rate?: float }

POST /api/admin/xp/correction
Body: {
  scope: "USER" | "ALL"
  user_id?: string
  multiplier: float
  note: string
}
```

### 6.6 Inventory Management

```
GET   /api/admin/inventory
PATCH /api/admin/inventory/:item_id
Body: { quantity?: integer, flag_out_of_stock?: boolean }
```

### 6.7 Refund Management

```
GET  /api/admin/refunds              // all eligible claims post-tournament
POST /api/admin/refunds/:claim_id    // trigger individual refund
POST /api/admin/refunds/bulk         // trigger all eligible refunds
```

### 6.8 User Lookup

```
GET /api/admin/users?email=string
GET /api/admin/users/:user_id/claims
GET /api/admin/users/:user_id/xp
```

-----

## 7. ERROR STATES & FRONTEND HANDLING

|Error                       |Source          |Frontend Response                                          |
|----------------------------|----------------|-----------------------------------------------------------|
|Spin engine timeout         |Backend         |Retry once, then show “Something went wrong — tap to retry”|
|Inventory out of stock      |Claim initiation|Show message, offer respin — no claim created              |
|Payment failed              |Payment webhook |Show failure, offer retry or return to spin                |
|FIFA sync failure           |Background      |Log error, admin alerted, existing pool continues unchanged|
|Session expired             |Any API call    |Prompt email re-entry if claimed before, else new session  |
|Phase transition mid-session|Poll detection  |Non-blocking notice, pool refreshed silently               |
|Admin auth failure          |Admin route     |Return to admin login, log attempt                         |

-----

## 8. DATA FLOW DIAGRAM

```
USER LANDS
    │
    ▼
[Session Init] ──────────────────────────────────────────────┐
    │                                                         │
    │  Returns: session_id, tournament_state,                 │
    │           active_participants, price_bands,             │
    │           spike_events                                  │
    ▼                                                         │
[TUNNEL renders]                                             │
    │                                                         │
    ▼                                                         │
[User navigates to Kit Room]                                 │
    │                                                         │
    ▼                                                         │
[SPIN triggered] ──► POST /api/spin                          │
    │                    │                                    │
    │                    ▼                                    │
    │              [Weighted random]                          │
    │              [Price random]                             │
    │              [XP credited]                              │
    │                    │                                    │
    │◄───────────────────┘                                    │
    │  Returns: participant, price, xp_earned                 │
    │                                                         │
    ├──► RESPIN ──► PATCH /api/spin/:id {outcome: RESPUN}    │
    │              Loop back to SPIN                          │
    │                                                         │
    └──► CLAIM ──► POST /api/claim/initiate                  │
                       │                                     │
                       ▼                                     │
                  [Inventory check]                          │
                  [Payment details]                          │
                       │                                     │
                       ▼                                     │
                  [Payment Overlay]                          │
                       │                                     │
                       ▼                                     │
                  [Payment Portal] ──► Webhook               │
                                          │                  │
                                          ▼                  │
                                    [Claim → PAID]           │
                                    [User record]            │
                                    [Inventory update]       │
                                    [XP transfer]            │
                                    [Confirmation email]     │
                                                             │
FIFA DATA ──► Scheduled poll ──► Admin confirmation ─────────┘
             Phase transitions
             Spike events

ADMIN ──► Dashboard ──► Weight adjustments
                    ──► Phase management
                    ──► Inventory updates
                    ──► XP configuration
                    ──► Debug terminal (live log stream)
```

-----

## 9. SHARED CONSTANTS (Frontend + Backend)

Both systems must use identical values for these constants:

```javascript
TOURNAMENT_PHASES = [
  "PRE_TOURNAMENT",
  "GROUP_STAGE",
  "ROUND_OF_32",
  "ROUND_OF_16",
  "QUARTER_FINALS",
  "SEMI_FINALS",
  "THIRD_PLACE",
  "FINAL",
  "CONCLUDED"
]

BAND_LABELS = {
  1: "Favorite",
  2: "Contender",
  3: "Fielder",
  4: "Outside"     // merges into band 3 at Round of 16
}

CLAIM_STATUSES = ["PENDING", "PAID", "FAILED", "REFUNDED"]

USER_CHANNELS = ["GENERAL", "ADMIN"]

LOG_SEVERITIES = ["INFO", "WARN", "ERROR", "CRITICAL"]

XP_SOURCES = ["SPIN", "CLAIM", "ADMIN_CORRECTION"]

LOOP_STATES = {
  LOOP_1: "active",     // launch state
  LOOP_2: "locked"      // unlocked by admin
}
```

-----

*Jersey Genie — Lazy Dragon Fruit | World Cup 2026 | Confidential*
*System Integration Map v1.0*