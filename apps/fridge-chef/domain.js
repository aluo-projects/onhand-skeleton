/**
 * FridgeChef — domain config + data.
 * All behaviour lives in the shared engine; this file only describes
 * the food domain: seed fridge, constraint fields, and the recipe catalog.
 */

// Time fit: a recipe taking `mins` minutes is cookable whenever the
// user has between `mins` and 60 minutes available (slider max).
const t = (mins) => [mins, 60];

const seedItems = [
  { id: 'egg',      name: 'Eggs',          tags: ['egg'],      qty: 6,  priority: false },
  { id: 'spinach',  name: 'Spinach',       tags: ['spinach'],  qty: 1,  priority: true },
  { id: 'tomato',   name: 'Tomatoes',     tags: ['tomato'],   qty: 4,  priority: false },
  { id: 'rice',     name: 'Rice',          tags: ['rice'],     qty: 1,  priority: false },
  { id: 'chicken',  name: 'Chicken breast', tags: ['chicken'], qty: 2, priority: false },
  { id: 'tofu',     name: 'Tofu',          tags: ['tofu'],     qty: 1,  priority: false },
  { id: 'mushroom', name: 'Mushrooms',     tags: ['mushroom'], qty: 1,  priority: true },
  { id: 'garlic',   name: 'Garlic',        tags: ['garlic'],   qty: 1,  priority: false },
  { id: 'soy',      name: 'Soy sauce',     tags: ['soy'],      qty: 1,  priority: false },
  { id: 'noodle',   name: 'Noodles',       tags: ['noodle'],   qty: 1,  priority: false },
  { id: 'cheese',   name: 'Cheese',        tags: ['cheese'],   qty: 1,  priority: false },
  { id: 'carrot',   name: 'Carrots',       tags: ['carrot'],   qty: 3,  priority: false },
];

const catalog = [
  {
    id: 'spinach-egg-stirfry',
    title: 'Spinach & Egg Stir-fry (15 min)',
    needs: ['egg', 'spinach', 'garlic'],
    wants: ['soy', 'rice'],
    fits: { time: t(15), mood: ['light', 'quick'] },
    blurb: 'Silky eggs folded through wilted spinach and garlic, over rice if you have it.',
  },
  {
    id: 'tomato-egg-noodles',
    title: 'Tomato Egg Noodles (20 min)',
    needs: ['tomato', 'egg', 'noodle'],
    wants: ['garlic', 'soy'],
    fits: { time: t(20), mood: ['comfort', 'quick'] },
    blurb: 'The classic homestyle bowl: jammy tomatoes, soft scrambled egg, springy noodles.',
  },
  {
    id: 'garlic-mushroom-tofu',
    title: 'Garlic Mushroom Tofu (25 min)',
    needs: ['mushroom', 'tofu', 'garlic'],
    wants: ['soy', 'rice'],
    fits: { time: t(25), mood: ['light'] },
    blurb: 'Golden seared tofu and mushrooms glazed in garlicky soy, served over rice.',
  },
  {
    id: 'chicken-fried-rice',
    title: 'Chicken Fried Rice (30 min)',
    needs: ['chicken', 'rice', 'egg'],
    wants: ['soy', 'garlic', 'carrot'],
    fits: { time: t(30), mood: ['comfort'] },
    blurb: 'Leftover-rice rescue with diced chicken, egg ribbons and whatever veg is around.',
  },
  {
    id: 'cheesy-carrot-soup',
    title: 'Cheesy Carrot Soup (40 min)',
    needs: ['carrot', 'cheese'],
    wants: ['garlic'],
    fits: { time: t(40), mood: ['comfort'] },
    blurb: 'Sweet simmered carrots blitzed smooth with melted cheese — pure bowl-hug.',
  },
  {
    id: 'soy-garlic-chicken-rice',
    title: 'Soy Garlic Chicken & Rice (35 min)',
    needs: ['chicken', 'soy', 'garlic', 'rice'],
    wants: ['spinach'],
    fits: { time: t(35), mood: ['comfort'] },
    blurb: 'Sticky soy-garlic chicken thighs steaming over fluffy rice, spinach on the side.',
  },
  {
    id: 'spinach-cheese-omelette',
    title: 'Spinach Cheese Omelette (15 min)',
    needs: ['egg', 'cheese', 'spinach'],
    wants: ['garlic'],
    fits: { time: t(15), mood: ['light', 'quick'] },
    blurb: 'Three-egg omelette, molten in the middle, packed with spinach.',
  },
  {
    id: 'mushroom-noodle-soup',
    title: 'Mushroom Noodle Soup (30 min)',
    needs: ['mushroom', 'noodle', 'garlic'],
    wants: ['carrot', 'soy'],
    fits: { time: t(30), mood: ['comfort'] },
    blurb: 'Deep savoury broth from garlic and mushrooms with noodles slurped straight from the bowl.',
  },
  {
    id: 'tomato-tofu-stew',
    title: 'Tomato Tofu Stew (35 min)',
    needs: ['tomato', 'tofu'],
    wants: ['garlic', 'rice', 'mushroom'],
    fits: { time: t(35), mood: ['comfort', 'spicy'] },
    blurb: 'Tofu poached in a rich, tangy tomato gravy — add chilli flakes if you like heat.',
  },
  {
    id: 'egg-fried-noodles',
    title: 'Egg Fried Noodles (20 min)',
    needs: ['egg', 'noodle', 'soy'],
    wants: ['carrot', 'garlic'],
    fits: { time: t(20), mood: ['light', 'quick'] },
    blurb: 'Fast wok noodles with a fried egg on top and a hit of dark soy.',
  },
  {
    id: 'chicken-mushroom-rice-bowl',
    title: 'Chicken & Mushroom Rice Bowl (40 min)',
    needs: ['chicken', 'mushroom', 'rice'],
    wants: ['soy', 'garlic', 'spinach'],
    fits: { time: t(40), mood: ['comfort'] },
    blurb: 'One-bowl dinner: soy-glazed chicken and buttery mushrooms on rice.',
  },
  {
    id: 'carrot-garlic-tofu-stirfry',
    title: 'Carrot, Garlic & Tofu Stir-fry (25 min)',
    needs: ['carrot', 'tofu', 'garlic'],
    wants: ['soy', 'rice'],
    fits: { time: t(25), mood: ['light', 'quick'] },
    blurb: 'Crunchy carrots and crisp tofu tossed with plenty of garlic.',
  },
  {
    id: 'spicy-soy-noodles',
    title: 'Spicy Soy Noodles (20 min)',
    needs: ['noodle', 'soy', 'chilli'],
    wants: ['garlic', 'egg'],
    fits: { time: t(20), mood: ['spicy', 'quick'] },
    blurb: 'Chilli-oil slicked noodles with a soy-vinegar sauce — fiery and fast.',
  },
  {
    id: 'creamy-spinach-rice',
    title: 'Creamy Spinach Rice (30 min)',
    needs: ['spinach', 'rice', 'cream'],
    wants: ['cheese', 'garlic'],
    fits: { time: t(30), mood: ['comfort'] },
    blurb: 'Risotto-adjacent: creamy rice stirred through with vivid green spinach.',
  },
];

export const domain = {
  appId: 'fridge-chef',
  title: 'FridgeChef',
  tagline: 'Dinner from what\u2019s already in the fridge.',

  // Warm kitchen palette (tomato / cream)
  accent: '#c2503c',
  bg: '#faf3e7',
  card: '#fffdf7',

  labels: {
    inventory: 'In my fridge',
    addPlaceholder: 'Add ingredient\u2026',
    constraintsHeading: 'Tonight\u2019s constraints',
    priorityOn: 'Use soon',
    priorityOff: 'Mark use soon',
    priorityWord: 'use soon',
    planHeading: 'Tonight\u2019s pick',
    missingHeading: 'Shopping list',
    shuffleButton: 'Not tonight \u2014 show another',
    resetButton: 'Reset fridge',
    noPlanMessage: 'Nothing matches \u2014 try giving yourself more time or another mood.',
    runnersUpHeading: 'Also good tonight',
  },

  constraints: [
    { key: 'time', label: 'Minutes I have', type: 'range', min: 10, max: 60, default: 60 },
    { key: 'servings', label: 'Servings (just a note)', type: 'single', options: ['1', '2', '4'], default: '2' },
    { key: 'mood', label: 'Mood', type: 'multi', options: ['comfort', 'light', 'spicy', 'quick'], default: ['comfort', 'light', 'spicy', 'quick'] },
  ],

  catalog,
  seedItems,
};
