# Jersey Genie — Replit Build Prompt

## Priority Execution Order | Session 3

### References: Wireframes v1.0 | Backend v1.0 | Integration Map v1.0 | Update Instruction (Session 2 Delta) | T&C Draft v1.0

-----

## OPENING INSTRUCTION — READ FIRST

Before building anything new, perform a full sweep of the existing codebase:

1. Identify any components, routes, or files that are incomplete, broken, or in an error state from a previous build session
1. For each broken item:
- If the component is partially built and salvageable — complete it correctly
- If the component is in an error state that cannot be cleanly resolved — delete it and rebuild from scratch
- If the component was pending and never started — treat as new build
1. Log every swept item and its resolution before proceeding:
   
   ```
   SWEEP LOG:
   [component name] — [status found] — [action taken]
   ```
1. Only proceed to Priority 1 once the sweep is complete and all existing components are in a clean state

Do not carry broken components forward. A clean base is more important than speed.

-----

## ENVIRONMENT SETUP

Ensure the following environment variables are present and accessible before any component is built:

```
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
ADMIN_EMAIL=
ADMIN_PASSWORD=
ADMIN_KEY=
```

These are placeholders — values will be added when Supabase is connected. All Supabase calls must reference these env variables. Nothing hardcoded.

-----

## PRIORITY 1 — COMPLETE FULLY BEFORE MOVING TO PRIORITY 2

### 1A. Static Pages

Build three standalone pages. Each is accessible from the persistent header navigation. Each opens as a full page, not an overlay.

-----

**Page 1: How It Works**

Route: `/how-it-works`

Structure:

- Dark background, consistent with main site palette
- Page title: “HOW IT WORKS” — Bebas Neue, gold
- Annotated walkthrough format — each section shows a screen description with callout annotations
- Sections in order:
1. The Tunnel — what you see on arrival, what each element is, what is tappable
1. The Kit Room — how to spin, what the rack is, what the grab mechanic does
1. The Reveal — what the dossier panel shows, what BASE × MULTIPLIER = FINAL means
1. Respin vs Claim — what each CTA does, that claim is permanent
1. The Prediction — backing a team, what the refund condition is
1. The Locker — that it exists, that it unlocks later, that XP accumulates now
- Each section: heading + 2–4 sentences of plain instructional copy + a labelled layout diagram (ASCII or simple HTML/CSS box diagram is sufficient — no images required at this stage)
- Close with: “Any questions? [CONTACT TBC]”
- No promotional language. Instructional tone only.

-----

**Page 2: Terms & Conditions**

Route: `/terms`

Structure:

- Render the full content of the T&C draft document verbatim
- Dark background, bone/white text
- Section headers in Bebas Neue, body in Space Grotesk
- Each section numbered and clearly separated
- [TBC] markers rendered visibly — do not hide or remove them
- Draft status notice at top:
  
  ```
  This document is a draft and subject to change.
  Last updated: [BUILD DATE]
  ```
- No decoration. Clean typographic hierarchy only.

-----

**Page 3: Partners**

Route: `/partners`

Structure:

- Page title: “PARTNERS” — Bebas Neue, gold
- Intro line: “Jersey Genie is built on a supply chain of licensed partners. Here’s how it works.”
- Partner listing section:
  - Each partner: logo placeholder (grey box with partner name) + one line description of partnership type
  - Partners to be populated when relationships are confirmed
  - At launch: render two empty placeholder partner cards with label “Partner TBC”
- Supply chain diagram section:
  - Title: “HOW YOUR JERSEY GETS TO YOU”
  - Simple horizontal flow diagram:
    
    ```
    [SUPPLIER] → [JERSEY GENIE] → [YOU]
    ```
  - Each node: label + one line description
    - Supplier: “Licensed kit suppliers — Adidas, Nike, Puma, Kappa”
    - Jersey Genie: “Order processing and fulfillment coordination”
    - You: “Delivery to your door”
  - Build as a clean CSS flex diagram — no images required
- Note at bottom: “Technical infrastructure partners are not listed here.”

-----

### 1B. Admin Dashboard

Route: `/sys/admin`

Auth gate:

- On load, check for `?key=` param against `ADMIN_KEY` env variable
- No match or no key → redirect to `/` silently
- Match → render dashboard
- This is a temporary access method. Supabase Auth admin role replaces this when connected.

Build all modules as functional components. No visual polish required. Functional correctness is the priority. Use a clean minimal layout — white or dark background, standard HTML form elements, basic table displays. No custom styling required beyond readability.

**Module 1: System Status Panel**

- Display: current tournament phase (hardcoded “PRE_TOURNAMENT” until DB connected)
- Display: total spins placeholder (0)
- Display: total claims placeholder (0)
- Display: live sessions placeholder (0)
- Display: last FIFA sync (placeholder “Not yet synced”)
- Display: Supabase connection status — check env vars present, show CONNECTED / NOT CONNECTED

**Module 2: Weight Control**

- Table of participant entries (placeholder rows — 5 dummy entries until DB connected)
- Each row: team name | band (1–4) | baseline weight | current multiplier | edit button
- Edit button opens inline form: adjust baseline_weight and current_multiplier via number inputs
- Slider component for each value — range 0.1 to 3.0, step 0.1
- Save button logs change with timestamp and “admin” as user ID (placeholder until auth connected)
- Preview distribution button — calculates and displays relative probability percentages before saving

**Module 3: XP Configuration**

- Current XP per spin rate — editable number input (default: 100)
- Slider: range 0–500, step 10
- Conversion rate field — disabled, labelled “To be set post-launch”
- Bulk correction tool:
  - Scope selector: ALL USERS / SINGLE USER
  - If single user: email input field
  - Multiplier input
  - Note text field
  - Apply button — logs correction event

**Module 4: Order Management**

- Table: all orders (placeholder rows until DB connected)
- Columns: order ID | user email | team | jersey type | size | price paid | status | timestamp
- Status dropdown per row: PENDING / DISPATCHED / COMPLETE
- Reset order button per row — sets status back to PENDING with confirmation prompt
- Export button — downloads current table as CSV
- On new PAID claim (when DB connected): auto-populates table

**Module 5: Phase Management**

- Current phase display
- Phase transition form:
  - New phase selector (dropdown of all phase values)
  - Eliminated teams multi-select (placeholder list)
  - Confirmation checkbox: “I confirm this phase transition is correct”
  - Execute button — disabled until checkbox checked
- Spike event manager:
  - List of current spike events (empty at launch)
  - Create new: match name | team A | team B | kickoff datetime | narrative text | display from | display until
  - Edit and delete per event

**Module 6: User Tracking**

- Search input: email or user ID
- Results table: email | claims count | XP balance | pins count | account created
- Click row → expanded view: full claim history, XP transaction log, pin inventory

**Module 7: Debug Terminal**

- Scrollable log display — fixed height container, monospace font
- Each entry: timestamp | severity badge | module | message
- Severity badges: INFO (grey) | WARN (yellow) | ERROR (red) | CRITICAL (red, bold)
- Live tail toggle — auto-scrolls to latest entry when on
- Filter controls: severity dropdown | module dropdown | keyword search input
- Export button: downloads filtered log as CSV
- At launch with no DB: display mock log entries to confirm terminal renders correctly
  
  ```
  [TIMESTAMP] INFO    SYSTEM    Build sweep complete. No broken components found.
  [TIMESTAMP] INFO    SYSTEM    Admin dashboard initialised.
  [TIMESTAMP] INFO    AUTH      Admin access granted via env key.
  ```

**Module 8: Analytics Panel**

- Metric cards (placeholder values until DB connected):
  - Total site visits: 0
  - Spin-to-claim conversion rate: 0%
  - Average spins before claim: 0
  - Most landed jersey: TBC
  - Most respun jersey: TBC
  - XP accumulation rate: 0 XP/session
- XP accumulation rate: displayed as a simple line chart (use a lightweight library — Recharts or Chart.js)
- Export button per metric: downloads data as CSV

-----

## PRIORITY 2 — COMPLETE IF CREDITS ALLOW

### 2A. Auth Overlay

A single button in the persistent header opens an auth overlay.

Button label: “ACCOUNT” or a user icon — Bebas Neue
Position: right side of header (spike indicator moves to accommodate, or sits left of auth button)

**Overlay states:**

State 1 — Default (no session):

- Two tabs: “LOG IN” | “CREATE ACCOUNT”
- Log in form: email + password + submit
- Create account form: email + password + confirm password + submit
- On submit: check for `adm_` prefix in email
  - If `adm_` prefix: validate against ADMIN_EMAIL + ADMIN_PASSWORD env vars → route to `/sys/admin`
  - If no prefix: mock success for now → show “Account created / Welcome back” + close overlay
- Validation via Zod before submit:
  - General: min 8 chars, at least one letter, at least one number
  - Admin: min 12 chars, uppercase + number + special char required
- Error states: inline, below relevant field

State 2 — Logged in (general user):

- Display: email address
- Display: XP balance
- Log out button

State 3 — Admin session active:

- Display: “ADMIN SESSION ACTIVE”
- Link to dashboard
- Log out button

**Supabase connection point:**
All auth calls currently mock. When Supabase is connected, replace mock calls with:

```javascript
// Login
supabase.auth.signInWithPassword({ email, password })

// Register
supabase.auth.signUp({
  email,
  password,
  options: { data: { role: isAdmin ? 'admin' : 'general' } }
})

// Logout
supabase.auth.signOut()
```

-----

### 2B. Persistent Header — Final Structure

Update header to final confirmed layout:

```
┌─────────────────────────────────────────┐
│  [XP ◆ 000]  [ⓘ][§][🤝]  [▶ JUN 15] [👤]│
│  left         centre        right   auth │
└─────────────────────────────────────────┘

ⓘ  → /how-it-works
§  → /terms
🤝 → /partners
👤 → Auth overlay
```

Icons are small, low visual weight. Do not compete with game CTAs.
XP display hidden when no user session active.

-----

## PRIORITY 3 — CARRY TO NEXT SESSION

The following items require Supabase to be connected before they can be built correctly. Do not attempt these until Supabase credentials are in the env file:

- Supabase Auth full integration (replace mock auth calls)
- Database table scaffold and connection
- Spin engine and game loop
- Real user record creation and session management
- Live analytics event tracking
- Order signal pipeline to database
- Admin dashboard live data (replace all placeholder values)

**Handoff note for next session:**
Supabase project will be created at start of next session. Once credentials are added to env, Priority 3 items connect directly to the scaffold already built in Priorities 1 and 2. No structural changes required — only connection.

-----

## COMPLETION CHECKLIST

Before closing this session, confirm:

- [ ] Sweep complete — all broken components resolved and logged
- [ ] `/how-it-works` renders correctly on mobile viewport (390px)
- [ ] `/terms` renders all sections, [TBC] markers visible
- [ ] `/partners` renders with placeholder partner cards and supply chain diagram
- [ ] `/sys/admin` auth gate works — wrong key redirects, correct key loads dashboard
- [ ] All 8 admin dashboard modules render and are functional with placeholder data
- [ ] Debug terminal renders mock log entries correctly
- [ ] CSV export works on at least one module (orders or analytics)
- [ ] If credits allow: auth overlay opens from header button, both form states render, Zod validation fires on submit
- [ ] If credits allow: header updated to final confirmed layout

-----

*Jersey Genie — Lazy Dragon Fruit | World Cup 2026 | Confidential*
*Replit Build Prompt — Session 3 | Priority Execution*