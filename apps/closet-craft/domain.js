/**
 * ClosetCraft — domain config + data.
 * All behaviour lives in the shared engine; this file only describes
 * the fashion domain: seed wardrobe, constraint fields, and outfit catalog.
 */

const seedItems = [
  { id: 'white-tee',      name: 'White tee',       tags: ['tee'],           qty: 1, priority: false },
  { id: 'black-jeans',    name: 'Black jeans',      tags: ['jeans'],         qty: 1, priority: false },
  { id: 'denim-jacket',   name: 'Denim jacket',     tags: ['denim-jacket'],  qty: 1, priority: false },
  { id: 'grey-hoodie',    name: 'Grey hoodie',      tags: ['hoodie'],        qty: 1, priority: false },
  { id: 'white-sneakers', name: 'White sneakers',   tags: ['sneakers'],      qty: 1, priority: false },
  { id: 'boots',          name: 'Boots',            tags: ['boots'],         qty: 1, priority: false },
  { id: 'floral-dress',   name: 'Floral dress',     tags: ['dress'],         qty: 1, priority: false },
  { id: 'blazer',         name: 'Blazer',           tags: ['blazer'],        qty: 1, priority: false },
  { id: 'black-trousers', name: 'Black trousers',   tags: ['trousers'],      qty: 1, priority: false },
  { id: 'knit-sweater',   name: 'Knit sweater',     tags: ['knit'],          qty: 1, priority: true  },
  { id: 'scarf',          name: 'Scarf',            tags: ['scarf'],         qty: 1, priority: false },
  { id: 'trench-coat',    name: 'Trench coat',      tags: ['trench'],        qty: 1, priority: false },
];

// Temperature band helpers — each outfit fits a range of degrees Celsius.
// cold band:  -5 to  8  (heavy layers essential)
// cool band:   5 to 18  (light layers comfortable)
// mild band:  10 to 24  (no coat needed)
// warm band:  18 to 35  (light fabrics only)
// all season: -5 to 35  (works any temp)
const COLD = [-5, 8];
const COOL = [5, 18];
const MILD = [10, 24];
const WARM = [18, 35];
const ALL  = [-5, 35];

const catalog = [
  // ── Cold-weather outfits ──────────────────────────────────────────────
  {
    id: 'cold-snap-layers',
    title: 'Cold Snap Layers',
    needs: ['trench', 'knit', 'boots'],
    wants: ['scarf', 'hoodie'],
    fits: { temp: COLD, occasion: ['casual', 'work'], rain: ['dry', 'rain'] },
    blurb: 'Full cold-weather armour: trench over a chunky knit, boots to the ankle, scarf if you have it.',
  },
  {
    id: 'cosy-knit-boots',
    title: 'Cosy Knit & Boots',
    needs: ['knit', 'jeans', 'boots'],
    wants: ['scarf'],
    fits: { temp: COOL, occasion: ['casual', 'date'], rain: ['dry', 'rain'] },
    blurb: 'Your favourite knit tucked into dark jeans, ankle boots, done.',
  },
  {
    id: 'rainy-trench-look',
    title: 'Rainy Trench Look',
    needs: ['trench', 'trousers', 'boots'],
    wants: ['knit', 'scarf'],
    fits: { temp: COOL, occasion: ['casual', 'work'], rain: ['rain'] },
    blurb: 'Trench cinched at the waist, tailored trousers, boots — rain-proof and sharp.',
  },
  {
    id: 'classic-trench-work',
    title: 'Classic Trench Work',
    needs: ['trench', 'blazer', 'trousers'],
    wants: ['boots'],
    fits: { temp: COOL, occasion: ['work'], rain: ['dry', 'rain'] },
    blurb: 'Trench coat over a blazer and tailored trousers — business-ready whatever the sky says.',
  },

  // ── Mild / transitional outfits ───────────────────────────────────────
  {
    id: 'casual-denim-day',
    title: 'Casual Denim Day',
    needs: ['tee', 'jeans', 'denim-jacket'],
    wants: ['sneakers'],
    fits: { temp: MILD, occasion: ['casual'], rain: ['dry'] },
    blurb: 'Classic triple denim: white tee, jeans, jacket — effortless wherever you end up.',
  },
  {
    id: 'office-sharp',
    title: 'Office Sharp',
    needs: ['blazer', 'trousers', 'boots'],
    wants: ['tee'],
    fits: { temp: MILD, occasion: ['work'], rain: ['dry', 'rain'] },
    blurb: 'Blazer, tailored trousers, polished boots — always appropriate.',
  },
  {
    id: 'smart-casual',
    title: 'Smart Casual',
    needs: ['blazer', 'tee', 'jeans'],
    wants: ['sneakers', 'boots'],
    fits: { temp: MILD, occasion: ['casual', 'date', 'work'], rain: ['dry'] },
    blurb: 'Blazer over a clean tee and jeans — dressed up or down depending on the shoes.',
  },
  {
    id: 'date-night-dress-denim',
    title: 'Date Night: Dress & Denim',
    needs: ['dress', 'denim-jacket'],
    wants: ['boots', 'sneakers'],
    fits: { temp: MILD, occasion: ['date', 'casual'], rain: ['dry'] },
    blurb: 'Floral dress softened by a denim jacket — cute without trying too hard.',
  },
  {
    id: 'work-from-home-soft',
    title: 'Work-From-Home Soft',
    needs: ['hoodie', 'trousers'],
    wants: ['tee'],
    fits: { temp: ALL, occasion: ['casual', 'work'], rain: ['dry', 'rain'] },
    blurb: 'Soft hoodie and clean trousers: presentable for video calls, comfy for the rest.',
  },

  // ── Warm-weather outfits ──────────────────────────────────────────────
  {
    id: 'summer-dress',
    title: 'Summer Dress Day',
    needs: ['dress', 'sneakers'],
    wants: [],
    fits: { temp: WARM, occasion: ['casual', 'date'], rain: ['dry'] },
    blurb: 'Let the floral dress do the talking — just add white sneakers and go.',
  },
  {
    id: 'warm-evening',
    title: 'Warm Evening Out',
    needs: ['dress', 'scarf'],
    wants: ['boots'],
    fits: { temp: WARM, occasion: ['date', 'casual'], rain: ['dry'] },
    blurb: 'Dress plus a light scarf tied loosely for warm evenings with a breeze.',
  },
  {
    id: 'hoodie-sport-casual',
    title: 'Hoodie Sport Casual',
    needs: ['hoodie', 'jeans', 'sneakers'],
    wants: [],
    fits: { temp: MILD, occasion: ['sport', 'casual'], rain: ['dry'] },
    blurb: 'Hoodie, jeans, sneakers — the sport-casual trinity for active days out.',
  },
  {
    id: 'warm-tee-jeans',
    title: 'Warm-Day Tee & Jeans',
    needs: ['tee', 'jeans', 'sneakers'],
    wants: [],
    fits: { temp: WARM, occasion: ['casual', 'sport'], rain: ['dry'] },
    blurb: 'As simple as it gets: crisp white tee, jeans, clean sneakers. Warm-weather staple.',
  },
];

export const domain = {
  appId: 'closet-craft',
  title: 'ClosetCraft',
  tagline: 'Today\u2019s outfit, from your own closet.',

  // Calm boutique palette (sage / charcoal)
  accent: '#5a7a60',
  bg: '#f4f6f1',
  card: '#fafcf8',

  labels: {
    inventory: 'In my wardrobe',
    addPlaceholder: 'Add a garment\u2026',
    constraintsHeading: 'Today\u2019s conditions',
    priorityOn: 'Your favourite',
    priorityOff: 'Mark as favourite',
    priorityWord: 'favourite',
    planHeading: 'Today\u2019s outfit',
    missingHeading: 'Gaps in your wardrobe',
    shuffleButton: 'Not feeling it \u2014 another look',
    resetButton: 'Reset wardrobe',
    noPlanMessage: 'Nothing matches \u2014 try a different occasion or temperature range.',
    runnersUpHeading: 'Also works today',
  },

  constraints: [
    { key: 'temp',     label: 'Temperature (\u00b0C)', type: 'range',  min: -5, max: 35, default: 15 },
    { key: 'occasion', label: 'Occasion',               type: 'single', options: ['casual', 'work', 'date', 'sport'], default: 'casual' },
    { key: 'rain',     label: 'Weather',                type: 'single', options: ['dry', 'rain'],                     default: 'dry' },
  ],

  catalog,
  seedItems,
};
