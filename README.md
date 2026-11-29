# 🎃 OnHand — one skeleton, two apps

**Kiroween 2026 · Skeleton Crew category**

OnHand is a lean, dependency-free skeleton for a whole family of apps
that answer one question:

> **Given what I already have, what should I do with it?**

You give the engine an *inventory* (things you own), some *constraints*
(time, weather, occasion…), and a *catalog* of candidate plans. It hands
back a ranked plan that **explains itself** — which of your things it
uses, what you're missing, and why it picked this one.

## The two apps (same engine, zero copied code)

| App | Inventory | Constraints | Plan | Live demo |
| --- | --------- | ----------- | ---- | --------- |
| 🍳 [FridgeChef](apps/fridge-chef/) | ingredients in your fridge | time, mood | tonight's recipe | [Open](https://aluo-projects.github.io/onhand-skeleton/apps/fridge-chef/) |
| 👗 [ClosetCraft](apps/closet-craft/) | clothes in your wardrobe | temperature, occasion, rain | today's outfit | [Open](https://aluo-projects.github.io/onhand-skeleton/apps/closet-craft/) |

Each app folder contains only `index.html`, a 4-line `app.js`, and a
`domain.js` (config + data). Both import the one shared engine from
[`skeleton/engine.js`](skeleton/engine.js) — the engine contains no
domain nouns at all. Food waste and fashion waste, one foundation:
*use what you have first.*

## Build a third app in ~15 minutes

See [`skeleton/README.md`](skeleton/README.md) — copy an app folder,
rewrite `domain.js`, done. The guide includes the full config schema
and a worked third example (a plant-care planner) in prose.

## How it was built with Kiro

Spec-driven, end to end — the specs came first, the code second:

- [`.kiro/steering/onhand-architecture.md`](.kiro/steering/onhand-architecture.md)
  — the architecture contract every generation had to obey (zero build
  step, engine purity, explainable recommendations…).
- [`.kiro/specs/`](.kiro/specs/) — one spec pack per deliverable
  (`onhand-skeleton`, `fridge-chef`, `closet-craft`), each with
  `requirements.md`, `design.md`, `tasks.md`.
- **Kiro CLI** implemented each spec pack in turn; each implementation
  was verified with automated smoke tests against the real engine
  (cold-weather ranking, rain exclusions, priority-item reasons…).

## Run it locally

Any static server, no build step:

```sh
python3 -m http.server 8000
# then open http://localhost:8000/apps/fridge-chef/
```

## License

MIT — see [LICENSE](LICENSE).
