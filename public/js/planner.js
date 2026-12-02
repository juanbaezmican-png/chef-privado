import { RECIPES } from './data/recipes.js';
import { FOOD_BY_ID, AISLES } from './data/foods.js';
import { state, save, uid, dkey, addDays, today, mondayOf, parseKey, prettyDate, dowName } from './store.js';
import { getRecipe, recipeNutrients, targets, dayNutrients, mealNutrients, recipeCost } from './nutrition.js';
import { weeklyBudget } from './data/prices.js';

export const MEALS = ['desayuno', 'comida', 'merienda', 'cena'];
export const MEAL_LABEL = { desayuno: 'Desayuno', comida: 'Comida', merienda: 'Merienda', cena: 'Cena' };

export const SHIFTS = {
  libre: { label: 'Libre', hours: 'día libre', color: 'mint' },
  tarde: { label: 'Tarde', hours: '15:00–22:00', color: 'sky' },
  doble: { label: 'Doble', hours: '8:00–22:00', color: 'ember' },
  manana: { label: 'Mañana', hours: '8:00–15:00', color: 'sun' },
};

// Qué necesita cada comida según el turno.
// where: casa | hospital · max: minutos máximos de cocina · kind: fresh | batch | snack
export function slotSpec(shift, meal, profile = state.profile) {
  const S = {
    libre: {
      desayuno: { where: 'casa', max: 20, kind: 'fresh', at: '9:30' },
      comida: { where: 'casa', max: 60, kind: 'fresh', at: '14:30' },
      merienda: { where: 'casa', max: 15, kind: 'fresh', at: '18:00' },
      cena: { where: 'casa', max: 30, kind: 'fresh', at: '21:00' },
    },
    tarde: {
      desayuno: { where: 'casa', max: 20, kind: 'fresh', at: '9:30' },
      comida: { where: 'casa', max: 60, kind: 'fresh', at: '13:45', note: 'antes de entrar' },
      merienda: { where: 'hospital', max: 5, kind: 'snack', at: '18:00' },
      cena: profile.eveningDinner === 'casa'
        ? { where: 'casa', max: 12, kind: 'fresh', at: '22:30', note: 'rápida al llegar' }
        : { where: 'hospital', max: 15, kind: 'batch', at: '20:30' },
    },
    doble: {
      desayuno: { where: 'casa', max: 10, kind: 'fresh', at: '7:00' },
      comida: { where: 'hospital', max: 15, kind: 'batch', at: '14:00' },
      merienda: { where: 'hospital', max: 5, kind: 'snack', at: '17:30' },
      cena: { where: 'hospital', max: 15, kind: 'batch', at: '20:30' },
    },
    manana: {
      desayuno: { where: 'casa', max: 10, kind: 'fresh', at: '7:00' },
      comida: { where: 'casa', max: 15, kind: 'batch', at: '15:30', note: 'del lote o rápida' },
      merienda: { where: 'casa', max: 15, kind: 'fresh', at: '18:30' },
      cena: { where: 'casa', max: 30, kind: 'fresh', at: '21:00' },
    },
  };
  return S[shift || 'libre'][meal];
}

const FRUITS = [['kiwi', 150], ['naranja', 150], ['mandarina', 140], ['kiwi', 150], ['fresas', 150]];
let fruitIdx = 0;
function fruitFor(recipeId, meal) {
  if (meal !== 'comida' && meal !== 'cena') return null;
  const n = recipeNutrients(recipeId);
  if (n.vc >= 45) return null;
  fruitIdx = (fruitIdx + 1) % FRUITS.length;
  return FRUITS[fruitIdx];
}

function allRecipes() {
  return [...RECIPES, ...state.customRecipes];
}

function allowed(r) {
  if (r.cat === 'visceras' && !state.profile.offal) return false;
  if (state.profile.blocked && state.profile.blocked.includes(r.id)) return false;
  return true;
}

export function candidates(meal, spec, { forTupper = false } = {}) {
  return allRecipes().filter((r) => {
    if (!r.meals.includes(meal) || !allowed(r)) return false;
    if (spec.kind === 'snack') return r.cold && r.time <= 5;
    if (spec.where === 'hospital' || forTupper) return r.tupper && r.time <= Math.max(spec.max, 20);
    return r.time <= spec.max;
  });
}

function score(r, ctx, k, meal) {
  const n = recipeNutrients(r);
  let s = n.fe * 1.2 + Math.min(n.p, 40) / 15 + Math.random() * 3.5;
  const last = ctx.lastUsed[r.id];
  if (last && Math.abs(parseKey(k) - parseKey(last)) / 864e5 < 3) s -= 100;
  if (ctx.used[r.id]) s -= 3 * ctx.used[r.id];
  if (meal === 'comida' || meal === 'cena') {
    if (r.cat === 'carne_roja' && ctx.cats.carne_roja >= 3) s -= 6;
    if (r.cat === 'visceras' && ctx.cats.visceras >= 1) s -= 100;
    if (r.cat === 'pescado' && ctx.cats.pescado < 2) s += 2.5;
    if (r.cat === 'legumbre' && ctx.cats.legumbre < 3) s += 2;
    if (r.cat === ctx.dayCats[k]) s -= 2; // no repetir tipo en el mismo día
  }
  if (state.favorites.includes(r.id)) s += 1.5;
  s -= recipeCost(r) * budgetWeight(); // presupuesto: lo caro solo si compensa en hierro
  return s;
}

// Cuanto más ajustado el presupuesto, más pesa el precio al elegir recetas (≈ 1,6 con 150 €/mes)
function budgetWeight() {
  const wk = weeklyBudget(state.profile.budget);
  return Math.min(4, Math.max(0.4, 3 * (34.6 / wk) ** 1.5));
}

function pick(list, ctx, k, meal) {
  if (!list.length) return null;
  let best = null;
  let bestS = -Infinity;
  for (const r of list) {
    const s = score(r, ctx, k, meal);
    if (s > bestS) { bestS = s; best = r; }
  }
  return best;
}

function note(ctx, r, k, meal) {
  ctx.used[r.id] = (ctx.used[r.id] || 0) + 1;
  ctx.lastUsed[r.id] = k;
  if (meal === 'comida' || meal === 'cena') {
    ctx.cats[r.cat] = (ctx.cats[r.cat] || 0) + 1;
    ctx.dayCats[k] = r.cat;
  }
}

function newCtx() {
  return { used: {}, lastUsed: {}, cats: {}, dayCats: {} };
}

function batchDateFor(weekStart) {
  const d = state.profile.batchDay === 6 ? addDays(weekStart, -2) : addDays(weekStart, -1);
  return d < today() ? today() : d;
}

// Genera el menú de la semana que empieza en weekStart (lunes).
export function generateWeek(weekStart) {
  const days = [...Array(7)].map((_, i) => addDays(weekStart, i));
  const from = today();
  const ctx = newCtx();
  // contexto de los días anteriores ya planificados, para no repetir
  for (let i = -3; i < 0; i++) {
    const d = state.plan[addDays(weekStart, i)];
    if (d) for (const m of MEALS) if (d.meals[m]?.r) note(ctx, getRecipe(d.meals[m].r) || { id: d.meals[m].r, cat: 'otros' }, addDays(weekStart, i), m);
  }

  // Quitar lotes no cocinados de esta semana: se rehacen
  state.batches = state.batches.filter((b) => b.done || b.week !== weekStart);

  const batchDate = batchDateFor(weekStart);
  const batchSlots = [];
  for (const k of days) {
    if (k < from) continue;
    const shift = state.shifts[k] || 'libre';
    for (const meal of ['comida', 'cena']) {
      if (slotSpec(shift, meal).kind === 'batch' && k > batchDate) batchSlots.push({ k, meal });
    }
  }

  const plan = {};
  for (const k of days) {
    if (k < from && state.plan[k]) { plan[k] = state.plan[k]; continue; }
    plan[k] = { shift: state.shifts[k] || 'libre', meals: {} };
  }

  // Lote del finde
  let batch = null;
  if (batchSlots.length >= 2) {
    const nRec = batchSlots.length <= 3 ? 1 : batchSlots.length <= 6 ? 2 : 3;
    const prev = state.batches.filter((b) => b.week === addDays(weekStart, -7)).flatMap((b) => b.items.map((i) => i.r));
    let pool = allRecipes().filter((r) => r.batch && r.freeze && allowed(r) && r.meals.includes('comida') && r.meals.includes('cena'));
    if (pool.filter((r) => !prev.includes(r.id)).length >= nRec) pool = pool.filter((r) => !prev.includes(r.id));
    const chosen = [];
    const cats = new Set();
    const ranked = pool.map((r) => ({ r, s: recipeNutrients(r).fe + Math.random() * 4 + (r.cat === 'legumbre' ? 1.5 : 0) - recipeCost(r) * budgetWeight() })).sort((a, b) => b.s - a.s);
    for (const { r } of ranked) {
      if (chosen.length >= nRec) break;
      if (cats.has(r.cat)) continue;
      chosen.push(r); cats.add(r.cat);
    }
    const portions = Object.fromEntries(chosen.map((r) => [r.id, 0]));
    batchSlots.forEach((slot, i) => {
      const r = chosen[i % chosen.length];
      portions[r.id]++;
      const days = (parseKey(slot.k) - parseKey(batchDate)) / 864e5;
      plan[slot.k].meals[slot.meal] = { r: r.id, src: 'batch', store: days <= 3 ? 'nevera' : 'congelador', fruit: fruitFor(r.id, slot.meal) };
      note(ctx, r, slot.k, slot.meal);
    });
    batch = { id: uid(), week: weekStart, date: batchDate, items: chosen.map((r) => ({ r: r.id, portions: portions[r.id] })), done: false };
    state.batches.push(batch);
  }

  for (const k of days) {
    if (k < from) continue;
    const shift = plan[k].shift;
    for (const meal of MEALS) {
      if (plan[k].meals[meal]) continue;
      plan[k].meals[meal] = fillSlot(k, meal, shift, ctx);
    }
  }
  for (const k of days) if (k >= from) boostDay(plan[k]);
  Object.assign(state.plan, plan);
  save();
  return batch;
}

// Si un día se queda corto de energía, ración más grande (×1,25 o ×1,5) en comida y cena frescas.
export function boostDay(day) {
  if (!day) return;
  for (const m of MEALS) if (day.meals[m]) delete day.meals[m].x;
  const T = targets();
  const kcal = dayNutrients(day).kcal;
  if (kcal >= T.kcal * 0.92) return;
  const fresh = MEALS.filter((m) => day.meals[m] && day.meals[m].src !== 'batch' && day.meals[m].src !== 'tupper');
  if (!fresh.length) return;
  const sub = fresh.reduce((s, m) => s + mealNutrients({ r: day.meals[m].r }).kcal, 0);
  const x = Math.min(1.5, Math.max(1.25, Math.round((1 + (T.kcal * 0.97 - kcal) / Math.max(sub, 1)) * 4) / 4));
  for (const m of fresh) day.meals[m].x = x;
}

function fillSlot(k, meal, shift, ctx) {
  const spec = slotSpec(shift, meal);
  let list;
  let src = 'fresh';
  if (spec.kind === 'batch') {
    // Sin lote disponible: algo rápido que aguante en tupper
    list = candidates(meal, { ...spec, max: 15 }, { forTupper: true });
    src = 'prep';
  } else {
    list = candidates(meal, spec);
  }
  if (!list.length) list = allRecipes().filter((r) => r.meals.includes(meal) && allowed(r));
  const r = pick(list, ctx, k, meal);
  if (!r) return null;
  note(ctx, r, k, meal);
  return { r: r.id, src, fruit: fruitFor(r.id, meal) };
}

function ctxAround(k) {
  const ctx = newCtx();
  for (let i = -3; i <= 3; i++) {
    if (i === 0) continue;
    const kk = addDays(k, i);
    const d = state.plan[kk];
    if (d) for (const m of MEALS) {
      const r = d.meals[m] && getRecipe(d.meals[m].r);
      if (r) note(ctx, r, kk, m);
    }
  }
  return ctx;
}

// Rehace un día concreto (p. ej. al cambiar el turno o "mañana doblo").
// En las comidas de hospital usa primero los tuppers que ya tenga hechos.
export function replanDay(k) {
  const shift = state.shifts[k] || 'libre';
  const ctx = ctxAround(k);
  const day = { shift, meals: {} };
  const reserved = reservedTuppers(k);
  for (const meal of MEALS) {
    const spec = slotSpec(shift, meal);
    if (spec.kind === 'batch') {
      const t = state.tuppers.find((t) => t.portions - (reserved[t.r] || 0) > 0 && !(day.meals.comida && day.meals.comida.r === t.r));
      if (t) {
        reserved[t.r] = (reserved[t.r] || 0) + 1;
        day.meals[meal] = { r: t.r, src: 'tupper', store: t.loc, fruit: fruitFor(t.r, meal) };
        const r = getRecipe(t.r); if (r) note(ctx, r, k, meal);
        continue;
      }
    }
    day.meals[meal] = fillSlot(k, meal, shift, ctx);
  }
  boostDay(day);
  state.plan[k] = day;
  save();
  return day;
}

// Tuppers ya asignados a días futuros (para no usar dos veces el mismo)
function reservedTuppers(exceptKey) {
  const res = {};
  for (const [k, d] of Object.entries(state.plan)) {
    if (k < today() || k === exceptKey) continue;
    for (const m of MEALS) {
      const meal = d.meals[m];
      if (meal && !meal.done && (meal.src === 'tupper' || (meal.src === 'batch' && batchDoneFor(k)))) res[meal.r] = (res[meal.r] || 0) + 1;
    }
  }
  return res;
}

function batchDoneFor(k) {
  const wk = mondayOf(k);
  return state.batches.some((b) => b.week === wk && b.done);
}

export function setShift(k, shift) {
  state.shifts[k] = shift;
  if (state.plan[k]) replanDay(k);
  else save();
}

export function swapMeal(k, meal, recipeId) {
  const day = state.plan[k] || (state.plan[k] = { shift: state.shifts[k] || 'libre', meals: {} });
  const prev = day.meals[meal];
  const spec = slotSpec(day.shift, meal);
  const r = getRecipe(recipeId);
  let src = 'fresh';
  if (spec.where === 'hospital' && spec.kind !== 'snack') {
    src = state.tuppers.some((t) => t.r === recipeId) ? 'tupper' : 'prep';
  }
  if (prev && prev.src === 'batch' && prev.r === recipeId) src = 'batch';
  day.meals[meal] = { r: recipeId, src, store: prev?.r === recipeId ? prev.store : undefined, fruit: r ? fruitFor(recipeId, meal) : null };
  boostDay(day);
  save();
}

// ── Consumo: marcar comida como hecha
export function toggleDone(k, meal) {
  const m = state.plan[k]?.meals?.[meal];
  if (!m) return;
  m.done = !m.done;
  const sign = m.done ? -1 : 1;
  if (m.src === 'tupper' || m.src === 'batch') {
    const t = state.tuppers.find((t) => t.r === m.r && t.loc === 'nevera') || state.tuppers.find((t) => t.r === m.r);
    if (t && sign < 0) { t.portions -= 1; if (t.portions <= 0) state.tuppers = state.tuppers.filter((x) => x !== t); }
    else if (sign > 0 && (m.src === 'tupper' || batchDoneFor(k))) addTupper(m.r, 1, 'nevera');
  } else {
    const r = getRecipe(m.r);
    if (r) for (const [fid, g] of r.ing) adjustPantry(fid, g * (m.x || 1) * sign);
    if (m.fruit) adjustPantry(m.fruit[0], m.fruit[1] * sign);
  }
  save();
}

export function addTupper(r, portions, loc) {
  const t = state.tuppers.find((t) => t.r === r && t.loc === loc);
  if (t) t.portions += portions;
  else state.tuppers.push({ id: uid(), r, portions, loc, since: today() });
}

export function adjustPantry(fid, deltaG) {
  const item = state.pantry.find((p) => p.f === fid && p.g != null);
  if (!item) return;
  item.g = Math.max(0, Math.round(item.g + deltaG));
  if (item.g === 0) state.pantry = state.pantry.filter((p) => p !== item);
}

// Cocinar el lote: se descuentan ingredientes y aparecen los tuppers
export function completeBatch(batchId) {
  const b = state.batches.find((x) => x.id === batchId);
  if (!b || b.done) return;
  b.done = true;
  const alloc = batchAllocation(b);
  for (const it of b.items) {
    const r = getRecipe(it.r);
    if (r) for (const [fid, g] of r.ing) adjustPantry(fid, -g * it.portions);
    const a = alloc[it.r] || { nevera: it.portions, congelador: 0 };
    if (a.nevera) addTupper(it.r, a.nevera, 'nevera');
    if (a.congelador) addTupper(it.r, a.congelador, 'congelador');
  }
  save();
}

export function batchAllocation(b) {
  const alloc = {};
  for (const [k, d] of Object.entries(state.plan)) {
    if (mondayOf(k) !== b.week) continue;
    for (const m of MEALS) {
      const meal = d.meals[m];
      if (meal?.src === 'batch') {
        alloc[meal.r] = alloc[meal.r] || { nevera: 0, congelador: 0, days: [] };
        alloc[meal.r][meal.store === 'congelador' ? 'congelador' : 'nevera']++;
        alloc[meal.r].days.push({ k, m, store: meal.store });
      }
    }
  }
  // raciones sobrantes (si cambió algo), al congelador
  for (const it of b.items) {
    const a = alloc[it.r] || (alloc[it.r] = { nevera: 0, congelador: 0, days: [] });
    const extra = it.portions - a.nevera - a.congelador;
    if (extra > 0) a.congelador += extra;
  }
  return alloc;
}

export function batchForWeek(weekStart) {
  return state.batches.find((b) => b.week === weekStart) || null;
}

// ── Recordatorios: qué sacar del congelador la noche antes del día k
export function defrostFor(k) {
  const day = state.plan[k];
  const out = [];
  if (!day) return out;
  for (const meal of MEALS) {
    const m = day.meals[meal];
    if (!m || m.done) continue;
    const r = getRecipe(m.r);
    if (!r) continue;
    if (m.src === 'tupper' || m.src === 'batch') {
      const inv = state.tuppers.filter((t) => t.r === m.r);
      const inFridge = inv.some((t) => t.loc === 'nevera' && t.portions > 0);
      const inFreezer = inv.some((t) => t.loc === 'congelador' && t.portions > 0);
      if ((inv.length && !inFridge && inFreezer) || (!inv.length && m.store === 'congelador')) {
        out.push({ kind: 'tupper', meal, text: `1 tupper de ${r.n}`, r: m.r });
      }
    } else {
      for (const [fid] of r.ing) {
        const p = state.pantry.find((p) => p.f === fid && p.loc === 'congelador');
        if (p) out.push({ kind: 'food', meal, text: `${p.name} (para ${r.n.toLowerCase()})`, f: fid });
      }
    }
  }
  return out;
}

// Mochila para el hospital
export function bagFor(k) {
  const day = state.plan[k];
  if (!day) return [];
  return MEALS.filter((m) => slotSpec(day.shift, m).where === 'hospital' && day.meals[m]).map((m) => ({ meal: m, r: day.meals[m].r, fruit: day.meals[m].fruit }));
}

// ── Lista de la compra
export function shoppingFor(fromKey, toKey) {
  const need = {};
  const why = {};
  const addNeed = (fid, g, label) => {
    need[fid] = (need[fid] || 0) + g;
    (why[fid] = why[fid] || new Set()).add(label);
  };
  for (const [k, d] of Object.entries(state.plan)) {
    if (k < fromKey || k > toKey) continue;
    for (const meal of MEALS) {
      const m = d.meals[meal];
      if (!m || m.done || m.src === 'batch' || m.src === 'tupper') continue;
      const r = getRecipe(m.r);
      if (!r) continue;
      for (const [fid, g] of r.ing) addNeed(fid, g * (m.x || 1), r.n);
      if (m.fruit) addNeed(m.fruit[0], m.fruit[1], 'postre');
    }
  }
  for (const b of state.batches) {
    if (b.done || b.date > toKey || b.date < addDays(fromKey, -2)) continue;
    for (const it of b.items) {
      const r = getRecipe(it.r);
      if (r) for (const [fid, g] of r.ing) addNeed(fid, g * it.portions, `${r.n} (lote)`);
    }
  }
  // Batch meals' fruit
  for (const [k, d] of Object.entries(state.plan)) {
    if (k < fromKey || k > toKey) continue;
    for (const meal of MEALS) {
      const m = d.meals[meal];
      if (m && !m.done && (m.src === 'batch' || m.src === 'tupper') && m.fruit) addNeed(m.fruit[0], m.fruit[1], 'postre');
    }
  }
  const items = [];
  for (const [fid, g] of Object.entries(need)) {
    const f = FOOD_BY_ID[fid];
    if (!f) continue;
    const have = state.pantry.filter((p) => p.f === fid).reduce((s, p) => s + (p.g ?? (p.qty ? 99999 : 0)), 0);
    const missing = f.cond ? (have > 0 ? 0 : g) : Math.max(0, g - have);
    items.push({ id: fid, f, g: Math.round(g), have, missing: Math.round(missing), cond: !!f.cond, why: [...why[fid]] });
  }
  const groups = AISLES.map((a) => ({ aisle: a, items: items.filter((i) => i.f.aisle === a).sort((x, y) => x.f.n.localeCompare(y.f.n)) })).filter((g) => g.items.length);
  return groups;
}

export function qtyText(f, g, { ceil = false } = {}) {
  if (f.cond) return 'un poco';
  if (f.unit) {
    const [uname, ug] = f.unit;
    const n = g / ug;
    if (n >= 0.75 && n <= 24) {
      const r = ceil ? Math.ceil(n - 0.15) || 1 : Math.max(1, Math.round(n * 2) / 2);
      const label = r === 1 ? uname : plural(uname);
      return `${String(r).replace('.', ',')} ${label} · ${fmtG(g)}`;
    }
  }
  return fmtG(g);
}

function plural(w) {
  if (w.includes(' ')) return w.split(' ').map(plural).join(' ');
  if (/(ón)$/.test(w)) return w.replace(/ón$/, 'ones');
  if (/[aeiouáéó]$/.test(w)) return w + 's';
  return w + 'es';
}

export function fmtG(g) {
  if (g >= 1000) return `${(g / 1000).toFixed(g % 1000 === 0 ? 0 : 1).replace('.', ',')} kg`;
  return `${Math.round(g)} g`;
}

export function packText(f, g) {
  if (!f.pack || f.cond) return '';
  const n = Math.ceil(g / f.pack);
  return `${n} × envase de ~${fmtG(f.pack)}`;
}

export function defaultLoc(f) {
  if (!f) return 'despensa';
  if (f.aisle === 'Congelados') return 'congelador';
  if (['Carne', 'Pescado y marisco', 'Huevos y lácteos'].includes(f.aisle)) return 'nevera';
  if (f.aisle === 'Fruta y verdura') return ['patata', 'boniato', 'cebolla', 'ajo', 'platano', 'naranja', 'mandarina', 'manzana', 'pera', 'limon', 'aguacate', 'tomate'].includes(f.id) ? 'despensa' : 'nevera';
  return 'despensa';
}

export function weekDays(weekStart) {
  return [...Array(7)].map((_, i) => addDays(weekStart, i));
}

export function needsPlan(weekStart) {
  return weekDays(weekStart).some((k) => k >= today() && !state.plan[k]);
}

export { prettyDate, dowName, dkey };
