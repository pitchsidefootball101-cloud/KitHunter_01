---
name: Jersey Genie admin auth pattern
description: How the admin dashboard auth gate works and gotchas with VITE_ env vars.
---

## Admin Auth Gate Pattern

The admin dashboard (`/sys/admin`) uses a `?key=` query param checked against `VITE_ADMIN_KEY` in the browser. No match → Wouter `navigate("/")` silently.

**Why VITE_ prefix is required:**
Vite only exposes env vars to the browser bundle if they are prefixed with `VITE_`. Non-prefixed vars (e.g. `ADMIN_KEY`) are only available server-side. Set both:
- `ADMIN_KEY` — for backend Express route auth
- `VITE_ADMIN_KEY` — for frontend Wouter auth gate

**Restart required after adding new env vars:**
Vite dev server bakes `import.meta.env.*` at startup. After calling `setEnvVars()` in a session, always `restart_workflow` for the frontend artifact or the new env vars won't be visible in `import.meta.env`.

**How to apply:**
Any time a new `VITE_` env var is added via the environment-secrets skill or setEnvVars(), restart the Vite workflow before testing the feature that depends on it.
