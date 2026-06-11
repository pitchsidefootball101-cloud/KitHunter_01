# Build update prompt   
  
# Jersey Genie — Build Update Prompt  
## Session 5 | Post-Port  
### Only begin this after Port Instruction is complete and verified  
  
---  
  
## OPENING SWEEP  
  
Before applying any updates, sweep the imported codebase for:  
- Broken or incomplete components from previous sessions  
- Any hardcoded values that should be environment variables  
- Any routes using `router.back()` or browser history navigation  
- Any components with missing or incorrect unmount logic  
- Any global CSS rules incorrectly blocking scroll  
  
Log all findings:  
```  
SWEEP LOG:  
[component/route] — [issue found] — [action taken]  
```  
  
Only proceed to Priority 1 once sweep is complete.  
  
---  
  
## PRIORITY 1 — BUG FIXES  
### Complete all fixes before adding any new features  
  
---  
  
### FIX 1 — Navigation and Back Button  
  
**Problem:**  
Back buttons across multiple areas route to unexpected pages. Browser history is being used instead of explicit route targets. Overlays and full page transitions are being treated as equivalent history entries.  
  
**Fix:**  
1. Audit every back button and navigation trigger in the codebase  
2. Replace all instances of `router.back()` or browser history navigation with explicit route targets  
3. Enforce this navigation hierarchy strictly:  
  
```  
Tunnel (home — default state)  
  └── Kit Room  
        └── Locker Room  
        └── Claim Confirmation Page  
              └── Auth Overlay (if not logged in)  
              └── Payment Portal new tab (if logged in)  
  └── How It Works  
  └── Terms & Conditions  
  └── Partners  
  └── Auth Overlay (from header)  
  └── Admin Dashboard (from auth overlay, admin credentials)  
```  
  
4. Overlays are NOT pages — they sit above the current space and must be dismissed before any space transition occurs  
5. Back from any overlay → dismiss overlay, return to underlying space unchanged  
6. Back from Claim Confirmation Page → return to kit room base state (no pulled jersey, blank template jersey, panel closed)  
7. Back from static pages → return to tunnel  
8. Test every navigation path after fix — document in sweep log  
  
---  
  
### FIX 2 — Locker Room Transition  
  
**Problem:**  
Pressing locker button from kit room after a jersey has been pulled results in a black screen. Previous UI renders on top of locker room. Back button activates previous overlay instead of returning to kit room.  
  
**Fix:**  
1. Identify component that is failing to unmount when locker transition triggers  
2. Force unmount and clear all active overlay states before locker room renders  
3. Locker room must render as a full clean replacement of kit room view  
4. If jersey is currently pulled when locker is accessed:  
   - Dismiss reveal panel  
   - Clear current spin state  
   - Then transition to locker room cleanly  
5. Back button from locker room must always return to kit room base state regardless of what was active before locker was opened  
6. Test full loop: Kit Room (no jersey pulled) → Locker → Back → Kit Room ✓  
7. Test full loop: Kit Room (jersey pulled) → Locker → Back → Kit Room base state ✓  
  
---  
  
### FIX 3 — Scroll Fix  
  
**Problem:**  
Scroll is blocked on admin dashboard and all three static pages. No-scroll rule is being applied globally instead of scoped to game spaces only.  
  
**Fix:**  
1. Locate the global no-scroll CSS rule  
2. Scope it exclusively to game space components:  
   - Tunnel (Position 1)  
   - Kit Room (Position 2)  
   - Locker Room (Position 3)  
3. All other contexts must scroll freely:  
   - Admin dashboard — full scroll  
   - How It Works — full scroll  
   - Terms & Conditions — full scroll  
   - Partners — full scroll  
   - Any overlay whose content exceeds viewport height — internal scroll  
4. Verify on mobile viewport (390px) that game spaces remain non-scrolling  
5. Verify all other pages scroll to bottom of content  
  
---  
  
### FIX 4 — Flags Not Rendering  
  
**Problem:**  
Team flags are not displaying when a jersey card is drawn.  
  
**Fix:**  
1. Integrate flagcdn.com as the flag asset source  
2. Map all 48 FIFA World Cup 2026 participants to their ISO 3166-1 alpha-2 country codes:  
  
```javascript  
const FLAG_CODES = {  
  "Argentina": "ar", "Australia": "au", "Belgium": "be",  
  "Brazil": "br", "Cameroon": "cm", "Canada": "ca",  
  "Chile": "cl", "Colombia": "co", "Costa Rica": "cr",  
  "Croatia": "hr", "Denmark": "dk", "Ecuador": "ec",  
  "Egypt": "eg", "England": "gb-eng", "France": "fr",  
  "Germany": "de", "Ghana": "gh", "Honduras": "hn",  
  "Iran": "ir", "Italy": "it", "Ivory Coast": "ci",  
  "Japan": "jp", "Mexico": "mx", "Morocco": "ma",  
  "Netherlands": "nl", "New Zealand": "nz", "Nigeria": "ng",  
  "Panama": "pa", "Paraguay": "py", "Peru": "pe",  
  "Poland": "pl", "Portugal": "pt", "Qatar": "qa",  
  "Saudi Arabia": "sa", "Senegal": "sn", "Serbia": "rs",  
  "South Korea": "kr", "Spain": "es", "Switzerland": "ch",  
  "Trinidad and Tobago": "tt", "Tunisia": "tn", "Turkey": "tr",  
  "Ukraine": "ua", "United States": "us", "Uruguay": "uy",  
  "Venezuela": "ve", "Wales": "gb-wls", "Japan": "jp"  
  // Confirm full 48 against FIFA official participant list  
  // when API-Football data is confirmed  
}  
  
// Flag URL pattern  
const getFlagUrl = (countryName) =>  
  `https://flagcdn.com/w80/${FLAG_CODES[countryName]}.png`  
```  
  
3. Replace all flag asset references with flagcdn.com URLs  
4. Add fallback: if flag fails to load, show a neutral placeholder (grey circle or country initial)  
5. Test flag renders in:  
   - Kit room dossier panel  
   - Tunnel wall claimed jersey slots  
   - Claim confirmation page  
  
---  
  
## PRIORITY 2 — MULTIPLIER LOGIC  
  
**Problem:**  
Band and weight values are visible in admin dashboard but multipliers have no visible effect on pricing.  
  
**Implementation:**  
  
Confirmed multiplier ranges:  
```javascript  
const BAND_MULTIPLIERS = {  
  1: { min: 1.6, max: 1.9 }, // Favorites  
  2: { min: 1.3, max: 1.5 }, // Contenders  
  3: { min: 1.1, max: 1.2 }, // Fielders  
  4: { min: 1.0, max: 1.0 }, // Outside (floor)  
}  
```  
  
Price floors:  
```javascript  
const PRICE_FLOORS = {  
  replica:   1600, // ZAR  
  authentic: 2500  // ZAR  
}  
```  
  
Full price calculation:  
```javascript  
const calculatePrice = (band, jerseyType, phaseMultiplier, pinReduction, pinCount, tournamentPhase) => {  
  const floor = PRICE_FLOORS[jerseyType]  
  const bandMultiplier = randomInRange(  
    BAND_MULTIPLIERS[band].min,  
    BAND_MULTIPLIERS[band].max  
  )  
  const curveF = asymptoticCurve(pinCount, band, tournamentPhase)  
  const effectiveReduction = pinReduction * curveF  
  const rawPrice = floor * bandMultiplier * phaseMultiplier * (1 - effectiveReduction)  
  const finalPrice = Math.max(floor, roundToClean(rawPrice))  
  return finalPrice  
}  
  
// Round to nearest 100 for bands 1-2, nearest 200 for bands 3-4  
const roundToClean = (price) => {  
  if (price >= 2000) return Math.round(price / 200) * 200  
  return Math.round(price / 100) * 100  
}  
  
// Asymptotic curve — diminishing returns on pin stacking  
// Approaches but never reaches 1.0 (full reduction)  
const asymptoticCurve = (pinCount, band, phase) => {  
  const bandFactor = { 1: 0.3, 2: 0.5, 3: 0.7, 4: 0.9 }[band]  
  const phaseFactor = {   
    PRE_TOURNAMENT: 1.0, GROUP_STAGE: 0.9,  
    ROUND_OF_32: 0.8, ROUND_OF_16: 0.7,  
    QUARTER_FINALS: 0.5, SEMI_FINALS: 0.4,  
    FINAL: 0.3  
  }[phase] || 1.0  
  return bandFactor * phaseFactor * (1 - Math.exp(-0.1 * pinCount))  
}  
```  
  
Connect this calculation to:  
- Spin event price output  
- Claim confirmation page price display  
- Admin dashboard weight preview  
  
---  
  
## PRIORITY 3 — NEW FEATURES  
  
---  
  
### FEATURE 1 — Claim Confirmation Page  
  
**Route:** `/claim/confirm`  
  
**Trigger:** User taps CLAIM in kit room → routes to this page (not an overlay)  
  
**Back button:** Returns to kit room base state — no pulled jersey, blank template, panel closed  
  
**Page content:**  
  
```  
┌─────────────────────────────┐  
│  [FLAG]  TEAM NAME          │  
│  ──────────────────────     │  
│  CONFIRM YOUR CLAIM         │  
│                             │  
│  Jersey Type:               │  
│  ○ Replica      R1,600+     │  
│  ○ Authentic    R2,500+     │  
│                             │  
│  Size:                      │  
│  [S] [M] [L] [XL] [XXL]    │  
│  (unavailable sizes greyed) │  
│                             │  
│  ──────────────────────     │  
│  ORDER TOTAL                │  
│  R [calculated price]       │  
│                             │  
│  Pay with:                  │  
│  ┌──────┐ ┌──────┐          │  
│  │PEACH │ │YOCO  │          │  
│  └──────┘ └──────┘          │  
│  ┌──────┐ ┌──────┐          │  
│  │STRIPE│ │PAYFAST         │  
│  └──────┘ └──────┘          │  
│                             │  
│  Backing [TEAM] to win      │  
│  the 2026 World Cup: YES/NO │  
│                             │  
│  [ CONFIRM & PAY ]          │  
│  Opens payment portal       │  
│  in new tab                 │  
│                             │  
│  ← Back to Kit Room         │  
└─────────────────────────────┘  
```  
  
**Logic:**  
- Jersey type selection updates ORDER TOTAL in real time  
- Size selection checks inventory — greyed if unavailable  
- Payment method selection is required before CONFIRM & PAY activates  
- CONFIRM & PAY opens selected payment portal in new tab  
- If user not logged in → auth overlay appears before payment portal opens  
- Prediction toggle: YES backs the team, NO skips prediction  
  
---  
  
### FEATURE 2 — Opening Match Spike Period  
  
Add the 2026 FIFA World Cup opening match as the first spike period:  
  
```javascript  
{  
  id: "spike_opening_match",  
  match: "2026 FIFA World Cup — Opening Match",  
  team_a: "[TBC — confirm from FIFA schedule]",  
  team_b: "[TBC — confirm from FIFA schedule]",  
  kickoff: "2026-06-11T20:00:00", // confirm exact time  
  status: "LIVE", // set to LIVE as of today  
  narrative: "The tournament is underway. Every team is still in contention. Spin now before the field starts to narrow.",  
  display_from: "2026-06-11T00:00:00",  
  display_until: "2026-06-11T23:59:59"  
}  
```  
  
Surface in tunnel header spike indicator and spike overlay immediately.  
  
---  
  
### FEATURE 3 — Tunnel Empty Slot Preview  
  
**Problem:** Empty claimed jersey slots are not visible or interactive in tunnel.  
  
**Fix:**  
1. Render at minimum one empty carved slot on left wall even with no claims  
2. Empty slot is tappable — opens close-up view  
3. Close-up view of empty slot:  
  
```  
┌─────────────────────────────┐  
│  ✕                          │  
│                             │  
│  ┌─────────────────────┐   │  
│  │                     │   │  
│  │   [JERSEY OUTLINE]  │   │  ← Jersey placeholder  
│  │   (empty slot)      │   │    at correct scale  
│  │                     │   │  
│  └─────────────────────┘   │  
│                             │  
│  This slot is waiting       │  
│  for your next claim.       │  
│                             │  
│  [ SPIN NOW ]               │  
└─────────────────────────────┘  
```  
  
4. All empty slots on right wall (Loop 2) same treatment with different message:  
```  
  This slot unlocks in Loop 2.  
  Keep spinning to get there.  
```  
  
---  
  
### FEATURE 4 — Jersey Placeholder Scaling  
  
In every position where a jersey vector will eventually appear, render a correctly proportioned placeholder box showing the exact scale and aspect ratio the vector will occupy.  
  
Positions requiring placeholders:  
- Tunnel left wall slots — portrait rectangle, roughly 3:4 ratio  
- Kit room rack background — landscape, side profile, multiple at reduced scale  
- Kit room foreground — large portrait, full front-facing, dominant in frame  
- Locker rail — portrait, side profile, scrollable  
- Claim confirmation page — portrait, full front-facing  
  
Use a grey outlined rectangle with a small label: `[JERSEY ASSET — TBC]`  
This allows the illustrator to see exact dimensions required for vector production.  
  
---  
  
### FEATURE 5 — API Connections Admin Module  
  
**Add to admin dashboard as new module:**  
  
```  
API CONNECTIONS  
  
── Football Data ──────────────────────────  
  
Port 1: API-Football  
Status: [CONNECTED / DISCONNECTED / ERROR]  
Last sync: [timestamp]  
Participants loaded: [count]  
[TEST] [DISCONNECT] [RECONNECT]  
  
Port 2: Second Provider (TBC)  
Status: AWAITING CREDENTIALS  
[CONFIGURE]  
  
── Google Sheets ───────────────────────────  
  
Order Sheet  
Status: [CONNECTED / DISCONNECTED / ERROR]  
Last write: [timestamp]  
[TEST] [DISCONNECT] [RECONNECT]  
  
── Payment Portals ─────────────────────────  
  
Active options shown to users:  
☑ Peach Payments  [TEST] [REMOVE]  
☑ Yoco            [TEST] [REMOVE]  
☑ Stripe          [TEST] [REMOVE]  
☑ PayFast         [TEST] [REMOVE]  
  
[+ ADD PAYMENT PORTAL]  
  Name: ________________  
  Logo: [upload]  
  Redirect URL: ________________  
  API endpoint: ________________  
  [ACTIVATE]  
  
── Supabase ────────────────────────────────  
  
Database  
Status: [CONNECTED / DISCONNECTED]  
(Read only — manage via Supabase dashboard)  
  
── FIFA Direct ─────────────────────────────  
  
Status: NOT CONFIGURED  
[CONFIGURE WHEN AVAILABLE]  
```  
  
---  
  
### FEATURE 6 — Two-Port Data Architecture  
  
Implement a provider-agnostic data normalisation layer between external football data providers and the internal weighting system.  
  
```javascript  
// Normalised participant structure  
// Both Port 1 and Port 2 must transform their data into this format  
const normaliseParticipant = (rawData, provider) => ({  
  id:                   string,  // FIFA team code  
  name:                 string,  
  fifa_ranking:         integer,  
  world_cups_won:       integer,  
  recent_form:          float,   // win rate last 6 games 0.0–1.0  
  tournament_odds:      float,   // probability 0.0–1.0  
  confederation:        string,  
  iso_code:             string   // for flag rendering  
})  
```  
  
Port 1 (API-Football) and Port 2 (future provider) both feed through this normalisation layer. The weighting system only ever receives normalised data — swapping providers requires no downstream changes.  
  
---  
  
## PRIORITY 4 — TERMS AND CONDITIONS UPDATE  
  
Replace the current T&C page content with the updated document provided separately (JerseyGenie_TermsAndConditions_v2.md).  
  
Key changes applied in that document:  
- Campaign dates confirmed (11 June 2026 start, Round of 16 close)  
- National Gambling Act 7 of 2004 reference added  
- Consumer Protection Act 68 of 2008 reference added  
- Gambling definition and distinction expanded  
- XP and Digital Pin monetary exchange explicitly prohibited  
- Refund processing within 30 days confirmed  
- Local delivery only, no shipping fees  
- CGSO dispute resolution pathway added  
- Charity distribution section removed  
- Communication language expanded on modification rights  
  
---  
  
## COMPLETION CHECKLIST  
  
- [ ] Sweep complete and logged  
- [ ] All back buttons use explicit route targets  
- [ ] Full navigation hierarchy tested end to end  
- [ ] Locker room opens cleanly with and without jersey pulled  
- [ ] All static pages scroll to bottom  
- [ ] Admin dashboard scrolls fully  
- [ ] Flags render on all jersey cards  
- [ ] Flag fallback renders if asset fails  
- [ ] Multiplier logic connected — price varies by band  
- [ ] Price never drops below R1,600 (replica) or R2,500 (authentic)  
- [ ] Claim confirmation page loads from CLAIM button  
- [ ] Size selection shows availability  
- [ ] Jersey type selection updates price in real time  
- [ ] All four payment portals selectable  
- [ ] Selected portal opens in new tab  
- [ ] Back from confirmation returns to kit room base state  
- [ ] Opening match spike period visible in tunnel header  
- [ ] Empty tunnel slots visible and tappable  
- [ ] Empty slot close-up view renders correctly  
- [ ] Jersey placeholder boxes visible at correct scale in all positions  
- [ ] API connections panel renders in admin dashboard  
- [ ] Both data ports visible (Port 1 active, Port 2 awaiting)  
- [ ] Payment portal add/remove works in admin panel  
- [ ] T&C page updated with v2 content  
  
---  
  
*Jersey Genie — Lazy Dragon Fruit | World Cup 2026 | Confidential*  
*Build Update Prompt — Session 5*  
