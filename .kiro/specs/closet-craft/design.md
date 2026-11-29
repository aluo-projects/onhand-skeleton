# ClosetCraft — Design

Files: `apps/closet-craft/index.html`, `app.js`, `domain.js` — same
shape as FridgeChef, zero app-specific logic; the contrast between the
two apps is the skeleton's proof of versatility.

Domain config specifics:

- `appId: "closet-craft"`, labels: inventory "In my wardrobe",
  plan "Today's outfit", missing "Gaps in your wardrobe",
  priorityWord "favourite", shuffle "Not feeling it — another look".
- Constraints: `temp` range -5–35 matched via fits.temp = [min,max]
  bands per outfit; `occasion` single casual/work/date/sport;
  `rain` single dry/rain.
- Garment tags: tee, jeans, denim-jacket, hoodie, sneakers, boots,
  dress, blazer, trousers, knit, scarf, trench.
- Example outfits: Casual denim day (tee+jeans+denim jacket+sneakers);
  Cosy knit & boots (knit+jeans+boots+scarf, cold band); Office sharp
  (blazer+trousers+boots); Rainy trench look (trench+knit+trousers+
  boots, rain fit); Summer dress (dress+sneakers, warm band); Hoodie
  sport casual (hoodie+jeans+sneakers, sport); Date night dress+denim
  jacket; Smart casual (blazer+tee+jeans); Cold snap layers
  (trench+hoodie+knit+boots+scarf, coldest band); Work-from-home soft
  (hoodie+trousers); Warm evening (dress+scarf); Classic trench work
  (trench+blazer+trousers).
