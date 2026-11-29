# OnHand Skeleton — Design

## Files

- `skeleton/engine.js` — the whole engine: store, scoring, rendering.
  Exported API: `createStore`, `scorePlans`, `renderApp`.
- `skeleton/onhand.css` — shared mobile-first styles, themed by CSS
  variables that each app overrides from its domain config
  (`--accent`, `--bg`, `--card`).
- `skeleton/README.md` — "build a new app in 15 minutes" guide: copy an
  app folder, rewrite `domain.js`, done. Includes the domain config
  schema with a worked mini-example.

## Data flow

`domain.js` (config + catalog + seed inventory)
→ `app.js` calls `renderApp(root, domain)`
→ engine builds store, renders inventory list, constraint form, plan area
→ every state change re-runs `scorePlans` and re-renders only the plan area.

## Scoring detail

```
for each catalog entry:
  if any fits[key] mismatches constraints[key]: skip
  score = 3*|needs ∩ inventoryTags| + 1*|wants ∩ inventoryTags|
        + 2*|covered tags belonging to priority items|
  reasons: one string per covered priority item ("uses X first — marked use-soon"),
           one summary ("matches n of m key items")
  missing = needs not covered
sort desc by score, tie-break: fewer missing first
```

## Rendering

Single column, max-width 560px. Sections: header (app title + tagline
from config), "What I have" inventory chips with add/remove/priority,
"My plan" top card with reasons and missing list, two runner-up mini
cards, shuffle button, constraint controls above the plan area.
All labels come from the domain config (`labels` object).
