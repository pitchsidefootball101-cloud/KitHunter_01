---
name: Jersey Genie bootstrap quirks
description: Lessons from wiring the Jersey Genie full-stack app — CSS, React hooks, Tailwind v4, Zustand.
---

## Lessons

**Tailwind v4 `border-border` error**
`@apply border-border` fails in Tailwind v4 unless `--color-border` is defined in the `@theme inline` block. Add `--color-border: var(--color-ash)` (or equivalent) to the theme.
**Why:** Tailwind v4 only generates utilities for color tokens registered in `@theme`, not for arbitrary CSS variables.

**CSS @import ordering**
Google Fonts `@import url(...)` must be the very first line in the CSS file — before `@import "tailwindcss"`, `@import "tw-animate-css"`, and any plugins. PostCSS enforces this.
**Why:** PostCSS throws `@import must precede all other statements` if it encounters an @import after any CSS rules have been generated.

**useEffect + useMutation infinite loop**
Never put a `useMutation` result object in a `useEffect` dependency array. Each render returns a new object identity, causing infinite effect re-runs. Use `useRef` to capture the current mutation object and call it from the ref inside the effect.
**Why:** useMutation objects are not referentially stable across renders; listing them as deps causes a dependency cycle.

**Zustand not in package.json**
Design subagents that use Zustand (`create` from `zustand`) may not add it to package.json. Always install it explicitly: `pnpm --filter @workspace/<slug> add zustand`.

**Orval-generated query hooks + react-query v5**
`UseQueryOptions` in react-query v5 requires `queryKey` as a required field, but orval-generated query wrappers derive it internally. When passing only `{ enabled: boolean }` as query options, TypeScript will error. Fix: `{ enabled: !!foo } as any` is acceptable since the queryKey is auto-provided at runtime.

**Workflow health check false negative**
Vite dev servers may take 8-10s to open their port after the pnpm process starts. The `restart_workflow` tool times out at 60s by default but the check may fail if the port opens exactly at the boundary. Use `workflow_timeout: 90` for Vite projects.
