# Jersey Genie — Bug Fix Prompt

## Session 4 | Fixes Only — No New Features

### Priority: Resolve all listed bugs before any other work

-----

## OPENING SWEEP

Before applying any fixes, audit the current navigation and routing logic across the entire application. Map every route, every back button, and every overlay trigger. Identify anywhere that:

- A back button routes to an unexpected previous page rather than the logical parent
- An overlay or component renders on top of another without clearing the previous state
- A page or view is unreachable due to a broken transition
- Scroll is disabled on a page that should scroll

Log findings before fixing:

```
SWEEP LOG:
[component/route] — [issue found] — [fix applied]
```

-----

## BUG 1 — LOCKER ROOM NAVIGATION BROKEN

**Reported behaviour:**
Pressing the locker/store button from the kit room does not navigate to the locker room. Instead an invisible overlay or component appears in front, blocking the view. Pressing back does not return to the kit room — it routes to a previously accessed page. Only by pressing back a second time does the locker room become visible.

**Likely cause:**
A previous UI component or overlay is not being unmounted or cleared when the locker room transition is triggered. The locker room is rendering behind an existing component rather than replacing it. The navigation stack is also being polluted — back is resolving to history rather than logical parent.

**Fix required:**

1. Identify which component or overlay is failing to unmount on locker room transition
1. Ensure full cleanup of previous UI state before locker room renders
1. Locker room must render cleanly as a full replacement of the kit room view — no layering
1. Back button from locker room must return directly to kit room — no history pollution
1. Test the full navigation loop:
   Tunnel → Kit Room → Locker Room → Kit Room → Tunnel
   Every back button must resolve to the immediate logical parent, not browser history

-----

## BUG 2 — BACK BUTTONS NOT WORKING CORRECTLY IN CERTAIN AREAS

**Reported behaviour:**
Back buttons in multiple areas are routing to previously accessed pages rather than the logical parent in the navigation hierarchy. This is a navigation stack issue affecting multiple routes.

**Fix required:**

1. Audit all back button implementations across the application
1. Back buttons must use explicit route targets — not `router.back()` or browser history
1. Define and enforce the navigation hierarchy:
   
   ```
   Tunnel (home)
     └── Kit Room
           └── Locker Room
           └── Claim Overlay
                 └── Auth Overlay (if not logged in)
                 └── Payment Portal (if logged in)
     └── How It Works (static page)
     └── Terms & Conditions (static page)
     └── Partners (static page)
   ```
1. Every back button explicitly routes to its defined parent in this hierarchy
1. No back button uses browser history or router.back()
1. Test every back button after fix — document each one in sweep log

-----

## BUG 3 — ADMIN DASHBOARD NOT SCROLLABLE

**Reported behaviour:**
The admin dashboard cannot be scrolled. Content below the viewport is inaccessible.

**Fix required:**

1. Identify where scroll is being blocked on the admin dashboard — likely a global no-scroll rule being applied incorrectly
1. The no-scroll rule applies ONLY to the three game spaces:
- Tunnel (Position 1)
- Kit Room (Position 2)
- Locker Room (Position 3)
1. All other pages and views must scroll freely:
- Admin dashboard — full scroll
- How It Works — full scroll
- Terms & Conditions — full scroll
- Partners — full scroll
- Any overlay with content exceeding viewport height — scroll within overlay
1. Apply scroll fix without affecting the game spaces
1. Confirm admin dashboard scrolls to bottom of all module content

-----

## BUG 4 — STATIC PAGES NOT SCROLLABLE

**Reported behaviour:**
How It Works, Terms & Conditions, and Partners pages are not scrollable.

**Fix required:**
Same root cause as Bug 3. Confirm the no-scroll rule is scoped only to game space components. All three static pages must scroll freely. Verify on mobile viewport (390px width).

-----

## ADDITIONAL ITEMS — NOT BUGS, LOW PRIORITY

These are noted for awareness but should not be worked on until all four bugs above are resolved and confirmed fixed:

**Header crowding:**
The top header bar is getting cluttered. Some elements may move into the account/user menu. Decision on what moves where is deferred to next design session. No changes to header until instructed.

**Admin dashboard access from UI:**
Currently accessible only via direct URL with env key. A trigger within the auth overlay for admin login is needed. Deferred until bug fixes are complete.

**Tunnel bottom branding:**
SPIN NOW button to be replaced with static branding placeholder. Deferred until cosmetics phase.

**Tunnel left wall empty slots:**
Empty carved slot placeholders and close-up view to be built. Deferred until bug fixes complete.

**Claim conditional routing:**
Claim button to route to auth overlay if not logged in, payment portal if logged in. Deferred until bug fixes complete.

-----

## COMPLETION CHECKLIST

Do not close this session until all of the following are confirmed:

- [ ] Sweep complete — navigation and routing audit logged
- [ ] Locker room opens cleanly from kit room with no overlay interference
- [ ] Back button from locker room returns to kit room
- [ ] All back buttons route to logical parent, not browser history
- [ ] Full navigation loop tested: Tunnel → Kit Room → Locker → Kit Room → Tunnel
- [ ] Admin dashboard scrolls to bottom of all content
- [ ] How It Works scrolls to bottom of content
- [ ] Terms & Conditions scrolls to bottom of content
- [ ] Partners scrolls to bottom of content
- [ ] No scroll regression on game spaces (tunnel, kit room, locker remain non-scrolling)

-----

*Jersey Genie — Lazy Dragon Fruit | World Cup 2026 | Confidential*
*Bug Fix Prompt — Session 4*