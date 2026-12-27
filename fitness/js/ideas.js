// Built-in meal ideas: quick picks, a build-a-plate dinner, spice blends, cook-ahead meals and weekend choices.
// Recipes in the sheet with the same id win over these. Calories are for one serving and approximate.
import { FOODS } from "./foods.js";

export const RECIPES = {
  "turkey-chili": {
    name: "Turkey and two-bean chili", kind: "Sunday prep", mins: 20, slow: "6 to 8 hours on low", makes: "4 dinners", serves: 4, cal: 515,
    ingredients: ["1 lb ground turkey, 93% lean, thawed", "1 tbsp olive oil", "1 onion and 1 bell pepper, diced", "3 garlic cloves, minced", "2 tbsp chili powder, 2 tsp cumin, 1 tsp smoked paprika, 1 tsp salt", "1 can crushed tomatoes (28 oz)", "1 can black beans and 1 can kidney beans (15 oz each), drained", "1/2 cup shredded cheddar, for the top"],
    steps: ["Brown the turkey in the oil for 6 minutes, until no pink is left. Don't skip this: it stops the chili turning grainy.", "Put everything except the cheddar in the slow cooker and stir.", "Cook on low for 6 to 8 hours, or on high for 3 to 4.", "Divide into 4 containers. Add the cheddar when you eat.", "Short on time? Skip the slow cooker and simmer it in a pot with 1/2 cup of water for 25 minutes."],
    store: "Fridge for up to 3 days, freezer for up to 3 months. Reheat for 3 minutes, stirring halfway, until it's 165°F.",
    buy: [["Ground turkey", 0, "1 lb for the chili"], ["Onions", 1], ["Bell peppers", 1], ["Garlic"], ["Crushed tomatoes", 1, "28 oz can for the chili"], ["Black beans", 1], ["Kidney beans", 1], ["Shredded cheddar"], ["Chili powder"], ["Cumin"], ["Smoked paprika"]]
  },
  "salsa-chicken": {
    name: "Salsa chicken with black beans and rice", kind: "Sunday prep", mins: 15, slow: "4 to 5 hours on low", makes: "4 dinners", serves: 4, cal: 560,
    ingredients: ["1.5 lb boneless, skinless chicken breast, thawed", "1 1/2 cups salsa", "1 can black beans (15 oz), drained", "1 cup frozen corn, thawed", "2 tsp chili powder, 1 tsp cumin, 1/2 tsp garlic powder, 1/2 tsp salt", "1 cup dry rice", "1/2 cup shredded cheddar", "Lime"],
    steps: ["Put the chicken in the slow cooker. Add the spices, salsa, beans and corn on top.", "Cook on low for 4 to 5 hours, until the chicken is 165°F. Breast dries out if it goes much longer.", "Start the rice in the rice cooker for the last half hour.", "Shred the chicken in the sauce with two forks. Divide it with the rice into 4 containers and top with the cheddar."],
    store: "Refrigerate within an hour. Fridge for up to 3 days, freezer for up to 3 months. Reheat for 2 to 3 minutes with a splash of water, until it's 165°F.",
    buy: [["Chicken", 0, "1.5 lb breast for the salsa chicken"], ["Salsa"], ["Black beans", 1], ["Frozen corn"], ["Jasmine rice"], ["Shredded cheddar"], ["Chili powder"], ["Cumin"], ["Limes", 1]]
  },
  "pulled-pork": {
    name: "Barbecue pulled pork sandwiches", kind: "Sunday prep", mins: 20, slow: "8 to 10 hours on low", makes: "6 dinners", serves: 6, cal: 515,
    ingredients: ["2 lb boneless pork shoulder, thawed, big pieces of fat trimmed", "1 batch of the smoky barbecue blend (see Spices)", "1 onion, sliced", "1/2 cup low-sodium chicken stock", "2 tbsp apple cider vinegar", "3/4 cup barbecue sauce", "6 hamburger buns", "Coleslaw mix with a little mayonnaise and vinegar"],
    steps: ["Cut the pork into 3 or 4 chunks and rub them with the blend.", "Put the onion, stock and vinegar in the slow cooker with the pork on top.", "Cook on low for 8 to 10 hours, until it pulls apart easily, at about 200°F.", "Take the pork out, skim the fat and pour off most of the liquid. Shred the pork, then stir in the sauce.", "Serve one sixth on a toasted bun with a scoop of slaw."],
    store: "Keep two or three portions in the fridge for up to 3 days and freeze the rest for up to 3 months, without the buns or slaw. Reheat covered until it's 165°F.",
    plate: "Skip the bun and have it with a baked sweet potato for about the same calories.",
    buy: [["Pork shoulder", 0, "2 lb, boneless"], ["Onions", 1], ["Chicken stock"], ["Apple cider vinegar"], ["Barbecue sauce"], ["Hamburger buns"], ["Coleslaw mix"], ["Smoked paprika"], ["Light brown sugar"]]
  },
  "honey-garlic-chicken": {
    name: "Honey garlic chicken with potatoes and carrots", kind: "Sunday prep", mins: 20, slow: "5 to 6 hours on low", makes: "4 dinners", serves: 4, cal: 500,
    ingredients: ["1.75 lb boneless, skinless chicken thighs, thawed", "1.5 lb baby potatoes, halved", "3/4 lb carrots, in 1-inch pieces", "1/4 cup honey", "1/3 cup low-sodium soy sauce", "4 garlic cloves, minced", "1 tbsp ketchup", "1 tbsp cornstarch mixed with 2 tbsp water"],
    steps: ["Put the potatoes and carrots on the bottom, where it's hottest, and the chicken on top.", "Mix the honey, soy sauce, garlic and ketchup and pour it over.", "Cook on low for 5 to 6 hours, until the potatoes are tender and the chicken is 165°F.", "Take out the chicken and vegetables. Simmer the sauce in a small pan with the cornstarch for 2 minutes, until glossy, and spoon it over."],
    store: "Fridge for up to 3 days. The chicken and sauce freeze for up to 3 months, but the potatoes turn mealy, so eat those first. Reheat until it's 165°F.",
    buy: [["Chicken thighs", 0, "1.75 lb, boneless skinless"], ["Baby potatoes", 0, "1.5 lb"], ["Carrots"], ["Honey"], ["Soy sauce"], ["Garlic"], ["Cornstarch"]]
  },
  "baked-ziti": {
    name: "Baked ziti with turkey and spinach", kind: "Sunday prep", mins: 55, makes: "4 dinners", serves: 4, cal: 630,
    ingredients: ["8 oz dry ziti", "1 lb ground turkey, 93% lean", "1 jar tomato sauce (24 oz)", "4 cups spinach", "1 cup part-skim ricotta", "1 cup shredded mozzarella", "1 tsp garlic powder, 1 tsp oregano, 1/2 tsp salt"],
    steps: ["Heat the oven to 375°F. Boil the ziti 2 minutes less than the box says.", "Brown the turkey with the seasoning until it's 165°F. Stir in the sauce and spinach until the spinach wilts.", "Mix with the ziti, spoon the ricotta through it and top with the mozzarella in an 8-inch baking dish.", "Bake for 20 to 25 minutes, until it bubbles. Rest 5 minutes and cut into 4."],
    store: "Fridge for up to 3 days, freezer for up to 3 months. Reheat covered for 3 minutes, until it's 165°F.",
    buy: [["Ziti"], ["Ground turkey", 0, "1 lb for the ziti"], ["Tomato sauce", 0, "24 oz jar"], ["Spinach"], ["Ricotta cheese"], ["Shredded mozzarella"], ["Garlic powder"], ["Oregano"]]
  },
  "burrito-bowls": {
    name: "Chicken burrito bowls", kind: "Sunday prep", mins: 40, makes: "4 dinners", serves: 4, cal: 600,
    ingredients: ["1.5 lb boneless, skinless chicken breast", "1 tbsp olive oil", "The chili lime blend, or 2 tbsp taco seasoning", "1 cup dry rice", "1 can black beans (15 oz), drained", "1 cup frozen corn", "1 cup salsa", "1/2 cup shredded cheddar"],
    steps: ["Start the rice in the rice cooker.", "Coat the chicken in the oil and spices. Air fry at 375°F for 14 to 18 minutes, turning once, until it's 165°F.", "Warm the beans and corn together for 3 minutes.", "Slice the chicken and divide everything into 4 containers. Add the salsa when you eat."],
    store: "Refrigerate within an hour. Fridge for up to 3 days, freezer for up to 3 months. Reheat for 2 to 3 minutes with a splash of water, until it's 165°F.",
    buy: [["Chicken", 0, "1.5 lb breast for the burrito bowls"], ["Jasmine rice"], ["Black beans", 1], ["Frozen corn"], ["Salsa"], ["Shredded cheddar"], ["Chili powder"], ["Cumin"], ["Limes", 1]]
  },
  "chicken-orzo-soup": {
    name: "Lemon chicken orzo soup", kind: "Sunday prep", mins: 45, makes: "4 dinners", serves: 4, cal: 390,
    ingredients: ["1 lb boneless, skinless chicken breast", "1 tbsp olive oil", "1 onion, 3 carrots and 3 celery stalks, diced", "8 cups low-sodium chicken stock", "1 cup dry orzo", "1 tsp dried thyme, 1 tsp salt, 1/2 tsp pepper", "Juice of 1 lemon", "3 cups spinach"],
    steps: ["Cook the vegetables in the oil in a large pot for 6 minutes.", "Add the stock, chicken, thyme, salt and pepper. Simmer for 15 to 18 minutes, until the chicken is 165°F.", "Take the chicken out and shred it. Boil the orzo in the soup for 8 minutes.", "Stir in the chicken, spinach and lemon juice."],
    store: "Fridge for up to 3 days. The orzo soaks up liquid, so add a splash of water when you reheat it to 165°F.",
    plate: "It's a light dinner. Add a roll or a second piece of fruit if you're hungry.",
    buy: [["Chicken", 0, "1 lb breast for the soup"], ["Onions", 1], ["Carrots"], ["Celery"], ["Chicken stock", 2, "32 oz cartons"], ["Orzo"], ["Lemons", 1], ["Spinach"], ["Thyme"]]
  },
  "pita-pizza": {
    name: "Pita pizzas", kind: "Weekend", mins: 15, makes: "1 dinner (2 small pizzas)", serves: 1, cal: 685,
    ingredients: ["2 pita breads", "1/3 cup tomato sauce", "3/4 cup shredded mozzarella", "10 slices turkey pepperoni", "Sliced peppers, onions or mushrooms", "Oregano and red pepper flakes"],
    steps: ["Heat the oven to 450°F, or the air fryer to 375°F.", "Spread the sauce on the pitas and add the cheese and toppings.", "Bake 8 to 10 minutes, or air fry one at a time for 5 to 6, until the edges are crisp."],
    buy: [["Pita bread"], ["Tomato sauce"], ["Shredded mozzarella"], ["Turkey pepperoni"], ["Bell peppers", 1]]
  },
  "smash-burger": {
    name: "Smash burger and air fryer fries", kind: "Weekend", mins: 25, makes: "1 dinner", serves: 1, cal: 740,
    ingredients: ["5 oz ground beef, 85 to 90% lean, in 2 balls", "1 burger bun", "1 slice American cheese", "Lettuce, tomato and pickles", "1 tbsp burger sauce or mayonnaise", "3 oz frozen fries"],
    steps: ["Air fry the fries at 400°F for 12 to 15 minutes, shaking once.", "Heat a dry pan until very hot. Add the beef, press each ball flat and salt it.", "Cook 2 minutes, flip, add the cheese and cook 1 to 2 minutes more, to 160°F.", "Toast the bun in the same pan and stack it up."],
    buy: [["Ground beef", 0, "5 oz a burger"], ["Hamburger buns"], ["American cheese"], ["Lettuce"], ["Tomatoes", 1], ["Pickles"], ["Frozen fries"]]
  },
  "shrimp-tacos": {
    name: "Chili lime shrimp tacos", kind: "Weekend", mins: 20, makes: "1 dinner (3 tacos)", serves: 1, cal: 520,
    ingredients: ["6 oz raw shrimp, peeled", "1/2 tbsp olive oil", "2 tsp chili lime blend", "3 corn tortillas", "1 cup coleslaw mix", "2 tbsp sour cream mixed with lime juice", "1/4 avocado"],
    steps: ["Toss the shrimp in the oil and spices.", "Cook in a hot pan for 2 minutes a side, until pink and firm (145°F).", "Warm the tortillas. Fill with the slaw, shrimp, avocado and lime cream."],
    buy: [["Shrimp", 0, "6 oz a dinner"], ["Corn tortillas"], ["Coleslaw mix"], ["Sour cream"], ["Avocados", 1], ["Limes", 1], ["Chili powder"]]
  },
  "chicken-fried-rice": {
    name: "Chicken fried rice", kind: "Weekend", mins: 20, makes: "2 meals", serves: 2, cal: 565,
    ingredients: ["2 cups cooked rice, chilled overnight", "8 oz cooked chicken, diced", "2 eggs", "1 1/2 cups frozen vegetable medley", "1 1/2 tbsp oil", "2 tbsp soy sauce", "1 garlic clove and a little ginger"],
    steps: ["Scramble the eggs in a little of the oil and set them aside.", "Heat the rest of the oil until hot. Add the garlic, ginger and vegetables for 3 minutes.", "Add the rice and chicken and leave it alone for a minute at a time, so it crisps. Heat it to 165°F.", "Stir in the soy sauce and eggs."],
    store: "Fridge for up to 3 days. Reheat to 165°F.",
    buy: [["Jasmine rice"], ["Chicken", 0, "8 oz cooked, or use leftovers"], ["Eggs"], ["Frozen vegetables"], ["Soy sauce"], ["Garlic"], ["Ginger"]]
  },
  "breakfast-burrito": {
    name: "Bacon, egg and potato burrito", kind: "Weekend", mins: 20, makes: "1 brunch", serves: 1, cal: 545,
    ingredients: ["1 carb balance wrap, burrito size", "2 eggs", "2 slices bacon", "1/2 cup diced potato", "1/4 cup shredded cheddar", "Salsa"],
    steps: ["Air fry the potato at 400°F for 12 minutes. Add the bacon for the last 8.", "Scramble the eggs until set (160°F).", "Fill the wrap, roll it and toast it seam side down for a minute."],
    buy: [["Carb balance wraps"], ["Eggs"], ["Bacon"], ["Potatoes", 1], ["Shredded cheddar"], ["Salsa"]]
  }
};

const item = ([id, q = 1]) => { const f = FOODS[id]; return { id, name: f.name, s: f.s, c: f.c, q }; };

// Whole meals added with one tap
export const QUICK = {
  lunch: [
    [["deli-turkey"], ["cheese-slice"], ["toast"], ["apple"], ["zero-soda"]],
    [["deli-ham"], ["cheese-slice"], ["toast"], ["clementine"], ["zero-soda"]],
    [["deli-turkey"], ["cheese-slice"], ["carb-wrap"], ["grapes"], ["zero-soda"]],
    [["tuna"], ["mayo"], ["carb-wrap"], ["apple"], ["zero-soda"]]
  ].map((l) => l.map(item))
};

// Eating out. The foods themselves are in foods.js, so search finds them too.
export const OUT = Object.values(FOODS).filter((f) => f.id.startsWith("o-"));

// ---- build a plate: one potato, one protein, one vegetable, one blend ----
// air: [minutes the potato gets first, minutes for the protein], oven the same
export const PARTS = {
  protein: { "chicken-breast": { l: "Chicken breast", t: "165°F", air: [5, "14 to 18"], oven: [10, "18 to 22"] }, "pork-loin": { l: "Pork loin", t: "145°F, then rest it 3 minutes", air: [8, "10 to 14"], oven: [14, "15 to 18"], cut: "Cut the pork into a chop about 1 inch thick. " }, "salmon": { l: "Salmon", t: "145°F", air: [12, "8 to 10"], oven: [18, "12 to 14"] } },
  potato: { "sweet-potato": { l: "Sweet potato" }, "potato": { l: "White potato" } },
  veg: { "broccoli-crown": { l: "Broccoli", how: "Cut the broccoli into florets and steam them for 5 to 6 minutes, until bright and just tender." }, "corn": { l: "Corn", how: "Steam a cup of frozen corn for 4 to 5 minutes." }, "mixed-veg": { l: "Veggie medley", how: "Steam a cup of the frozen medley for 5 to 6 minutes." } },
  way: { air: { l: "Air fryer" }, oven: { l: "Oven" } }
};
export const BLENDS = {
  "chili-lime": { name: "Chili lime", with: "Chicken, pork, salmon", mix: ["1 tbsp chili powder", "1 tsp cumin", "1 tsp garlic powder", "1 tsp smoked paprika", "1 tsp salt"], end: "Squeeze lime over it at the end." },
  "barbecue": { name: "Smoky barbecue", with: "Pork, chicken", mix: ["1 tbsp brown sugar", "2 tsp smoked paprika", "1 tsp garlic powder", "1 tsp onion powder", "1 tsp chili powder", "1 tsp salt", "1/2 tsp pepper"], end: "The sugar browns fast, so check it a few minutes early." },
  "rosemary": { name: "Rosemary garlic", with: "Pork, chicken", mix: ["2 tsp dried rosemary, crushed", "2 tsp garlic powder", "1 tsp dried thyme", "1 tsp salt", "1/2 tsp pepper"], end: "A little Dijon mustard on the side suits pork." },
  "greek": { name: "Greek", with: "Chicken, salmon", mix: ["1 tbsp dried oregano", "1 tsp garlic powder", "1 tsp onion powder", "1 tsp dried dill", "1 tsp salt", "1/2 tsp pepper"], end: "Finish with lemon juice." },
  "cajun": { name: "Cajun", with: "Chicken, salmon, pork", mix: ["1 tbsp paprika", "1 tsp garlic powder", "1 tsp onion powder", "1 tsp dried oregano", "1 tsp dried thyme", "1/2 tsp cayenne", "1 tsp salt"], end: "Use less cayenne for mild." },
  "curry": { name: "Mild curry", with: "Chicken, pork", mix: ["1 tbsp curry powder", "1 tsp cumin", "1 tsp garlic powder", "1/2 tsp ground ginger", "1 tsp salt"], end: "A spoon of plain yogurt makes a quick sauce." },
  "five-spice": { name: "Ginger five-spice", with: "Pork, chicken, salmon", mix: ["2 tsp five-spice powder", "2 tsp garlic powder", "1 tsp ground ginger", "1 tsp brown sugar", "1/2 tsp salt"], end: "Finish with a splash of soy sauce." },
  "lemon-pepper": { name: "Lemon pepper", with: "Salmon, chicken", mix: ["Zest of 2 lemons", "2 tsp pepper", "1 tsp garlic powder", "1 tsp onion powder", "1 tsp salt"], end: "Fresh zest keeps a week in the fridge once it's mixed." }
};
export const BLEND_NOTE = "Makes enough for 4 pieces. Use about 2 teaspoons on each, with a little oil.";

// A plate is remembered as "protein.potato.veg.blend.way", so its cooking steps can be shown again on the day.
export const plateKey = (p) => [p.protein, p.potato, p.veg, p.blend, p.way].join(".");
export function plateFrom(key) {
  const [protein, potato, veg, blend, way] = String(key).split(".");
  return PARTS.protein[protein] && PARTS.potato[potato] && PARTS.veg[veg] && BLENDS[blend] && PARTS.way[way] ? { protein, potato, veg, blend, way } : null;
}
export const plateItems = (p) => [{ ...item([p.protein]), k: plateKey(p) }, item([p.potato]), item([p.veg]), item(["olive-oil", .5])];
export function plateSteps(p) {
  const pr = PARTS.protein[p.protein], [first, then] = pr[p.way], b = BLENDS[p.blend], meat = pr.l.toLowerCase(), air = p.way === "air";
  return [
    `${air ? "Heat the air fryer to 400°F." : "Heat the oven to 425°F."} Cut the potato into 1-inch cubes and toss with half the oil and a pinch of salt.`,
    `${air ? "Air fry" : "Roast"} the potato on its own for ${first} minutes. ${pr.cut || ""}Rub the ${meat} with the rest of the oil and 2 teaspoons of ${b.name.toLowerCase()} blend.`,
    `${air ? "Shake the potato, add the " + meat + " and turn the heat down to 375°F." : "Push the potato aside and add the " + meat + "."} Cook ${then} more minutes${p.protein === "salmon" || !air ? "" : ", turning it halfway"}, until the middle reads ${pr.t}. If the potato isn't tender yet, give it a few more minutes while the ${meat} rests.`,
    PARTS.veg[p.veg].how, b.end];
}
