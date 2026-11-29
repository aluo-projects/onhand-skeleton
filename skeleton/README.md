# OnHand Skeleton

**Build a domain-specific "use what you have" app in about 15 minutes.**

OnHand is a reusable, dependency-free engine that answers one question:
*"Given what I already own and my current preferences, what should I do?"*
You supply the domain (ingredients, clothes, plants, …); the engine handles
scoring, rendering, and persistence.

## Prerequisites

No build step, no npm, no bundler.  Any static file server works — including
`python3 -m http.server`, GitHub Pages, or just opening the file in a browser
with a local server extension.

## Quick start

```
onhand-skeleton/
├── skeleton/          ← shared engine — never copy, always import
│   ├── engine.js
│   ├── onhand.css
│   └── README.md
└── apps/
    └── my-new-app/    ← your new app
        ├── index.html
        ├── app.js
        └── domain.js
```

### 1 — Copy an app folder

```bash
cp -r apps/fridge-chef apps/my-new-app
```

### 2 — Rewrite `domain.js`

This is the only file you need to change.  See the schema below.

### 3 — Wire it up in `app.js`

```js
import { renderApp } from '../../skeleton/engine.js';
import domain from './domain.js';

renderApp(document.getElementById('app'), domain);
```

### 4 — Set up `index.html`

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>My New App</title>
  <link rel="stylesheet" href="../../skeleton/onhand.css" />
</head>
<body>
  <div id="app"></div>
  <script type="module" src="app.js"></script>
</body>
</html>
```

Serve from the repo root (not from inside the app folder) so the relative
path `../../skeleton/engine.js` resolves correctly.

---

## Domain config schema

`domain.js` is a plain ES module that exports one object.

```js
export default {
  // ── Identity ─────────────────────────────────────────────────────
  appId:   'my-app',       // unique; namespaces localStorage keys
  title:   'My App',       // shown in the header <h1>
  tagline: 'Short pitch.', // shown below the title

  // ── Theme (CSS colour values) ─────────────────────────────────────
  accent: '#4f7a4a',       // primary interactive colour
  bg:     '#f8f6f2',       // page background
  card:   '#ffffff',       // card surface

  // ── UI labels ────────────────────────────────────────────────────
  labels: {
    inventory:        'What I have',      // inventory section heading
    addPlaceholder:   'Add item…',        // text-input placeholder
    priorityOn:       'Use soon',         // tooltip when priority=true
    priorityOff:      'Mark use-soon',    // tooltip when priority=false
    constraintsHeading: 'My preferences', // constraints section heading
    planHeading:      'My plan',          // plan section heading
    missingHeading:   'You\'ll also need',// heading above missing-tags list
    runnersUpHeading: 'Also consider',    // heading above runner-up cards
    shuffleButton:    'Show me another',  // shuffle button text
    resetButton:      'Reset',            // reset-inventory button text
    noPlanMessage:    'Nothing matches — try adjusting your preferences.',
  },

  // ── Constraints ───────────────────────────────────────────────────
  // Each field has:
  //   key     – machine key referenced in catalog fits
  //   label   – human label shown in the UI
  //   type    – 'single' | 'multi' | 'range'
  //   options – required for single/multi; array of string values
  //   min/max – required for range; numbers
  //   default – optional initial value
  constraints: [
    { key: 'effort', label: 'Effort', type: 'single',
      options: ['quick', 'medium', 'involved'], default: 'quick' },
    { key: 'occasion', label: 'Occasion', type: 'multi',
      options: ['casual', 'work', 'formal'] },
    { key: 'quantity', label: 'Quantity', type: 'range',
      min: 1, max: 10, default: 2 },
  ],

  // ── Catalog ───────────────────────────────────────────────────────
  // Each entry describes one "plan" the engine may recommend.
  catalog: [
    {
      id:    'example-01',
      title: 'Example Plan',
      blurb: 'A short human-readable description.',

      // Tags that MUST be covered by inventory for a good score (+3 each)
      needs: ['tag-a', 'tag-b'],

      // Tags that are nice to have but not essential (+1 each)
      wants: ['tag-c'],

      // Hard-exclude rule: each key → allowed value(s) or [min, max]
      fits: {
        effort:   ['quick', 'medium'],  // array of allowed single-select values
        occasion: ['casual'],           // multi: at least one value must match
        quantity: [1, 4],               // range: user value must be in [min,max]
      },
    },
  ],

  // ── Seed inventory ────────────────────────────────────────────────
  // Loaded into localStorage on the very first run so the app demos immediately.
  // Item shape: { id, name, tags: string[], qty: number, priority: boolean }
  seedItems: [
    { id: 'item-01', name: 'Item A', tags: ['tag-a'], qty: 1, priority: false },
    { id: 'item-02', name: 'Item B', tags: ['tag-b'], qty: 2, priority: true  },
  ],
};
```

---

## Scoring rules

The engine scores every catalog entry that **passes the `fits` filter**:

| Contribution                                 | Points    |
| -------------------------------------------- | --------- |
| Each `needs` tag present in inventory        | +3        |
| Each `wants` tag present in inventory        | +1        |
| Each covered tag that belongs to a *priority* item | +2  |

Entries are ranked descending by score; ties are broken by fewest missing
`needs` tags.  For each ranked entry the engine returns:

```
{ entry, score, coveredTags, missingTags, reasons }
```

`reasons` contains one human-readable string per priority item that
contributed ("uses Item B first — marked use-soon") plus a summary string
("matches 2 of 3 key items").  A result with no reasons is a bug.

---

## Worked example — PlantCare

*PlantCare* helps you decide which houseplants to water or repot today, given
the supplies in your cabinet.

**Inventory items** are supplies (e.g. "liquid fertiliser", "terracotta pot")
each tagged by what they help with (`fertilise`, `repot`, `mist`, …).

**Constraints** could include:
- `timeAvailable` (range, 5–60 minutes) — how long you have today
- `season` (single: spring / summer / autumn / winter) — to filter
  season-sensitive tasks

**A catalog entry** might look like:

```js
{
  id:    'repot-monstera',
  title: 'Repot the Monstera',
  blurb: 'Move it to the next pot size before the growing season peaks.',
  needs: ['repot', 'fresh-compost'],
  wants: ['root-treatment'],
  fits: {
    timeAvailable: [20, 60],          // needs at least 20 min
    season:        ['spring', 'summer'],
  },
}
```

**Seed inventory** might include one terracotta pot (tagged `repot`) and a bag
of compost (tagged `repot`, `fresh-compost`), so the app demoes immediately on
first open.

The only file you write is `domain.js` — the engine and CSS are shared as-is.

---

## Engine public API

```js
import { createStore, scorePlans, renderApp } from '../../skeleton/engine.js';
```

### `createStore(appId, seedItems)`

Returns `{ list, add, remove, togglePriority, reset }`.

- `list()` → current items array
- `add(item)` → upsert by `item.id`
- `remove(id)` → remove by id
- `togglePriority(id)` → flip `priority` boolean
- `reset()` → restore seed items

### `scorePlans({ inventory, catalog, constraints })`

Returns a ranked array of `{ entry, score, coveredTags, missingTags, reasons }`.

### `renderApp(rootEl, domain)`

Renders the full UI into `rootEl` using the given domain config.  Calling it
again on the same element (e.g. after a hot-reload) is safe — the element is
cleared first.
