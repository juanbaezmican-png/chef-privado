import { FOOD_BY_ID } from './data/foods.js';
import { RECIPE_BY_ID } from './data/recipes.js';
import { state } from './store.js';
import { costOf } from './data/prices.js';

export const NKEYS = ['kcal', 'p', 'c', 'f', 'fib', 'fe', 'vc', 'b12', 'fol', 'ca'];
const zero = () => Object.fromEntries(NKEYS.map((k) => [k, 0]));

export function getRecipe(id) {
  return RECIPE_BY_ID[id] || state.customRecipes.find((r) => r.id === id) || null;
}

// Objetivos diarios. Energía: Mifflin-St Jeor × factor de actividad
// (enfermera, muchas horas de pie + gimnasio 3 días/semana ≈ 1,55-1,6).
export function targets(profile = state.profile) {
  const w = Number(profile.weight) || 58; // si no se conoce el peso, 58 kg (IMC ≈ 21,5 para 1,64 m)
  const h = Number(profile.height) || 164;
  const age = Number(profile.age) || 22;
  const bmr = 10 * w + 6.25 * h - 5 * age - 161;
  const gym = Number(profile.gymDays ?? 3);
  const factor = 1.45 + Math.min(gym, 6) * 0.035; // 3 días ≈ 1,55
  const kcal = Math.round((bmr * factor) / 10) * 10;
  return {
    kcal,
    p: Math.round(w * 1.6), // 1,6 g/kg: gimnasio + mantener masa muscular
    f: Math.round((kcal * 0.3) / 9),
    c: Math.round((kcal - w * 1.6 * 4 - kcal * 0.3) / 4),
    fib: 25,
    fe: 18, // EFSA: 16 mg/día (mujer en edad fértil). Con riesgo de anemia apuntamos algo más alto.
    vc: 95, // EFSA mujeres
    b12: 4, // EFSA (ingesta adecuada)
    fol: 330, // EFSA
    ca: 1000, // EFSA 18-24 años
    estimatedWeight: !profile.weight,
  };
}

export function foodNutrients(foodId, grams) {
  const f = FOOD_BY_ID[foodId];
  const out = zero();
  if (!f || !grams) return out;
  for (const k of NKEYS) out[k] = ((f[k] || 0) * grams) / 100;
  return out;
}

export function add(a, b, mult = 1) {
  for (const k of NKEYS) a[k] += (b[k] || 0) * mult;
  return a;
}

// Nutrientes de una ración de receta. Las recetas personalizadas pueden traer
// la nutrición estimada ya calculada (n) si sus ingredientes no están en la base.
export function recipeNutrients(recipeOrId) {
  const r = typeof recipeOrId === 'string' ? getRecipe(recipeOrId) : recipeOrId;
  const out = zero();
  if (!r) return out;
  if (r.nutri) return { ...out, ...r.nutri };
  for (const [fid, g] of r.ing) add(out, foodNutrients(fid, g));
  return out;
}

export function mealNutrients(meal) {
  const out = zero();
  if (!meal || !meal.r) return out;
  add(out, recipeNutrients(meal.r), meal.x || 1);
  if (meal.fruit) add(out, foodNutrients(meal.fruit[0], meal.fruit[1]));
  return out;
}

export function dayNutrients(day) {
  const out = zero();
  if (!day) return out;
  for (const m of Object.values(day.meals || {})) add(out, mealNutrients(m));
  return out;
}

export function fmt(k, v) {
  if (k === 'kcal') return Math.round(v).toString();
  if (k === 'fe' || k === 'b12') return v.toFixed(1).replace('.', ',');
  return Math.round(v).toString();
}

// Coste estimado (€) de una ración de receta, de una comida del plan y de un día
export function recipeCost(r) {
  if (!r) return 0;
  return r.ing.reduce((s, [fid, g]) => s + costOf(fid, g), 0);
}

export function mealCost(m) {
  if (!m?.r) return 0;
  return recipeCost(getRecipe(m.r)) * (m.x || 1) + (m.fruit ? costOf(m.fruit[0], m.fruit[1]) : 0);
}

export function dayCost(day) {
  if (!day) return 0;
  return Object.values(day.meals || {}).reduce((s, m) => s + mealCost(m), 0);
}
