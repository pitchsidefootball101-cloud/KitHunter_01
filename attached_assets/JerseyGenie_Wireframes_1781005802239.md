# Jersey Genie — Spatial Wireframes

## Mobile-First / Portrait / Depth-Axis Layout

### Three-Space Compound: Tunnel → Kit Room → Cabinet

-----

## DESIGN TOKENS (Reference)

```
PALETTE
  --void:        #0A0A0A   Background / deepest shadow
  --concrete:    #1C1C1C   Tunnel walls / structural surfaces
  --pitch:       #111D13   Green undertone / ground surfaces
  --forest:      #1A4A2E   Active accent / forest green
  --gold:        #C9A84C   Hero accent / claim moments
  --ash:         #4A4A4A   Inactive / locked states
  --bone:        #E8E4DC   Primary text / jersey labels
  --flare:       #F5F0E8   Highlight / price reveal

TYPOGRAPHY
  Display:   Bebas Neue — headlines, jersey names, CTAs
  Body:      Space Grotesk — dossier copy, labels, terms
  Data:      Space Mono — prices, XP values, countdown timers

GRID
  Mobile viewport: 390px wide (iPhone 14 base)
  Safe zones: 24px horizontal margin
  Persistent header: 56px
  Persistent footer CTA zone: 88px
  Active content zone: calc(100vh - 144px)
```

-----

## POSITION 1 — THE TUNNEL

### Home / Dashboard / Default State

```
┌─────────────────────────────┐  ← 390px
│  [XP ◆ 000]    [▶ JUN 15]  │  ← Persistent header 56px
│   currency      spike alert  │
├─────────────────────────────┤
│                             │
│  ╔═══╗               ╔═══╗ │  ← Tunnel walls, left & right
│  ║ J ║               ║   ║ │    Left: claimed jerseys, lit
│  ║ E ║               ║ · ║ │    Right: Loop 2 slots, dark
│  ║ R ║               ║ · ║ │    (present as negative space)
│  ║ S ║               ║ · ║ │
│  ║ E ║               ║ · ║ │
│  ║ Y ║               ║ · ║ │
│  ╚═══╝               ╚═══╝ │
│                             │
│         ┌───────┐           │  ← Kit room opening
│         │  KIT  │           │    Centred, lit from within
│         │ ROOM  │           │    Directional line pattern:
│         │  ▶▶   │           │    tunnel walls converge here
│         └───────┘           │
│                             │
├─────────────────────────────┤
│       [ SPIN NOW → ]        │  ← Primary CTA, 88px footer zone
└─────────────────────────────┘

SPATIAL NOTES:
- Tunnel walls carry perspective lines converging on kit room opening
- Left wall: jersey slots fill top-to-bottom as user claims items
  Empty slots visible from day one — presence implies accumulation
- Right wall: Loop 2 slots identical in structure, fully dark
  Same slot shape signals future parity without explanation
- Kit room opening: centred, brighter than tunnel, slight warm light
  This is the weaning point — dominant, unambiguous
- Floor: pitch-grid texture, subtle, runs toward vanishing point
- No scroll. Fixed viewport. Everything visible at once.

PERSISTENT HEADER ELEMENTS:
  Left:  XP/currency — [◆ symbol] + [value in Space Mono]
  Right: Spike period — next match or live status indicator
         Dormant state: dim, next date shown
         Active state: pulsing, live match indicator

INTERACTION:
  Tap kit room opening → camera push forward → Position 2
  Tap claimed jersey (left wall) → jersey detail overlay
  Tap spike indicator → spike period detail overlay
```

-----

## POSITION 2 — THE KIT ROOM

### Spin Interface / Active Game State

```
┌─────────────────────────────┐
│  [XP ◆ 000]    [▶ JUN 15]  │  ← Persistent header (same)
├─────────────────────────────┤
│                             │
│  ║                      ║  │  ← Rack perspective lines
│  ║  [28] [07] [14] [03] ║  │    Jersey numbers visible
│  ║───────────────────── ║  │    Rack runs left to right
│  ║  □     □     □    □  ║  │    with angled vanishing point
│  ║  □     □     □    □  ║  │    to the right — depth implied
│  ║  □     □     □    □  ║  │
│  ║                      ║  │
│         ↑↑↑               │  ← Grab zone indicator
│     [ PULL JERSEY ]        │    Centred, tactile language
│                             │
│  ┌──────────────────────┐  │  ← Reveal panel (bottom sheet)
│  │ [FLAG] TEAM NAME     │  │    Slides up on jersey pull
│  │ ──────────────────── │  │    Contains dossier info:
│  │ Tier: Contender      │  │    team, tier, tournament info
│  │ World Cups: 2        │  │
│  │                      │  │
│  │      R$ 1,600        │  │  ← Price in gold / Bebas Neue
│  │                      │  │
│  │  [ RESPIN ]  [CLAIM] │  │  ← Respin dominant (wider)
│  └──────────────────────┘  │    Claim secondary (narrower)
├─────────────────────────────┤
│  ← BACK          STORE →   │  ← Footer navigation
└─────────────────────────────┘

SPATIAL NOTES:
- Jersey rack fills the active content zone
- Rack angle uses vanishing point right — creates depth, implies
  abundance. Many jerseys. The one you want is in there somewhere.
- Jersey numbers show before identity — number first, team reveal
  is part of the pull moment
- Grab zone is the interaction trigger — tap or swipe upward
  Physical language: you are reaching for the rack
- Cabinet visible as warm glow through opening at rack's far right
  Partially occluded by rack depth. Present but not accessible.

REVEAL PANEL — COLLAPSED STATE (before spin):
  Not visible. Rack fills full content zone.

REVEAL PANEL — EXPANDED STATE (after pull):
  Slides up from bottom. Covers lower 60% of screen.
  Rack still visible in top 40% — spatial context preserved.
  Jersey pulled is now foregrounded / highlighted on rack.

DOSSIER CONTENT:
  - National flag (fixed data asset)
  - Team name in Bebas Neue
  - Tier indicator (Favorite / Contender / Fielder)
  - Tournament history line (World Cups won — fixed data)
  - Current tournament status (live data — updates per phase)
  - Price in gold — large, Bebas Neue, dominant
  - Phase multiplier indicator — subtle, data format
    Shows: BASE × MULTIPLIER = FINAL (Space Mono)

CTA HIERARCHY:
  RESPIN — full width minus 80px, forest green, Bebas Neue
  CLAIM  — 72px wide, gold border, secondary visual weight
  Respin is always reachable by right thumb without repositioning

INTERACTION:
  Tap/swipe up on rack → jersey pull animation → reveal panel
  Tap RESPIN → panel collapses → new pull available
  Tap CLAIM → payment overlay (full screen, separate flow)
  Tap ← BACK → camera pull back → Position 1 (Tunnel)
  Tap STORE → (locked at launch) → locked state overlay
```

-----

## POSITION 3 — THE CABINET

### Store / Loop 2 / Locked at Launch

```
┌─────────────────────────────┐
│  [XP ◆ 000]    [▶ JUN 15]  │  ← Persistent header
├─────────────────────────────┤
│                             │
│  ┌─────┐  ┌─────┐  ┌─────┐ │  ← Display cases, top row
│  │  ▓  │  │  ▓  │  │  ▓  │ │    Vintage jerseys as artefacts
│  │     │  │     │  │     │ │    Spot lit from above
│  └─────┘  └─────┘  └─────┘ │
│                             │
│  ┌─────┐  ┌─────┐  ┌─────┐ │  ← Display cases, bottom row
│  │  ▓  │  │  ▓  │  │  ▓  │ │
│  │     │  │     │  │     │ │
│  └─────┘  └─────┘  └─────┘ │
│                             │
│  ┌──────────────────────┐  │  ← XP spend interface
│  │  SPEND ◆ TO ACQUIRE  │  │    Active in Loop 2 only
│  │  ──────────────────  │  │
│  │  [ UPGRADES ]        │  │  ← Upgrade access point
│  └──────────────────────┘  │
│                             │
├─────────────────────────────┤
│  ← BACK TO KIT ROOM         │
└─────────────────────────────┘

LOCKED STATE (Launch / Loop 1):
  Full space visible but desaturated — ash tones, no gold
  Display cases present, contents obscured (silhouette only)
  XP spend interface replaced with:
  ┌──────────────────────────┐
  │  UNLOCKS WHEN YOU'RE     │
  │  READY. KEEP SPINNING.   │
  └──────────────────────────┘
  XP balance still visible and accumulating — user can see
  their currency building toward something they can't yet reach
  This is intentional tension. The locked state is not a wall,
  it is a promise.

UPGRADE OVERLAY (Loop 2, opens over cabinet):
  Full screen overlay, dark background
  Shows upgrade trait options — each as a card
  Card contains: trait name, effect description, XP cost,
  region/element association, weighting impact indicator
  Confirm purchase → overlay closes → cabinet state updates
```

-----

## OVERLAY STATES

### Payment Overlay (triggered by CLAIM)

```
┌─────────────────────────────┐
│           ✕                 │  ← Dismiss (returns to kit room)
│                             │
│  [FLAG]  TEAM NAME          │
│  ──────────────────────     │
│  Your prediction:           │
│  [TEAM NAME] wins           │
│  the 2026 World Cup         │
│                             │
│       R$ 1,600              │  ← Price confirmed, gold
│                             │
│  If they win:               │
│  Full refund. No catch.     │
│                             │
│  [ CONFIRM & PAY ]          │  ← Triggers payment portal
│                             │
│  One claim. No undo.        │  ← Permanence language
└─────────────────────────────┘
```

### Spike Period Overlay (triggered by header tap)

```
┌─────────────────────────────┐
│  SPIKE PERIOD               │  ← Bebas Neue, gold
│  ──────────────────────     │
│  [MATCH]  Team A vs Team B  │
│  [DATE ]  15 June 2026      │
│  [TIME ]  18:00 CAT         │
│  [STATUS] LIVE / IN 3 DAYS  │
│                             │
│  Why it matters:            │
│  [contextual note — upset   │
│   potential, dark horse     │
│   narrative, etc]           │
│                             │
│  [ SPIN BEFORE IT ENDS ]    │
└─────────────────────────────┘
```

-----

## NAVIGATION MAP

```
                    ┌──────────────┐
                    │    TUNNEL    │  Position 1
                    │  (Home/Hub)  │
                    └──────┬───────┘
                           │ tap opening
                           ▼
                    ┌──────────────┐
              ┌────▶│   KIT ROOM   │◀────┐  Position 2
              │     │  (Spin/Game) │     │
              │     └──────┬───────┘     │
           respin           │ tap store   │
              │             ▼             │
              │     ┌──────────────┐     │
              └─────│   CABINET    │─────┘  Position 3
                    │ (Store/Loop2)│  ← back
                    └──────────────┘

OVERLAYS (float above any position):
  → Payment overlay      (from kit room CLAIM)
  → Jersey detail        (from tunnel wall tap)
  → Spike period detail  (from header tap)
  → Upgrade overlay      (from cabinet, Loop 2)
```

-----

## SPATIAL COMPOSITION PATTERN APPLICATION

*(Referenced from Winters & Zhu, Drexel University)*

```
DIRECTIONAL LINE    Tunnel walls converging on kit room opening
                    Jersey rack angle converging right toward cabinet

FRAMED STRUCTURE    Kit room opening frames the active game space
                    Cabinet opening glimpsed through rack — frames Loop 2

SHIFTING ELEVATION  Kit room sits at slight step down from tunnel
                    Creates descent into play — return is an ascent

WEANING POINT       Kit room opening visible from tunnel — primary pull
                    Cabinet warm light visible from kit room — secondary pull

CONTRASTING SHAPE   Tunnel: raw concrete, linear, organic wall textures
                    Kit room: industrial rack geometry, rigid, numbered
                    Cabinet: glass, warm, curved case profiles
```

-----

*Jersey Genie — Lazy Dragon Fruit | World Cup 2026*
*Spatial Wireframe Document v1.0*