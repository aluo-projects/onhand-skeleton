# OnHand — Architecture Steering

## What OnHand is

OnHand is a skeleton (starter template) for a family of apps that all answer
the same question: **"Given what I already have, what should I do with it?"**

Every OnHand app is the same engine wearing a different domain:

| Engine concept | FridgeChef (food)     | ClosetCraft (fashion)   |
| -------------- | --------------------- | ----------------------- |
| Inventory item | an ingredient I own   | a garment I own         |
| Constraint     | time, servings, taste | temperature, occasion   |
| Catalog entry  | a recipe              | an outfit combination   |
| Plan           | tonight's dish        | today's outfit          |
| Missing list   | shopping list         | "gaps in your wardrobe" |

## Hard rules for all code in this repo

1. **Zero build step, zero dependencies.** Plain HTML + CSS + ES modules.
   Every app must run by opening its folder over any static file server
   (including GitHub Pages). No npm, no bundler, no framework.
2. **The engine never knows the domain.** `skeleton/engine.js` must not
   contain the words recipe, ingredient, outfit, garment, or any other
   domain noun. Domains live only in an app's `domain.js` config + data.
3. **An app is config + data + a thin page.** An app folder contains:
   `index.html`, `app.js` (wiring only), `domain.js` (config + catalog),
   and imports the shared engine from `../../skeleton/engine.js`.
   Copying engine code into an app folder is forbidden — apps must import
   the one shared engine, that is the whole point of the skeleton.
4. **Persistence is localStorage**, keyed by the app's `appId`, storing
   only the user's inventory and last constraints. First run seeds the
   inventory from the domain config so the app demos instantly.
5. **Every recommendation must explain itself.** The engine returns, for
   each plan, a list of human-readable reasons ("uses spinach — expiring
   soon", "matches 5 of 6 items you have"). A plan without reasons is a bug.
6. **Mobile-first, single column, big tap targets.** Both apps are meant
   to be used standing in a kitchen or in front of a wardrobe, on a phone.
7. **Language of the UI is English** (the judging audience), code comments
   in English, no external fonts or images — emoji and CSS only, so the
   apps work fully offline.

## Engine contract (implemented once, in `skeleton/engine.js`)

- `createStore(appId, seedItems)` → `{ list(), add(item), remove(id),
  togglePriority(id), reset() }`. Item shape:
  `{ id, name, tags: string[], qty: number, priority: boolean }`
  (`priority` = "use soon / favourite", domain wording differs).
- `defineConstraints(fields)` — field shapes:
  `{ key, label, type: 'single'|'multi'|'range', options?, min?, max? }`.
- `scorePlans({ inventory, catalog, constraints })` → ranked plans.
  Catalog entry shape:
  `{ id, title, needs: string[] (tags), wants: string[] (tags),
     fits: { constraintKey: allowedValues | [min,max] }, blurb }`.
  Scoring: +3 per `needs` tag covered by inventory, +1 per `wants` tag
  covered, +2 per covered tag on a `priority` item, hard-exclude when a
  `fits` constraint does not match. Each plan returns
  `{ entry, score, coveredTags, missingTags, reasons: string[] }`.
- `renderApp(rootEl, domain)` — renders inventory editor, constraint
  form, top plan + 2 runner-ups, a "Show me another" shuffle button that
  walks down the ranked list, and the missing-items list.
