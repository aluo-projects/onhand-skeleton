# FridgeChef — Design

Files: `apps/fridge-chef/index.html`, `app.js` (imports engine +
domain, calls renderApp), `domain.js` (config + 14+ recipe catalog +
seed fridge). No other code — all behaviour is the shared engine's.

Domain config specifics:

- `appId: "fridge-chef"`, labels: inventory "In my fridge",
  plan "Tonight's pick", missing "Shopping list",
  priorityWord "use soon", shuffle "Not tonight — show another".
- Constraints: `time` range 10–60 (fits = recipe minutes <= value,
  encoded as fits.time = [0, value] handled by range matching in the
  recipe data as maxTime), `servings` single (1,2,4 — informational,
  recipes fit all, used only as a display note), `mood` multi
  (comfort/light/spicy) matched against recipe mood tags in fits.
- Recipe tags are ingredient ids: egg, spinach, tomato, rice, chicken,
  tofu, mushroom, garlic, soy, noodle, cheese, carrot, plus pantry
  staples assumed always present and excluded from needs: salt, oil,
  water.
- Example recipes: Spinach & egg stir-fry over rice; Tomato egg noodles;
  Garlic mushroom tofu; Chicken fried rice; Cheesy carrot soup;
  Soy garlic chicken with rice; Spinach cheese omelette; Mushroom
  noodle soup; Tomato tofu stew; Egg fried noodles; Chicken & mushroom
  rice bowl; Carrot garlic stir-fry with tofu; Spicy soy noodles;
  Creamy spinach rice.
