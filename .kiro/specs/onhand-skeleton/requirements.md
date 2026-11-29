# OnHand Skeleton — Requirements

## Introduction

A reusable, dependency-free web skeleton that turns an inventory of things
a user already owns plus a set of constraints into a ranked, explained
plan. The skeleton is domain-agnostic; concrete apps supply a config.

## Requirements

1. WHEN the app first loads, THE ENGINE SHALL seed the inventory from the
   domain config and persist it to localStorage under the app's `appId`.
2. WHEN a user adds, removes, or priority-marks an inventory item, THE
   ENGINE SHALL update localStorage and re-rank plans immediately.
3. WHEN a user changes any constraint, THE ENGINE SHALL re-rank plans
   immediately without a page reload.
4. WHEN ranking, THE ENGINE SHALL hard-exclude catalog entries whose
   `fits` constraints do not match the user's constraints.
5. WHEN ranking, THE ENGINE SHALL score entries by inventory coverage of
   `needs` tags (heavy), `wants` tags (light), and a bonus for using
   priority items, and SHALL return per-plan human-readable reasons and
   the list of missing tags.
6. WHEN a user taps "Show me another", THE ENGINE SHALL display the
   next-ranked plan, cycling through the ranked list.
7. THE ENGINE SHALL render, for the top plan, the missing-tags list under
   the domain's own label for it (e.g. "Shopping list").
8. THE SKELETON SHALL run from any static host with no build step and no
   network access, using only ES modules and one shared CSS file.
9. THE ENGINE SHALL contain no domain-specific nouns; all domain wording
   SHALL come from the app's `domain.js`.
