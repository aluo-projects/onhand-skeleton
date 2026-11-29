# FridgeChef — Requirements

An OnHand app: tonight's recipe from the ingredients already in the
fridge. Domain mapping: inventory = ingredients (priority = "use soon,
expiring"), catalog = recipes, missing list = "Shopping list".

## Requirements

1. THE APP SHALL seed a believable fridge: eggs, spinach (priority),
   tomatoes, rice, chicken breast, tofu, mushrooms (priority), garlic,
   soy sauce, noodles, cheese, carrots.
2. THE APP SHALL offer constraints: max cooking time (range 10–60 min),
   servings (single: 1/2/4), mood (multi: comfort, light, spicy, quick —
   "quick" also implied by time).
3. THE CATALOG SHALL contain at least 14 real recipes, each with needs
   (key ingredients as tags), wants (nice-to-have tags), fits for time
   and mood, a one-line blurb, and rough minutes in the title data.
4. WHEN a recipe is missing key ingredients, THE APP SHALL still rank it
   if coverage is decent, and SHALL list the missing ones under
   "Shopping list" for the top pick.
5. THE APP SHALL explain picks in food words via engine reasons plus
   config labels: priority items are called out as "use soon".
6. THE APP'S theme SHALL be a warm kitchen palette (tomato/cream),
   app title "FridgeChef", tagline "Dinner from what's already in the
   fridge."
