import { state, save, onChange, uid, today, addDays, mondayOf, parseKey, prettyDate, shortDate, dowName, dkey, exportData, importData } from './store.js';
import { FOODS, FOOD_BY_ID, NUTRIENTS, NRV, claims } from './data/foods.js';
import { RECIPES } from './data/recipes.js';
import { getRecipe, targets, recipeNutrients, dayNutrients, mealNutrients, foodNutrients, fmt, dayCost } from './nutrition.js';
import { costOf, weeklyBudget } from './data/prices.js';
import {
  MEALS, MEAL_LABEL, SHIFTS, slotSpec, generateWeek, replanDay, setShift, swapMeal, toggleDone, completeBatch,
  batchAllocation, batchForWeek, defrostFor, bagFor, shoppingFor, qtyText, packText, fmtG, defaultLoc, weekDays, needsPlan, candidates, addTupper,
} from './planner.js';
import { renderChat, bindChat, sendToChef } from './chat.js';

const $app = document.getElementById('app');
const ui = {
  view: 'hoy', sheet: null, weekOffset: 0, swap: { max: 0, tupper: false }, brush: 'tarde', calMonth: null,
  shopRange: null, foodQ: '', foodFilter: '', recipeQ: '', recipeMeal: '', recipeMax: 0, pantryPick: null, toast: null,
};
export { ui };

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const STICKER_COLORS = ['f-lav', 'f-mint', 'f-sun', 'f-sky'];
const MEAL_EMOJI = { desayuno: '🥐', comida: '🍲', merienda: '🍎', cena: '🌙' };
const CAT_EMOJI = { legumbre: '🫘', carne_roja: '🥩', ave: '🍗', pescado: '🐟', huevo: '🍳', cerdo: '🥓', visceras: '🩸', otros: '🥣' };
const LOC_LABEL = { nevera: '🧊 Nevera', congelador: '❄️ Congelador', despensa: '🥫 Despensa' };

const TIPS = [
  'Kiwi o naranja después de las lentejas = más hierro absorbido',
  'Lácteos lejos de la comida fuerte: el calcio frena el hierro',
  'Las almejas y los berberechos son bombas de hierro',
  'Tupper la noche antes = cero excusas en el hospital',
  'Pimiento rojo crudo: más vitamina C que una naranja',
  'Pipas de calabaza en el yogur: hierro de regalo',
  'Bebe agua en el turno, la enfermera también es paciente',
  'Hierro hemo (carne, pescado) se absorbe mejor que el de las legumbres',
];

// ───────────────────────── helpers
function toast(msg) {
  ui.toast = msg;
  render();
  clearTimeout(toast.t);
  toast.t = setTimeout(() => { ui.toast = null; render(); }, 2600);
}
export { toast };

function shiftChip(shift, extra = '') {
  const s = SHIFTS[shift || 'libre'];
  return `<span class="chip f-${s.color} ${extra}">${esc(s.label)} · ${esc(s.hours)}</span>`;
}

function ribbonSVG(variant = 0) {
  const paths = [
    'M-20 150 C 60 40, 170 30, 230 110 S 380 200, 470 60',
    'M-20 60 C 80 180, 190 200, 250 110 S 390 10, 470 140',
    'M-30 120 C 40 20, 150 220, 240 140 S 360 30, 470 100',
  ];
  const d = paths[variant % paths.length];
  return `<svg class="ribbon" viewBox="0 0 440 230" preserveAspectRatio="none" aria-hidden="true">
    <defs><filter id="grain${variant}" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="${3 + variant}" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.35 0" result="g"/>
      <feComposite in="g" in2="SourceGraphic" operator="in" result="gm"/>
      <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gm"/></feMerge>
    </filter></defs>
    <g filter="url(#grain${variant})">
      <path d="${d}" fill="none" stroke="#2f7fe0" stroke-width="64" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="#4da2ff" stroke-width="52" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="#9ccbff" stroke-width="10" stroke-linecap="round" transform="translate(-6,-14)" opacity="0.9"/>
    </g>
  </svg>`;
}

function bar(name, val, target, color) {
  const pct = target ? Math.min(100, (val / target) * 100) : 0;
  return `<div class="bar-row"><span class="name">${esc(name)}</span><span class="bar"><i class="${pct >= 100 ? 'full' : ''}" style="width:${pct}%;background:var(--${color})"></i></span><span class="val">${fmtNum(val)} / ${fmtNum(target)}</span></div>`;
}
function euro(v) { return `${Math.round(v)} €`; }
function fmtNum(v) { return v >= 100 ? Math.round(v).toString() : (Math.round(v * 10) / 10).toString().replace('.', ','); }

function nutritionBars(n, T) {
  return `<div class="bars">
    ${bar('Hierro mg', n.fe, T.fe, 'ember')}
    ${bar('Proteína g', n.p, T.p, 'violet')}
    ${bar('Energía', n.kcal, T.kcal, 'sun')}
    ${bar('Vit. C mg', n.vc, T.vc, 'mint')}
    ${bar('B12 µg', n.b12, T.b12, 'lavender')}
    ${bar('Folato µg', n.fol, T.fol, 'mint')}
    ${bar('Fibra g', n.fib, T.fib, 'blue')}
    ${bar('Calcio mg', n.ca, T.ca, 'sky')}
  </div>`;
}

function srcLabel(m, spec) {
  if (!m) return '';
  if (m.src === 'batch') return m.store === 'congelador' ? '❄️ Tupper del lote (congelador)' : '🧊 Tupper del lote (nevera)';
  if (m.src === 'tupper') return '🥡 Tupper que ya tienes';
  if (m.src === 'prep') return '🌙 Prepárala la noche antes o por la mañana';
  if (spec?.where === 'hospital') return '🎒 Para llevar';
  return '';
}

function plannedWeekEnsure() {
  const mon = mondayOf(today());
  if (needsPlan(mon)) generateWeek(mon);
  const dow = parseKey(today()).getDay();
  // a partir del jueves dejamos lista también la semana que viene (para comprar y cocinar el finde)
  if ((dow >= 4 || dow === 0) && needsPlan(addDays(mon, 7))) generateWeek(addDays(mon, 7));
}

// ───────────────────────── vistas
function viewWelcome() {
  const p = state.profile;
  return `<div class="welcome band-sky">
    <div class="hero" style="padding-top:28px">
      ${ribbonSVG(1)}
      <span class="sticker ${STICKER_COLORS[2]}" style="right:6px;top:-6px;transform:rotate(12deg)">🍋</span>
      <span class="sticker sq sm f-ember" style="right:70px;top:-10px;transform:rotate(-10deg)">🥩</span>
      <h1 class="display">Chef<br>privado</h1>
      <p class="tagline">Tu nutricionista de bolsillo. Menús según tus turnos, la lista de la compra y un chef con IA que te vacila un poco.</p>
    </div>
    <form class="stack mt16" data-form="welcome">
      <label class="field"><span>¿Cómo te llamas?</span><input class="input" name="name" required value="${esc(p.name)}" placeholder="Tu nombre" autocomplete="given-name"></label>
      <label class="field"><span>Peso (kg) · opcional</span><input class="input" name="weight" inputmode="decimal" value="${esc(p.weight)}" placeholder="Si no lo sabes, déjalo vacío"></label>
      <label class="field"><span>En turno de tarde, la cena…</span>
        <select class="input" name="eveningDinner">
          <option value="hospital" ${p.eveningDinner === 'hospital' ? 'selected' : ''}>Me la llevo en tupper al hospital</option>
          <option value="casa" ${p.eveningDinner === 'casa' ? 'selected' : ''}>Ceno en casa al llegar (algo rápido)</option>
        </select></label>
      <label class="field"><span>Día de cocinar en lote</span>
        <select class="input" name="batchDay">
          <option value="0" ${p.batchDay === 0 ? 'selected' : ''}>Domingo por la tarde</option>
          <option value="6" ${p.batchDay === 6 ? 'selected' : ''}>Sábado por la tarde</option>
        </select></label>
      <label class="field"><span>Código de acceso del chef</span><input class="input" name="accessCode" value="${esc(p.accessCode)}" placeholder="Te lo pasa tu novio" autocapitalize="off" autocomplete="off"></label>
      <button class="btn dark block mt8" type="submit">Empezar →</button>
    </form>
  </div>`;
}

function viewHoy() {
  const k = today();
  const day = state.plan[k];
  const T = targets();
  const tomorrow = addDays(k, 1);
  const tShift = state.shifts[tomorrow] || 'libre';
  const defrost = defrostFor(tomorrow);
  const bag = tShift === 'doble' || tShift === 'tarde' ? bagFor(tomorrow) : [];
  const hour = new Date().getHours();
  const hello = hour < 13 ? 'Buenos días' : hour < 20 ? 'Buenas tardes' : 'Buenas noches';
  const name = state.profile.name || '';
  const batch = state.batches.find((b) => !b.done && b.date === k);
  const n = dayNutrients(day);

  return `<section class="view band-sky">
    ${topbar('Hoy')}
    <div class="hero">
      ${ribbonSVG(0)}
      <span class="sticker f-ember" style="right:4px;top:4px;transform:rotate(14deg)">🫘</span>
      <span class="sticker sq sm f-sun" style="right:72px;top:122px;transform:rotate(-12deg)">🍋</span>
      <span class="chip" style="position:relative;z-index:2">${esc(prettyDate(k))}</span>
      <h1 class="display mt12">${esc(hello.split(' ')[0])},<br>${esc(name || 'chef')}</h1>
      <div class="row mt16">${shiftChip(day?.shift || state.shifts[k])}</div>
    </div>

    ${batch ? `<div class="card f-violet mt12"><p class="label">Hoy toca</p><p class="display xs mt8">Batch cooking</p>
      <p class="mt8">${batch.items.map((i) => `${esc(getRecipe(i.r)?.n)} ×${i.portions}`).join(' · ')}</p>
      <button class="btn mt12" data-act="batch" data-id="${batch.id}">Ver plan de cocina</button></div>` : ''}

    ${(defrost.length || bag.length) ? `<div class="card f-ember mt12">
      <div class="row between nowrap"><p class="label">Esta noche · 22:30</p><span class="sticker sm" style="position:static;background:var(--paper)">❄️</span></div>
      ${defrost.length ? `<p class="h3 mt8">Saca del congelador y a la nevera:</p><ul style="margin:6px 0 0;padding-left:20px">${defrost.map((d) => `<li>${esc(d.text)}</li>`).join('')}</ul>` : ''}
      ${bag.length ? `<p class="h3 mt12">Mañana te llevas (${esc(SHIFTS[tShift].label.toLowerCase())}):</p><ul style="margin:6px 0 0;padding-left:20px">${bag.map((b) => `<li>${esc(MEAL_LABEL[b.meal])}: ${esc(getRecipe(b.r)?.n)}${b.fruit ? ` + ${esc(FOOD_BY_ID[b.fruit[0]].n.toLowerCase())}` : ''}</li>`).join('')}</ul>` : ''}
    </div>` : ''}

    <div class="row mt12">
      ${tShift === 'doble'
        ? `<button class="btn" data-act="undo-doble">↩︎ Al final mañana no doblo</button>`
        : `<button class="btn dark" data-act="doble">⚡ Mañana doblo</button>`}
      <button class="btn" data-act="go" data-view="chef">👩‍🍳 Preguntar al chef</button>
    </div>

    <div class="stack mt24">
      ${day ? MEALS.map((m, i) => mealCard(k, m, day, i)).join('') : `<div class="card empty"><p class="h3">Aún no hay menú para hoy</p><button class="btn dark mt12" data-act="gen-week">Generar menú</button></div>`}
    </div>

    ${day ? `<div class="card mt24"><div class="row between"><p class="h2">Tu día en números</p>${T.estimatedWeight ? '<span class="chip f-sun">peso estimado</span>' : ''}</div>
      <p class="small muted mt8">Lo planificado para hoy frente a lo que necesitas. Lo importante es el hierro.${day && MEALS.some((m) => day.meals[m]?.x) ? ' Hoy algunas raciones son más grandes (×) para llegar a tu energía.' : ''}</p>
      <div class="mt16">${nutritionBars(n, T)}</div></div>` : ''}
  </section>`;
}

function mealCard(k, meal, day, i) {
  const m = day.meals[meal];
  const spec = slotSpec(day.shift, meal);
  if (!m) return '';
  const r = getRecipe(m.r);
  const n = mealNutrients(m);
  const color = STICKER_COLORS[i % STICKER_COLORS.length];
  return `<article class="card meal-card ${color} ${m.done ? 'done' : ''}">
    <div class="meal-top">
      <span class="label">${MEAL_EMOJI[meal]} ${esc(MEAL_LABEL[meal])} · ${esc(spec.at)} · ${spec.where === 'hospital' ? 'hospital' : 'casa'}${spec.note ? ` · ${esc(spec.note)}` : ''}</span>
      <button class="check ${m.done ? 'on' : ''}" data-act="done" data-k="${k}" data-meal="${meal}" aria-label="Marcar como hecha">✓</button>
    </div>
    <button class="meal-name" style="all:unset;cursor:pointer;font-weight:700;font-size:21px;line-height:1.15;display:block" data-act="meal" data-k="${k}" data-meal="${meal}">${esc(r?.n || 'Receta')}</button>
    ${m.fruit ? `<p class="small mt8">+ de postre: <b>${esc(qtyText(FOOD_BY_ID[m.fruit[0]], m.fruit[1]))} de ${esc(FOOD_BY_ID[m.fruit[0]].n.toLowerCase())}</b></p>` : ''}
    <div class="meta">
      ${r && m.src !== 'batch' && m.src !== 'tupper' ? `<span class="chip">⏱ ${r.time} min</span>` : '<span class="chip">⏱ 2 min de micro</span>'}
      <span class="chip f-ember">Fe ${fmt('fe', n.fe)} mg</span>
      ${m.x ? `<span class="chip f-sun">Ración ×${String(m.x).replace('.', ',')}</span>` : ''}
      <span class="chip">${Math.round(n.kcal)} kcal · ${Math.round(n.p)} g prot</span>
      ${srcLabel(m, spec) ? `<span class="chip">${esc(srcLabel(m, spec))}</span>` : ''}
    </div>
    <div class="actions">
      <button class="btn sm" data-act="meal" data-k="${k}" data-meal="${meal}">Receta</button>
      <button class="btn sm" data-act="swap" data-k="${k}" data-meal="${meal}">Cambiar</button>
    </div>
  </article>`;
}

function topbar(title) {
  return `<header class="topbar">
    <span class="logo" aria-hidden="true">C</span>
    <div class="grow"><span class="chip" style="background:var(--paper)">${esc(title)}</span></div>
    <button class="iconbtn" data-act="menu" aria-label="Más opciones">+</button>
  </header>`;
}

function viewSemana() {
  const mon = addDays(mondayOf(today()), ui.weekOffset * 7);
  const days = weekDays(mon);
  const batch = batchForWeek(mon);
  const hasPlan = days.some((k) => state.plan[k]);
  const label = ui.weekOffset === 0 ? 'Esta semana' : ui.weekOffset === 1 ? 'La que viene' : ui.weekOffset < 0 ? 'Semana pasada' : `Dentro de ${ui.weekOffset} semanas`;
  const ironAvg = days.filter((k) => state.plan[k]).reduce((s, k) => s + dayNutrients(state.plan[k]).fe, 0) / Math.max(1, days.filter((k) => state.plan[k]).length);
  const weekCost = days.reduce((s, k) => s + dayCost(state.plan[k]), 0);
  const wb = weeklyBudget(state.profile.budget);
  const costDays = days.filter((k) => dayCost(state.plan[k]) > 0).length;
  return `<section class="view band-white">
    ${topbar('Semana')}
    <div class="hero" style="padding-bottom:10px">
      ${ribbonSVG(2)}
      <span class="sticker f-mint" style="right:10px;top:0;transform:rotate(-8deg)">🗓️</span>
      <h1 class="display md">${esc(label)}</h1>
      <p class="tagline" style="font-size:17px">${esc(shortDate(mon))} – ${esc(shortDate(days[6]))}${hasPlan ? ` · media de hierro ${fmtNum(ironAvg)} mg/día` : ''}</p>
      ${hasPlan ? `<p class="small mt12"><span class="chip ${weekCost > wb * costDays / 7 * 1.05 ? 'f-ember' : 'f-mint'}" style="pointer-events:none">≈ ${euro(weekCost)} ${costDays < 7 ? `en ${costDays} días` : 'la semana'} · presupuesto ${euro(wb)}/semana</span></p>` : ''}
    </div>
    <div class="row">
      <button class="btn sm" data-act="week" data-d="-1" aria-label="Semana anterior">←</button>
      <button class="btn sm" data-act="week" data-d="1" aria-label="Semana siguiente">→</button>
      <button class="btn sm" data-act="go" data-view="cuadrante">📅 Cuadrante</button>
      <button class="btn sm" data-act="ics" data-week="${mon}">🔔 Avisos al calendario</button>
    </div>

    ${batch ? `<div class="card f-violet mt16">
      <p class="label">Batch cooking · ${esc(dowName(batch.date))} ${esc(shortDate(batch.date))} por la tarde</p>
      <p class="h2 mt8">${batch.done ? '✅ Lote cocinado' : 'Cocina en lote para los días de hospital'}</p>
      <ul style="margin:8px 0 0;padding-left:20px">${batch.items.map((i) => `<li>${esc(getRecipe(i.r)?.n)} · <b>${i.portions} raciones</b></li>`).join('')}</ul>
      <div class="row mt12"><button class="btn" data-act="batch" data-id="${batch.id}">Plan de cocina</button></div>
    </div>` : ''}

    <div class="stack mt16">
      ${hasPlan ? days.map((k) => dayCard(k)).join('') : `<div class="card empty f-sky"><p class="h3">Sin menú para esta semana</p><p class="small mt8">Marca antes tus turnos en el cuadrante para que cuadre con tus días de hospital.</p></div>`}
    </div>
    <div class="row mt16">
      <button class="btn dark" data-act="gen-week" data-week="${mon}">${hasPlan ? '🎲 Rehacer semana' : '✨ Generar menú'}</button>
    </div>
    <p class="small muted mt12">Al rehacer, se mantiene lo de los días pasados. Toca un turno para cambiarlo: ese día se recalcula solo.</p>
  </section>`;
}

function dayCard(k) {
  const d = state.plan[k];
  const shift = d?.shift || state.shifts[k] || 'libre';
  const isToday = k === today();
  const fe = d ? dayNutrients(d).fe : 0;
  return `<article class="card day-card ${isToday ? 'today' : ''} ${k < today() ? 'f-mist' : ''}">
    <div><div class="day-num">${parseKey(k).getDate()}</div><div class="day-dow">${esc(dowName(k).slice(0, 3))}</div></div>
    <div>
      <div class="row between nowrap" style="margin-bottom:6px">
        <button class="chip f-${SHIFTS[shift].color}" data-act="shift-pick" data-k="${k}">${esc(SHIFTS[shift].label)} ▾</button>
        ${d ? `<span class="chip f-ember">Fe ${fmtNum(fe)}</span>` : ''}
      </div>
      <div class="day-meals">
        ${d ? MEALS.map((m) => {
          const r = getRecipe(d.meals[m]?.r);
          const src = d.meals[m]?.src;
          return `<button class="day-meal" data-act="meal" data-k="${k}" data-meal="${m}"><b>${MEAL_EMOJI[m]}</b><span>${esc(r?.n || '—')}${src === 'batch' || src === 'tupper' ? ' 🥡' : ''}${d.meals[m]?.done ? ' ✓' : ''}</span></button>`;
        }).join('') : '<p class="small muted">Sin planificar</p>'}
      </div>
    </div>
  </article>`;
}

function shopRange() {
  if (ui.shopRange) return ui.shopRange;
  const dow = parseKey(today()).getDay();
  return dow >= 5 || dow === 0 ? 'next' : 'this';
}

function viewCompra() {
  const range = shopRange();
  const mon = mondayOf(today());
  const [from, to] = range === 'this' ? [today(), addDays(mon, 6)] : [addDays(mon, 5), addDays(mon, 13)];
  const groups = shoppingFor(from, to);
  const checked = state.shopping.checked;
  const total = groups.reduce((s, g) => s + g.items.filter((i) => i.missing > 0).length, 0) + state.shopping.extra.length;
  const listCost = groups.reduce((s, g) => s + g.items.filter((i) => i.missing > 0).reduce((t, i) => t + costOf(i.id, i.cond ? Math.min(i.f.pack || 100, 250) : i.missing), 0), 0);
  const colors = ['mint', 'ember', 'sky', 'sun', 'lavender', 'violet', 'blue'];
  return `<section class="view band-gray">
    ${topbar('Compra')}
    <div class="hero" style="padding-bottom:6px">
      ${ribbonSVG(1)}
      <span class="sticker f-sun" style="right:10px;top:6px;transform:rotate(10deg)">🛒</span>
      <h1 class="display md">La lista</h1>
      <p class="tagline" style="font-size:17px">Mercadona · ${total} cosas · ya descuenta lo que tienes en casa</p>
      <p class="small mt12"><span class="chip f-sun" style="pointer-events:none">≈ ${euro(listCost)} · presupuesto ${euro(weeklyBudget(state.profile.budget))}/semana</span></p>
    </div>
    <div class="seg">
      <button class="chip ${range === 'this' ? 'on' : ''}" data-act="shop-range" data-r="this">Lo que queda de semana</button>
      <button class="chip ${range === 'next' ? 'on' : ''}" data-act="shop-range" data-r="next">Finde + semana que viene</button>
    </div>
    ${groups.map((g, gi) => {
      const items = g.items.filter((i) => i.missing > 0);
      if (!items.length) return '';
      return `<div class="aisle-title"><span class="dot" style="background:var(--${colors[gi % colors.length]})"></span><span class="label">${esc(g.aisle)}</span></div>
      <div class="list">${items.map((i) => `<button class="li ${checked[i.id] ? 'checked' : ''}" data-act="shop-check" data-id="${i.id}">
        <span class="box ${checked[i.id] ? 'on' : ''}">${checked[i.id] ? '✓' : ''}</span>
        <span class="grow"><span class="t">${esc(i.f.n)}</span><span class="s" style="display:block">${i.cond ? 'Revisa que te quede' : `${esc(qtyText(i.f, i.missing, { ceil: true }))}${packText(i.f, i.missing) ? ` · ${esc(packText(i.f, i.missing))}` : ''}`}${i.have > 0 && !i.cond ? ` · ya tienes ${esc(fmtG(i.have))}` : ''}</span></span>
      </button>`).join('')}</div>`;
    }).join('')}
    <div class="aisle-title"><span class="dot" style="background:var(--paper)"></span><span class="label">Otras cosas</span></div>
    <div class="list">
      ${state.shopping.extra.map((x) => `<div class="li ${checked['x_' + x.id] ? 'checked' : ''}">
        <button class="box ${checked['x_' + x.id] ? 'on' : ''}" data-act="shop-check" data-id="x_${x.id}" aria-label="Marcar">${checked['x_' + x.id] ? '✓' : ''}</button>
        <span class="grow"><span class="t">${esc(x.name)}</span>${x.qty ? `<span class="s" style="display:block">${esc(x.qty)}</span>` : ''}</span>
        <button class="btn sm" data-act="shop-del" data-id="${x.id}" aria-label="Quitar">✕</button></div>`).join('')}
      <form class="li" data-form="shop-add" style="gap:8px"><input class="input" name="name" placeholder="Añadir algo (p. ej. papel de cocina)" style="min-height:44px"><button class="btn sm dark" type="submit">+</button></form>
    </div>
    <div class="row mt24">
      <button class="btn dark" data-act="shop-done">✓ Guardar lo marcado en casa</button>
      <button class="btn" data-act="shop-share">Compartir lista</button>
    </div>
    <p class="small muted mt12">Lo que marques pasa a tu despensa (carne y pescado a la nevera; si lo vas a congelar, muévelo en Casa).</p>
  </section>`;
}

function viewCasa() {
  const locs = ['nevera', 'congelador', 'despensa'];
  return `<section class="view band-sky">
    ${topbar('Casa')}
    <div class="hero" style="padding-bottom:6px">
      ${ribbonSVG(0)}
      <span class="sticker f-lav" style="right:12px;top:4px;transform:rotate(-12deg)">🧊</span>
      <h1 class="display md">Lo que<br>tienes</h1>
    </div>
    <div class="card f-violet"><p class="h2">Tuppers listos</p>
      ${state.tuppers.length ? `<div class="list mt12" style="color:var(--carbon)">${state.tuppers.map((t) => `<div class="li">
        <span class="grow"><span class="t">${esc(getRecipe(t.r)?.n || t.r)}</span><span class="s" style="display:block">${t.portions} ${t.portions === 1 ? 'ración' : 'raciones'} · ${t.loc === 'congelador' ? '❄️ congelador' : '🧊 nevera'} · desde ${esc(shortDate(t.since))}</span></span>
        ${t.loc === 'congelador' ? `<button class="btn sm" data-act="tup-move" data-id="${t.id}">A nevera</button>` : ''}
        <button class="btn sm" data-act="tup-minus" data-id="${t.id}" aria-label="Quitar una ración">−1</button></div>`).join('')}</div>`
        : '<p class="mt8 muted">Aún no tienes tuppers. Cuando cocines el lote del finde aparecerán aquí.</p>'}
    </div>
    ${locs.map((loc) => {
      const items = state.pantry.filter((p) => p.loc === loc);
      return `<div class="aisle-title"><span class="label">${LOC_LABEL[loc]}</span><span class="chip">${items.length}</span></div>
      <div class="list">${items.length ? items.map((p) => `<button class="li" data-act="pantry-edit" data-id="${p.id}">
        <span class="grow"><span class="t">${esc(p.name)}</span><span class="s" style="display:block">${p.g != null ? esc(fmtG(p.g)) : esc(p.qty || '')}</span></span><span class="chip">Editar</span></button>`).join('') : '<div class="li"><span class="s">Vacío</span></div>'}</div>`;
    }).join('')}
    <div class="card mt24">
      <p class="h3">Añadir a casa</p>
      <input class="input mt12" id="pantry-q" placeholder="Busca: lentejas, pollo, kiwi…" autocomplete="off">
      <div id="pantry-results" class="mt8"></div>
    </div>
  </section>`;
}

function pantryResults(q) {
  q = q.trim().toLowerCase();
  if (!q) return '';
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const nq = norm(q);
  const hits = FOODS.filter((f) => norm(f.n).includes(nq)).slice(0, 8);
  return `<div class="list">${hits.map((f) => `<button class="li" data-act="pantry-pick" data-f="${f.id}"><span class="grow"><span class="t">${esc(f.n)}</span><span class="s" style="display:block">${LOC_LABEL[defaultLoc(f)]}</span></span><span class="chip">+</span></button>`).join('')}
    <button class="li" data-act="pantry-pick" data-name="${esc(q)}"><span class="grow"><span class="t">Añadir “${esc(q)}”</span><span class="s" style="display:block">como texto libre</span></span><span class="chip">+</span></button></div>`;
}

function viewRecetas() {
  return `<section class="view band-white">
    ${topbar('Recetas')}
    <div class="hero" style="padding-bottom:6px">${ribbonSVG(2)}
      <span class="sticker f-sun" style="right:12px;top:0;transform:rotate(8deg)">📖</span>
      <h1 class="display md">Recetario</h1></div>
    <input class="input" id="recipe-q" placeholder="Busca una receta o ingrediente" value="${esc(ui.recipeQ)}" autocomplete="off">
    <div class="seg mt12">
      ${['', 'desayuno', 'comida', 'merienda', 'cena'].map((m) => `<button class="chip ${ui.recipeMeal === m ? 'on' : ''}" data-act="rf-meal" data-m="${m}">${m ? MEAL_LABEL[m] : 'Todas'}</button>`).join('')}
    </div>
    <div class="seg mt8">
      ${[0, 10, 20, 40].map((t) => `<button class="chip ${ui.recipeMax === t ? 'on' : ''}" data-act="rf-max" data-t="${t}">${t ? `≤ ${t} min` : 'Cualquier tiempo'}</button>`).join('')}
    </div>
    <div id="recipe-results" class="mt16">${recipeResults()}</div>
  </section>`;
}

function recipeResults() {
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const q = norm(ui.recipeQ.trim());
  const list = [...RECIPES, ...state.customRecipes].filter((r) => {
    if (ui.recipeMeal && !r.meals.includes(ui.recipeMeal)) return false;
    if (ui.recipeMax && r.time > ui.recipeMax) return false;
    if (!q) return true;
    return norm(r.n).includes(q) || r.ing.some(([fid]) => FOOD_BY_ID[fid] && norm(FOOD_BY_ID[fid].n).includes(q));
  }).sort((a, b) => recipeNutrients(b).fe - recipeNutrients(a).fe);
  if (!list.length) return '<div class="card empty"><p>Nada por aquí. Pídele una receta al chef 👩‍🍳</p></div>';
  return `<div class="list">${list.map((r) => recipeRow(r)).join('')}</div>`;
}

function recipeRow(r, act = 'recipe', extra = '') {
  const n = recipeNutrients(r);
  return `<button class="li" data-act="${act}" data-id="${r.id}" ${extra}>
    <span class="sticker sm ${STICKER_COLORS[r.n.length % 4]}" style="position:static;flex:none">${CAT_EMOJI[r.cat] || '🍽️'}</span>
    <span class="grow"><span class="t">${esc(r.n)}${state.favorites.includes(r.id) ? ' ★' : ''}</span>
    <span class="s" style="display:block">⏱ ${r.time} min · Fe ${fmt('fe', n.fe)} mg · ${Math.round(n.p)} g prot${r.freeze ? ' · ❄️' : ''}${r.cold ? ' · se come fría' : ''}${r.custom ? ' · tuya' : ''}</span></span>
  </button>`;
}

function viewAlimentos() {
  return `<section class="view band-sky">
    ${topbar('Alimentos')}
    <div class="hero" style="padding-bottom:6px">${ribbonSVG(1)}
      <span class="sticker f-ember" style="right:12px;top:0;transform:rotate(-10deg)">🔬</span>
      <h1 class="display md">¿Qué<br>tiene?</h1></div>
    <input class="input" id="food-q" placeholder="Busca un alimento" value="${esc(ui.foodQ)}" autocomplete="off">
    <div class="seg mt12">
      ${[['', 'Todos'], ['fe', 'Rico en hierro'], ['vc', 'Vitamina C'], ['p', 'Proteína'], ['fib', 'Fibra'], ['b12', 'B12']].map(([k, l]) => `<button class="chip ${ui.foodFilter === k ? 'on' : ''}" data-act="ff" data-k="${k}">${l}</button>`).join('')}
    </div>
    <div id="food-results" class="mt16">${foodResults()}</div>
    <p class="small muted mt16">Valores por 100 g, aproximados según tablas BEDCA y USDA. “Fuente de” y “alto en” siguen los criterios de la UE (Reglamento 1924/2006).</p>
  </section>`;
}

function foodResults() {
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const q = norm(ui.foodQ.trim());
  let list = FOODS.filter((f) => !q || norm(f.n).includes(q)).filter((f) => f.kcal > 0);
  const k = ui.foodFilter;
  if (k) {
    const per = (f) => (k === 'p' ? f.p : k === 'fib' ? f.fib : f[k] / NRV[k]);
    list = list.filter((f) => claims(f).some((c) => c.what === ({ fe: 'Hierro', vc: 'Vitamina C', p: 'Proteína', fib: 'Fibra', b12: 'Vitamina B12' }[k]))).sort((a, b) => per(b) - per(a));
  }
  return `<div class="list">${list.slice(0, 80).map((f) => {
    const cl = claims(f).filter((c) => c.level === 'alto').map((c) => c.what).slice(0, 3);
    return `<button class="li" data-act="food" data-id="${f.id}"><span class="grow"><span class="t">${esc(f.n)}</span>
      <span class="s" style="display:block">${f.kcal} kcal · Fe ${String(f.fe).replace('.', ',')} mg${f.hemo ? ' (hemo)' : ''} · prot ${String(f.p).replace('.', ',')} g${cl.length ? ` · alto en ${esc(cl.join(', ').toLowerCase())}` : ''}</span></span></button>`;
  }).join('')}</div>`;
}

function viewCuadrante() {
  const base = ui.calMonth || today().slice(0, 7);
  const [y, mo] = base.split('-').map(Number);
  const first = new Date(y, mo - 1, 1);
  const days = new Date(y, mo, 0).getDate();
  const lead = (first.getDay() + 6) % 7;
  const monthName = first.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  const cells = [];
  for (let i = 0; i < lead; i++) cells.push('<span class="cell blank"></span>');
  for (let d = 1; d <= days; d++) {
    const k = dkey(new Date(y, mo - 1, d));
    const s = state.shifts[k] || 'libre';
    cells.push(`<button class="cell f-${SHIFTS[s].color} ${k < today() ? 'past' : ''} ${k === today() ? 'today' : ''}" data-act="cal" data-k="${k}">${d}<small>${esc(SHIFTS[s].label)}</small></button>`);
  }
  return `<section class="view band-white">
    ${topbar('Cuadrante')}
    <div class="hero" style="padding-bottom:4px">${ribbonSVG(2)}<h1 class="display sm">Tu cuadrante</h1>
      <p class="tagline" style="font-size:16px">Elige el turno y toca los días. El menú se adapta solo.</p></div>
    <div class="seg mt8">${Object.entries(SHIFTS).map(([k, s]) => `<button class="chip f-${s.color} ${ui.brush === k ? 'on' : ''}" data-act="brush" data-s="${k}">${esc(s.label)} ${esc(s.hours)}</button>`).join('')}</div>
    <div class="row between mt16"><button class="btn sm" data-act="cal-m" data-d="-1">←</button><p class="h3" style="text-transform:capitalize">${esc(monthName)}</p><button class="btn sm" data-act="cal-m" data-d="1">→</button></div>
    <div class="cal mt12">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d) => `<span class="dowh">${d}</span>`).join('')}${cells.join('')}</div>
    <div class="stack mt24">
      <button class="btn dark block" data-act="cal-apply">✨ Listo: rehacer menú con estos turnos</button>
      <p class="small muted">Rehace la semana actual y la siguiente, sin tocar los días pasados.</p>
    </div>
  </section>`;
}

function viewAjustes() {
  const p = state.profile;
  const T = targets();
  return `<section class="view band-white">
    ${topbar('Ajustes')}
    <div class="hero" style="padding-bottom:4px">${ribbonSVG(0)}<h1 class="display sm">Ajustes</h1></div>
    <form class="stack" data-form="settings">
      <label class="field"><span>Tu nombre</span><input class="input" name="name" value="${esc(p.name)}"></label>
      <div class="row nowrap">
        <label class="field" style="flex:1"><span>Peso kg</span><input class="input" name="weight" inputmode="decimal" value="${esc(p.weight)}" placeholder="?"></label>
        <label class="field" style="flex:1"><span>Altura cm</span><input class="input" name="height" inputmode="numeric" value="${esc(p.height)}"></label>
        <label class="field" style="flex:1"><span>Edad</span><input class="input" name="age" inputmode="numeric" value="${esc(p.age)}"></label>
      </div>
      <label class="field"><span>Días de gimnasio por semana</span><input class="input" name="gymDays" inputmode="numeric" value="${esc(p.gymDays)}"></label>
      <label class="field"><span>Presupuesto de comida (€ al mes)</span><input class="input" name="budget" inputmode="numeric" value="${esc(p.budget)}"></label>
      <label class="field"><span>Cena en turno de tarde</span>
        <select class="input" name="eveningDinner"><option value="hospital" ${p.eveningDinner === 'hospital' ? 'selected' : ''}>En el hospital (tupper)</option><option value="casa" ${p.eveningDinner === 'casa' ? 'selected' : ''}>En casa al llegar</option></select></label>
      <label class="field"><span>Día de batch cooking</span>
        <select class="input" name="batchDay"><option value="0" ${p.batchDay === 0 ? 'selected' : ''}>Domingo tarde</option><option value="6" ${p.batchDay === 6 ? 'selected' : ''}>Sábado tarde</option></select></label>
      <label class="field"><span>Incluir hígado y morcilla (mucho hierro)</span>
        <select class="input" name="offal"><option value="0" ${!p.offal ? 'selected' : ''}>No, gracias</option><option value="1" ${p.offal ? 'selected' : ''}>Sí, alguna vez</option></select></label>
      <label class="field"><span>Cosas que no te gustan</span><input class="input" name="dislikes" value="${esc(p.dislikes)}"></label>
      <div class="divider"></div>
      <p class="h3">Personalidad del chef</p>
      <label class="field"><span>Nombre del novio</span><input class="input" name="partner" value="${esc(p.partner)}" placeholder="Para que el chef sepa de quién habla"></label>
      <label class="field"><span>Cómo la vacila (bromas internas, apodos, frases)</span><textarea class="input" name="banter" placeholder="Ej.: la llamo 'pitufa', le digo que quema hasta el agua, que es la reina del 'no sé'…">${esc(p.banter)}</textarea></label>
      <label class="field"><span>Código de acceso del chef</span><input class="input" name="accessCode" value="${esc(p.accessCode)}" autocapitalize="off" autocomplete="off"></label>
      <button class="btn dark block" type="submit">Guardar</button>
    </form>
    <div class="card f-sky mt24"><p class="h3">Tus objetivos diarios</p>
      <p class="small mt8">${T.kcal} kcal · ${T.p} g proteína · hierro ${T.fe} mg · vitamina C ${T.vc} mg · B12 ${T.b12} µg · folato ${T.fol} µg · calcio ${T.ca} mg · fibra ${T.fib} g${T.estimatedWeight ? '<br><b>Calculado con un peso estimado de 58 kg.</b> Ponte tu peso para afinarlo.' : ''}</p>
      <p class="small muted mt8">Energía: Mifflin-St Jeor × actividad. Hierro: EFSA recomienda 16 mg/día a mujeres en edad fértil; aquí apuntamos a 18 mg por el riesgo de anemia. Esto no sustituye a tu médico.</p></div>
    <div class="card mt16"><p class="h3">Copia de seguridad</p><p class="small mt8">Tus datos viven en este móvil. Guarda una copia de vez en cuando.</p>
      <div class="row mt12"><button class="btn" data-act="export">Exportar</button><label class="btn">Importar<input type="file" accept="application/json,.json" data-act="import" class="hide"></label>
      <button class="btn" data-act="chat-reset">Borrar chat</button></div></div>
  </section>`;
}

// ───────────────────────── hojas
function sheetHTML() {
  const s = ui.sheet;
  if (!s) return '';
  let inner = '';
  if (s.type === 'recipe') inner = sheetRecipe(s);
  else if (s.type === 'swap') inner = sheetSwap(s);
  else if (s.type === 'food') inner = sheetFood(s);
  else if (s.type === 'batch') inner = sheetBatch(s);
  else if (s.type === 'shift') inner = sheetShift(s);
  else if (s.type === 'menu') inner = sheetMenu();
  else if (s.type === 'pantry') inner = sheetPantry(s);
  return `<div class="sheet-wrap" data-act="close-bg"><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${inner}</div></div>`;
}

function closeBtn() { return '<button class="iconbtn" data-act="close" aria-label="Cerrar">✕</button>'; }

function sheetRecipe(s) {
  const r = getRecipe(s.id);
  if (!r) return `<div class="sheet-head"><p class="h2">Receta no encontrada</p>${closeBtn()}</div>`;
  const portions = s.portions || 1;
  const n = recipeNutrients(r);
  const T = targets();
  const meal = s.k ? state.plan[s.k]?.meals?.[s.meal] : null;
  const fav = state.favorites.includes(r.id);
  const rows = ['kcal', 'p', 'c', 'f', 'fib', 'fe', 'vc', 'b12', 'fol', 'ca'];
  return `<div class="sheet-head"><div>${s.k ? `<p class="label">${esc(MEAL_LABEL[s.meal])} · ${esc(prettyDate(s.k))}</p>` : ''}<h2 class="display xs mt8">${esc(r.n)}</h2></div>${closeBtn()}</div>
    <div class="row">
      <span class="chip">⏱ ${r.time} min${r.active && r.active < r.time ? ` (${r.active} de trabajo)` : ''}</span>
      ${r.tools.filter((t) => t !== 'ninguno').map((t) => `<span class="chip f-sky">${esc({ olla: 'Olla', sarten: 'Sartén', airfryer: 'Air fryer', micro: 'Micro' }[t] || t)}</span>`).join('')}
      ${r.freeze ? '<span class="chip f-lav">❄️ Congelable</span>' : ''}${r.tupper ? '<span class="chip f-mint">🥡 Tupper</span>' : ''}${r.cold ? '<span class="chip f-sun">Se come fría</span>' : ''}
    </div>
    ${meal && (meal.src === 'batch' || meal.src === 'tupper') ? `<div class="card f-lav mt16"><p class="h3">Es un tupper 🥡</p><p class="small mt8">${meal.store === 'congelador' ? 'Pásalo del congelador a la nevera la noche antes. ' : ''}Micro 2-3 min, remueve y 1 min más. Si está congelado: 4-5 min al 50 % y luego a tope.</p></div>` : ''}
    <div class="row between mt24"><p class="h2">Ingredientes</p>
      <div class="row nowrap"><button class="btn sm" data-act="portions" data-d="-1" aria-label="Menos raciones">−</button><span class="chip">${String(portions).replace('.', ',')} ${portions === 1 ? 'ración' : 'raciones'}</span><button class="btn sm" data-act="portions" data-d="1" aria-label="Más raciones">+</button></div></div>
    <div class="list mt12">${r.ing.map(([fid, g, note]) => { const f = FOOD_BY_ID[fid]; return f ? `<div class="li"><span class="grow"><span class="t">${esc(f.n)}${note ? ` <span class="muted">(${esc(note)})</span>` : ''}</span></span><span class="chip">${esc(f.cond && !g ? 'al gusto' : qtyText(f, g * portions))}</span></div>` : ''; }).join('')}
      ${(r.extraIng || []).map((x) => `<div class="li"><span class="grow"><span class="t">${esc(x.name)}</span></span><span class="chip">${x.g ? esc(fmtG(x.g * portions)) : 'al gusto'}</span></div>`).join('')}
      ${meal?.fruit ? `<div class="li f-mint"><span class="grow"><span class="t">Postre: ${esc(FOOD_BY_ID[meal.fruit[0]].n)}</span><span class="s" style="display:block">para absorber mejor el hierro</span></span><span class="chip">${esc(qtyText(FOOD_BY_ID[meal.fruit[0]], meal.fruit[1]))}</span></div>` : ''}
    </div>
    <p class="h2 mt24">Pasos</p>
    <ol class="steps mt12">${r.steps.map((st, i) => `<li data-act="step" data-i="${i}" class="${s.done?.[i] ? 'ok' : ''}">${esc(st)}</li>`).join('')}</ol>
    ${r.tip ? `<div class="card f-sun mt16"><p class="label">Truco de nutri</p><p class="mt8">${esc(r.tip)}</p></div>` : ''}
    <p class="h2 mt24">Por ración</p>
    <table class="ntable mt8">${rows.map((k) => `<tr><td>${esc(NUTRIENTS[k].label)}</td><td>${fmt(k, n[k])} ${esc(NUTRIENTS[k].unit)}</td><td>${T[k] ? Math.round((n[k] / T[k]) * 100) + ' %' : ''}</td></tr>`).join('')}</table>
    <p class="small muted mt8">% de tu objetivo diario. Valores aproximados.</p>
    <div class="row mt24">
      ${s.k ? `<button class="btn" data-act="swap" data-k="${s.k}" data-meal="${s.meal}">Cambiar por otra</button>` : ''}
      <button class="btn" data-act="fav" data-id="${r.id}">${fav ? '★ Favorita' : '☆ Favorita'}</button>
      <button class="btn dark" data-act="ask-recipe" data-id="${r.id}">👩‍🍳 Preguntar al chef</button>
    </div>`;
}

function sheetSwap(s) {
  const day = state.plan[s.k];
  const spec = slotSpec(day?.shift || state.shifts[s.k], s.meal);
  const cur = day?.meals?.[s.meal]?.r;
  let list = candidates(s.meal, { ...spec, max: 999, kind: spec.kind === 'snack' ? 'snack' : 'fresh' }, { forTupper: spec.where === 'hospital' && spec.kind !== 'snack' || ui.swap.tupper });
  if (ui.swap.max) list = list.filter((r) => r.time <= ui.swap.max);
  list = list.filter((r) => r.id !== cur).sort((a, b) => recipeNutrients(b).fe - recipeNutrients(a).fe);
  const tups = spec.where === 'hospital' || spec.kind === 'batch' ? state.tuppers.filter((t) => t.portions > 0) : [];
  return `<div class="sheet-head"><div><p class="label">${esc(MEAL_LABEL[s.meal])} · ${esc(prettyDate(s.k))}</p><h2 class="display xs mt8">¿Qué te apetece?</h2></div>${closeBtn()}</div>
    <div class="seg">${[0, 10, 20, 40].map((t) => `<button class="chip ${ui.swap.max === t ? 'on' : ''}" data-act="swap-max" data-t="${t}">${t ? `≤ ${t} min` : 'Cualquier tiempo'}</button>`).join('')}
      ${spec.where !== 'hospital' ? `<button class="chip ${ui.swap.tupper ? 'on' : ''}" data-act="swap-tupper">🥡 Para tupper</button>` : ''}</div>
    ${tups.length ? `<p class="label mt16">Tus tuppers</p><div class="list mt8">${tups.map((t) => recipeRow(getRecipe(t.r), 'swap-pick', `data-k="${s.k}" data-meal="${s.meal}"`)).join('')}</div>` : ''}
    <p class="label mt16">Ordenadas por hierro</p>
    <div class="list mt8">${list.map((r) => recipeRow(r, 'swap-pick', `data-k="${s.k}" data-meal="${s.meal}"`)).join('') || '<div class="li"><span class="s">Nada con ese filtro</span></div>'}</div>
    <button class="btn block mt16" data-act="ask-swap" data-k="${s.k}" data-meal="${s.meal}">👩‍🍳 Pedirle algo distinto al chef</button>`;
}

function sheetFood(s) {
  const f = FOOD_BY_ID[s.id];
  const cl = claims(f);
  const rows = ['kcal', 'p', 'c', 'f', 'fib', 'fe', 'vc', 'b12', 'fol', 'ca'];
  const uses = RECIPES.filter((r) => r.ing.some(([id]) => id === f.id)).slice(0, 8);
  return `<div class="sheet-head"><div><p class="label">${esc(f.aisle)} · por 100 g</p><h2 class="display xs mt8">${esc(f.n)}</h2></div>${closeBtn()}</div>
    ${cl.length ? `<div class="row">${cl.map((c, i) => `<span class="chip ${['f-mint', 'f-lav', 'f-sun', 'f-sky', 'f-ember'][i % 5]}">${c.level === 'alto' ? 'Alto en' : 'Fuente de'} ${esc(c.what.toLowerCase())}</span>`).join('')}</div>` : '<p class="small muted">Sin declaraciones destacables.</p>'}
    ${f.fe >= 1.5 ? `<div class="card ${f.hemo ? 'f-mint' : 'f-sun'} mt16"><p class="small">${f.hemo
      ? '<b>Hierro hemo</b>: el de origen animal, que se absorbe bien (15-35 %).'
      : '<b>Hierro no hemo</b>: se absorbe peor (2-20 %). Acompáñalo de vitamina C (pimiento, kiwi, naranja, tomate) y no lo juntes con lácteos.'}</p></div>` : ''}
    <table class="ntable mt16">${rows.map((k) => `<tr><td>${esc(NUTRIENTS[k].label)}</td><td>${String(f[k]).replace('.', ',')} ${esc(NUTRIENTS[k].unit)}</td><td>${NRV[k] ? Math.round((f[k] / NRV[k]) * 100) + ' % VRN' : ''}</td></tr>`).join('')}</table>
    ${f.unit ? `<p class="small muted mt8">1 ${esc(f.unit[0])} ≈ ${f.unit[1]} g</p>` : ''}
    ${uses.length ? `<p class="h3 mt24">Recetas con ${esc(f.n.toLowerCase())}</p><div class="list mt8">${uses.map((r) => recipeRow(r)).join('')}</div>` : ''}`;
}

function sheetBatch(s) {
  const b = state.batches.find((x) => x.id === s.id);
  if (!b) return `<div class="sheet-head"><p class="h2">Lote no encontrado</p>${closeBtn()}</div>`;
  const alloc = batchAllocation(b);
  const recs = b.items.map((it) => ({ ...it, r: getRecipe(it.r) })).filter((x) => x.r).sort((a, b) => b.r.time - a.r.time);
  const totals = {};
  for (const it of recs) for (const [fid, g] of it.r.ing) totals[fid] = (totals[fid] || 0) + g * it.portions;
  const totalTime = recs.length ? Math.max(...recs.map((x) => x.r.time)) + recs.slice(1).reduce((s, x) => s + x.r.active, 0) : 0;
  const portions = b.items.reduce((s, i) => s + i.portions, 0);
  return `<div class="sheet-head"><div><p class="label">${esc(prettyDate(b.date))} · tarde</p><h2 class="display xs mt8">Plan de batch cooking</h2></div>${closeBtn()}</div>
    <div class="row"><span class="chip f-sun">⏱ ~${Math.round(totalTime / 5) * 5} min en total</span><span class="chip f-lav">🥡 ${portions} tuppers</span></div>
    <p class="h2 mt24">Orden de ataque</p>
    <ol class="steps mt12">
      ${recs.map((x, i) => `<li><span><b>${i === 0 ? 'Empieza por' : 'Mientras tanto'}: ${esc(x.r.n)} ×${x.portions}</b><br><span class="small">${x.r.time} min (${x.r.active} de trabajo). ${i === 0 ? 'Es lo que más tarda: ponlo al fuego y olvídate.' : 'Hazlo mientras lo anterior se cuece solo.'}</span></span></li>`).join('')}
      <li><span><b>Enfría y reparte</b><br><span class="small">Deja templar (máximo 1-2 h fuera), reparte en tuppers y etiqueta con nombre y fecha.</span></span></li>
    </ol>
    <p class="h2 mt24">Dónde va cada tupper</p>
    <div class="list mt12">${recs.map((x) => { const a = alloc[x.r.id] || { nevera: x.portions, congelador: 0, days: [] };
      return `<div class="li"><span class="grow"><span class="t">${esc(x.r.n)}</span><span class="s" style="display:block">${a.nevera ? `🧊 ${a.nevera} a la nevera` : ''}${a.nevera && a.congelador ? ' · ' : ''}${a.congelador ? `❄️ ${a.congelador} al congelador` : ''}${a.days?.length ? `<br>Para: ${a.days.map((d) => `${esc(dowName(d.k).slice(0, 3))} ${d.m === 'comida' ? 'comida' : 'cena'}`).join(', ')}` : ''}</span></span></div>`; }).join('')}</div>
    <p class="small muted mt8">En la nevera aguantan 3 días. Lo de más tarde, al congelador: la app te avisará la noche antes para sacarlo.</p>
    <p class="h2 mt24">Ingredientes de todo el lote</p>
    <div class="list mt12">${Object.entries(totals).map(([fid, g]) => { const f = FOOD_BY_ID[fid]; return f ? `<div class="li"><span class="grow"><span class="t">${esc(f.n)}</span></span><span class="chip">${esc(f.cond && !g ? 'al gusto' : qtyText(f, g))}</span></div>` : ''; }).join('')}</div>
    <p class="h2 mt24">Recetas</p>
    <div class="list mt12">${recs.map((x) => recipeRow(x.r, 'recipe', `data-portions="${x.portions}"`)).join('')}</div>
    ${b.done ? '<div class="card f-mint mt16"><p class="h3">✅ Lote cocinado. Tus tuppers están en Casa.</p></div>' : `<button class="btn dark block mt24" data-act="batch-done" data-id="${b.id}">✅ ¡Lote cocinado! Guardar tuppers</button>`}`;
}

function sheetShift(s) {
  const cur = state.shifts[s.k] || 'libre';
  return `<div class="sheet-head"><div><p class="label">${esc(prettyDate(s.k))}</p><h2 class="display xs mt8">¿Qué turno tienes?</h2></div>${closeBtn()}</div>
    <div class="stack">${Object.entries(SHIFTS).map(([k, v]) => `<button class="btn block f-${v.color} ${cur === k ? 'dark' : ''}" style="${cur === k ? '' : `background:var(--${v.color === 'sun' ? 'sun' : v.color})`}" data-act="shift-set" data-k="${s.k}" data-s="${k}">${esc(v.label)} · ${esc(v.hours)}</button>`).join('')}</div>
    <p class="small muted mt16">El menú de ese día se rehace solo: si es de hospital, se usan primero tus tuppers.</p>`;
}

function sheetMenu() {
  return `<div class="sheet-head"><h2 class="display xs">Más</h2>${closeBtn()}</div>
    <div class="stack">
      <button class="btn block f-sun" style="background:var(--sun)" data-act="go" data-view="recetas">📖 Recetario</button>
      <button class="btn block" style="background:var(--mint)" data-act="go" data-view="alimentos">🔬 Alimentos y nutrientes</button>
      <button class="btn block" style="background:var(--lavender)" data-act="go" data-view="cuadrante">📅 Cuadrante de turnos</button>
      <button class="btn block" style="background:var(--sky)" data-act="go" data-view="ajustes">⚙️ Ajustes</button>
    </div>
    <p class="small muted mt24">Chef Privado está hecha con cariño. Para dudas médicas, tu médico manda 💙</p>`;
}

function sheetPantry(s) {
  const p = s.id ? state.pantry.find((x) => x.id === s.id) : null;
  const f = s.f ? FOOD_BY_ID[s.f] : p?.f ? FOOD_BY_ID[p.f] : null;
  const name = p?.name || f?.n || s.name || '';
  const loc = s.loc || p?.loc || defaultLoc(f);
  const g = p?.g ?? (f?.pack && !f.cond ? f.pack : '');
  return `<div class="sheet-head"><div><p class="label">${p ? 'Editar' : 'Añadir'}</p><h2 class="display xs mt8">${esc(name)}</h2></div>${closeBtn()}</div>
    <form class="stack" data-form="pantry">
      <input type="hidden" name="id" value="${esc(p?.id || '')}"><input type="hidden" name="f" value="${esc(f?.id || '')}"><input type="hidden" name="name" value="${esc(name)}">
      ${f && !f.cond ? `<label class="field"><span>Cantidad (gramos)</span><input class="input" name="g" inputmode="numeric" value="${esc(g)}"></label>
        ${f.unit ? `<p class="small muted">1 ${esc(f.unit[0])} ≈ ${f.unit[1]} g</p>` : ''}` : `<label class="field"><span>Cantidad</span><input class="input" name="qty" value="${esc(p?.qty || '')}" placeholder="p. ej. 1 paquete"></label>`}
      <div class="seg">${['nevera', 'congelador', 'despensa'].map((l) => `<label class="chip ${loc === l ? 'on' : ''}"><input type="radio" name="loc" value="${l}" ${loc === l ? 'checked' : ''} class="hide">${LOC_LABEL[l]}</label>`).join('')}</div>
      <button class="btn dark block" type="submit">Guardar</button>
      ${p ? `<button class="btn block" type="button" data-act="pantry-del" data-id="${p.id}">Ya no me queda</button>` : ''}
    </form>`;
}

// ───────────────────────── render
function tabbar() {
  const tabs = [['hoy', '☀️', 'Hoy'], ['semana', '🗓️', 'Semana'], ['compra', '🛒', 'Compra'], ['casa', '🧊', 'Casa'], ['chef', '👩‍🍳', 'Chef']];
  return `<nav class="tabbar" aria-label="Secciones">${tabs.map(([v, i, l]) => `<button class="tab ${ui.view === v ? 'on' : ''}" data-act="go" data-view="${v}"><span class="ico" aria-hidden="true">${i}</span>${l}</button>`).join('')}</nav>`;
}

function marquee() {
  const t = TIPS.map((x) => `<span>✦ ${esc(x)}</span>`).join('');
  return `<div class="marquee" aria-hidden="true"><div class="marquee-track">${t}${t}</div></div>`;
}

let lastView = null;
export function render() {
  const scroll = window.scrollY;
  const sheetScroll = document.querySelector('.sheet')?.scrollTop || 0;
  const hadSheet = !!document.querySelector('.sheet');
  if (!state.onboarded) {
    $app.innerHTML = viewWelcome();
    return;
  }
  const views = { hoy: viewHoy, semana: viewSemana, compra: viewCompra, casa: viewCasa, chef: renderChat, recetas: viewRecetas, alimentos: viewAlimentos, cuadrante: viewCuadrante, ajustes: viewAjustes };
  const html = (views[ui.view] || viewHoy)();
  $app.innerHTML = marquee() + html + tabbar() + sheetHTML() + (ui.toast ? `<div class="toast" role="status">${esc(ui.toast)}</div>` : '');
  document.body.style.overflow = ui.sheet ? 'hidden' : '';
  if (ui.view === 'chef') bindChat();
  if (lastView === ui.view) window.scrollTo(0, scroll);
  else if (ui.view === 'chef') requestAnimationFrame(() => window.scrollTo(0, document.body.scrollHeight));
  else window.scrollTo(0, 0);
  if (hadSheet && ui.sheet) { const sh = document.querySelector('.sheet'); if (sh) sh.scrollTop = sheetScroll; }
  lastView = ui.view;
  const pq = document.getElementById('pantry-q');
  if (pq) pq.addEventListener('input', () => { document.getElementById('pantry-results').innerHTML = pantryResults(pq.value); });
  const rq = document.getElementById('recipe-q');
  if (rq) rq.addEventListener('input', () => { ui.recipeQ = rq.value; document.getElementById('recipe-results').innerHTML = recipeResults(); });
  const fq = document.getElementById('food-q');
  if (fq) fq.addEventListener('input', () => { ui.foodQ = fq.value; document.getElementById('food-results').innerHTML = foodResults(); });
}

export function go(view) {
  ui.view = view;
  ui.sheet = null;
  location.hash = view;
  render();
}

function openSheet(sheet) { ui.sheet = sheet; render(); }

// ───────────────────────── calendario (.ics)
function icsEvents(weekStart) {
  const ev = [];
  const start = weekStart < today() ? today() : weekStart;
  for (let i = 0; i < 8; i++) {
    const night = addDays(start, i - 1);
    const k = addDays(start, i);
    if (night < today()) continue;
    const df = defrostFor(k);
    const shift = state.shifts[k] || 'libre';
    const bag = shift === 'doble' || shift === 'tarde' ? bagFor(k) : [];
    if (df.length || bag.length) {
      const lines = [];
      if (df.length) lines.push('Saca del congelador: ' + df.map((d) => d.text).join('; '));
      if (bag.length) lines.push('Mañana te llevas: ' + bag.map((b) => `${MEAL_LABEL[b.meal]}: ${getRecipe(b.r)?.n}`).join('; '));
      ev.push({ id: `night-${k}`, start: night.replace(/-/g, '') + 'T223000', dur: 10, title: df.length ? '❄️ Saca del congelador' : '🎒 Prepara la mochila', desc: lines.join('\n') });
    }
  }
  for (const b of state.batches) {
    if (b.done || b.date < today() || b.date > addDays(start, 8)) continue;
    ev.push({ id: `batch-${b.id}`, start: b.date.replace(/-/g, '') + 'T170000', dur: 120, title: '🍳 Batch cooking', desc: b.items.map((i) => `${getRecipe(i.r)?.n} ×${i.portions}`).join('\n') });
  }
  return ev;
}

function b64url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// ───────────────────────── acciones
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const a = el.dataset.act;
  const d = el.dataset;
  if (a === 'close-bg') { if (e.target === el) { ui.sheet = null; render(); } return; }
  if (el.tagName === 'INPUT') return;
  switch (a) {
    case 'go': go(d.view); break;
    case 'close': ui.sheet = null; render(); break;
    case 'menu': openSheet({ type: 'menu' }); break;
    case 'meal': { const m = state.plan[d.k]?.meals?.[d.meal]; if (m) openSheet({ type: 'recipe', id: m.r, k: d.k, meal: d.meal, portions: m.x || 1 }); break; }
    case 'recipe': openSheet({ type: 'recipe', id: d.id, portions: Number(d.portions) || 1 }); break;
    case 'portions': { const cur = ui.sheet.portions || 1; const step = (Number(d.d) > 0 ? cur : cur - 0.01) < 2 ? 0.25 : 1; ui.sheet.portions = Math.max(0.5, Math.min(12, cur + Number(d.d) * step)); render(); break; }
    case 'step': ui.sheet.done = { ...(ui.sheet.done || {}), [d.i]: !ui.sheet.done?.[d.i] }; render(); break;
    case 'swap': ui.swap = { max: 0, tupper: false }; openSheet({ type: 'swap', k: d.k, meal: d.meal }); break;
    case 'swap-max': ui.swap.max = Number(d.t); render(); break;
    case 'swap-tupper': ui.swap.tupper = !ui.swap.tupper; render(); break;
    case 'swap-pick': swapMeal(d.k, d.meal, d.id); ui.sheet = null; toast('Cambiado ✓'); break;
    case 'done': toggleDone(d.k, d.meal); render(); break;
    case 'fav': state.favorites = state.favorites.includes(d.id) ? state.favorites.filter((x) => x !== d.id) : [...state.favorites, d.id]; save(); break;
    case 'doble': {
      const k = addDays(today(), 1);
      state.shiftPrev = { ...(state.shiftPrev || {}), [k]: state.shifts[k] || 'libre' };
      setShift(k, 'doble');
      const df = defrostFor(k);
      toast(df.length ? 'Hecho. Esta noche saca del congelador lo que te indico' : 'Hecho. Mira qué te llevas mañana');
      break;
    }
    case 'undo-doble': { const k = addDays(today(), 1); setShift(k, state.shiftPrev?.[k] || 'tarde'); toast('Vale, mañana no doblas'); break; }
    case 'gen-week': { const wk = d.week || mondayOf(today()); generateWeek(wk); toast('Menú listo 🎉'); break; }
    case 'week': ui.weekOffset = Math.max(-2, Math.min(4, ui.weekOffset + Number(d.d))); render(); break;
    case 'shift-pick': openSheet({ type: 'shift', k: d.k }); break;
    case 'shift-set': setShift(d.k, d.s); if (!state.plan[d.k]) replanDay(d.k); ui.sheet = null; toast(`${SHIFTS[d.s].label}: día recalculado`); break;
    case 'batch': openSheet({ type: 'batch', id: d.id }); break;
    case 'batch-done': completeBatch(d.id); toast('¡Máquina! Tuppers guardados 🥡'); break;
    case 'ics': {
      const ev = icsEvents(d.week || mondayOf(today()));
      if (!ev.length) { toast('No hay avisos que añadir esta semana'); break; }
      window.location.href = `/api/ics?d=${b64url(JSON.stringify(ev))}`;
      break;
    }
    case 'brush': ui.brush = d.s; render(); break;
    case 'cal': state.shifts[d.k] = ui.brush; save(); break;
    case 'cal-m': { const [y, m] = (ui.calMonth || today().slice(0, 7)).split('-').map(Number); const dt = new Date(y, m - 1 + Number(d.d), 1); ui.calMonth = dkey(dt).slice(0, 7); render(); break; }
    case 'cal-apply': { const mon = mondayOf(today()); generateWeek(mon); generateWeek(addDays(mon, 7)); go('semana'); toast('Menú ajustado a tus turnos ✨'); break; }
    case 'shop-range': ui.shopRange = d.r; render(); break;
    case 'shop-check': state.shopping.checked[d.id] = !state.shopping.checked[d.id]; save(); break;
    case 'shop-del': state.shopping.extra = state.shopping.extra.filter((x) => x.id !== d.id); save(); break;
    case 'shop-done': shopDone(); break;
    case 'shop-share': shareList(); break;
    case 'pantry-pick': openSheet({ type: 'pantry', f: d.f, name: d.name }); break;
    case 'pantry-edit': openSheet({ type: 'pantry', id: d.id }); break;
    case 'pantry-del': state.pantry = state.pantry.filter((p) => p.id !== d.id); ui.sheet = null; save(); break;
    case 'tup-move': { const t = state.tuppers.find((x) => x.id === d.id); if (t) { t.portions -= 1; addTupper(t.r, 1, 'nevera'); if (t.portions <= 0) state.tuppers = state.tuppers.filter((x) => x !== t); save(); } break; }
    case 'tup-minus': { const t = state.tuppers.find((x) => x.id === d.id); if (t) { t.portions -= 1; if (t.portions <= 0) state.tuppers = state.tuppers.filter((x) => x !== t); save(); } break; }
    case 'food': openSheet({ type: 'food', id: d.id }); break;
    case 'ff': ui.foodFilter = d.k; render(); break;
    case 'rf-meal': ui.recipeMeal = d.m; render(); break;
    case 'rf-max': ui.recipeMax = Number(d.t); render(); break;
    case 'ask-recipe': { const r = getRecipe(d.id); ui.sheet = null; go('chef'); prefill(`Sobre la receta "${r?.n}": `); break; }
    case 'ask-swap': { ui.sheet = null; go('chef'); prefill(`Cámbiame la ${MEAL_LABEL[d.meal].toLowerCase()} del ${prettyDate(d.k)} por algo `); break; }
    case 'export': exportBackup(); break;
    case 'chat-reset': state.chat = { messages: [], display: [] }; save(); toast('Chat borrado'); break;
    default: break;
  }
});

document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.dataset?.act === 'import' && el.files?.[0]) {
    el.files[0].text().then((t) => { try { importData(t); toast('Copia restaurada'); } catch { toast('Ese archivo no vale'); } });
  }
  if (el.name === 'loc' && el.type === 'radio') {
    el.closest('.seg').querySelectorAll('label').forEach((l) => l.classList.toggle('on', l.contains(el)));
  }
});

document.addEventListener('submit', (e) => {
  const form = e.target.closest('form[data-form]');
  if (!form) return;
  e.preventDefault();
  const fd = Object.fromEntries(new FormData(form).entries());
  const kind = form.dataset.form;
  if (kind === 'welcome') {
    Object.assign(state.profile, { name: fd.name.trim(), weight: fd.weight.replace(',', '.').trim(), eveningDinner: fd.eveningDinner, batchDay: Number(fd.batchDay), accessCode: fd.accessCode.trim() || state.profile.accessCode });
    state.onboarded = true;
    save({ silent: true });
    ui.view = 'cuadrante';
    location.hash = 'cuadrante';
    render();
    toast('Ahora marca tus turnos de este mes');
  } else if (kind === 'settings') {
    const before = JSON.stringify([state.profile.eveningDinner, state.profile.batchDay, state.profile.offal, state.profile.budget]);
    Object.assign(state.profile, {
      name: fd.name.trim(), weight: fd.weight.replace(',', '.').trim(), height: Number(fd.height) || 164, age: Number(fd.age) || 22,
      gymDays: Number(fd.gymDays) || 0, budget: Number(fd.budget) || 150, eveningDinner: fd.eveningDinner, batchDay: Number(fd.batchDay), offal: fd.offal === '1',
      dislikes: fd.dislikes.trim(), partner: fd.partner.trim(), banter: fd.banter.trim(), accessCode: fd.accessCode.trim(),
    });
    save({ silent: true });
    if (before !== JSON.stringify([state.profile.eveningDinner, state.profile.batchDay, state.profile.offal, state.profile.budget])) {
      const mon = mondayOf(today()); generateWeek(mon);
    }
    toast('Guardado ✓');
  } else if (kind === 'shop-add') {
    if (fd.name?.trim()) { state.shopping.extra.push({ id: uid(), name: fd.name.trim(), qty: '' }); save(); }
  } else if (kind === 'pantry') {
    const loc = fd.loc || 'despensa';
    const g = fd.g != null && fd.g !== '' ? Math.max(0, Number(String(fd.g).replace(',', '.')) || 0) : null;
    if (fd.id) {
      const p = state.pantry.find((x) => x.id === fd.id);
      if (p) { p.loc = loc; if (g != null) p.g = g; if (fd.qty != null) p.qty = fd.qty; }
    } else {
      const ex = fd.f ? state.pantry.find((x) => x.f === fd.f && x.loc === loc && x.g != null) : null;
      if (ex && g != null) ex.g += g;
      else state.pantry.push({ id: uid(), f: fd.f || null, name: fd.name, g, qty: fd.qty || '', loc });
    }
    ui.sheet = null;
    save();
    toast('Guardado en casa ✓');
  }
});

function shopDone() {
  const mon = mondayOf(today());
  const range = shopRange();
  const [from, to] = range === 'this' ? [today(), addDays(mon, 6)] : [addDays(mon, 5), addDays(mon, 13)];
  const groups = shoppingFor(from, to);
  let n = 0;
  for (const g of groups) for (const i of g.items) {
    if (!state.shopping.checked[i.id] || i.missing <= 0) continue;
    const add = i.cond ? null : Math.max(i.missing, i.f.pack ? Math.ceil(i.missing / i.f.pack) * i.f.pack : i.missing);
    const loc = defaultLoc(i.f);
    const ex = state.pantry.find((p) => p.f === i.id && p.loc === loc && p.g != null);
    if (ex && add != null) ex.g += add;
    else state.pantry.push({ id: uid(), f: i.id, name: i.f.n, g: add, qty: i.cond ? 'tengo' : '', loc });
    delete state.shopping.checked[i.id];
    n++;
  }
  state.shopping.extra = state.shopping.extra.filter((x) => { if (state.shopping.checked['x_' + x.id]) { delete state.shopping.checked['x_' + x.id]; n++; return false; } return true; });
  save();
  toast(n ? `${n} cosas guardadas en casa 🧊` : 'Marca primero lo que has comprado');
}

function shareList() {
  const mon = mondayOf(today());
  const range = shopRange();
  const [from, to] = range === 'this' ? [today(), addDays(mon, 6)] : [addDays(mon, 5), addDays(mon, 13)];
  const groups = shoppingFor(from, to);
  const lines = ['🛒 Lista de la compra (Chef Privado)'];
  for (const g of groups) {
    const items = g.items.filter((i) => i.missing > 0 && !state.shopping.checked[i.id]);
    if (!items.length) continue;
    lines.push('', g.aisle.toUpperCase());
    for (const i of items) lines.push(`- ${i.f.n}${i.cond ? '' : `: ${qtyText(i.f, i.missing, { ceil: true })}`}`);
  }
  if (state.shopping.extra.length) { lines.push('', 'OTROS'); state.shopping.extra.forEach((x) => lines.push(`- ${x.name}`)); }
  const text = lines.join('\n');
  if (navigator.share) navigator.share({ text }).catch(() => {});
  else navigator.clipboard?.writeText(text).then(() => toast('Lista copiada'));
}

function exportBackup() {
  const blob = new Blob([exportData()], { type: 'application/json' });
  const file = new File([blob], `chef-privado-${today()}.json`, { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file] }).catch(() => {});
  else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); }
}

function prefill(text) {
  requestAnimationFrame(() => { const t = document.getElementById('chat-input'); if (t) { t.value = text; t.focus(); } });
}

// ───────────────────────── arranque
function boot() {
  const params = new URLSearchParams(location.search);
  if (params.get('code')) {
    state.profile.accessCode = params.get('code');
    save({ silent: true });
    history.replaceState(null, '', location.pathname + location.hash);
  }
  const h = location.hash.replace('#', '');
  if (h) ui.view = h;
  if (state.onboarded) plannedWeekEnsure();
  onChange(render);
  render();
  window.addEventListener('hashchange', () => { const v = location.hash.replace('#', '') || 'hoy'; if (v !== ui.view) { ui.view = v; ui.sheet = null; render(); } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && state.onboarded) { plannedWeekEnsure(); render(); } });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(() => {});
}

export { sendToChef };
boot();
