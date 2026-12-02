// Chat con el Chef (IA). El historial se guarda en el móvil y se reenvía tal cual
// en cada mensaje (solo se va añadiendo, nunca se edita).
import { state, save, uid, today, addDays, prettyDate } from './store.js';
import { FOOD_BY_ID } from './data/foods.js';
import { getRecipe, dayNutrients, targets, fmt, dayCost } from './nutrition.js';
import { weeklyBudget } from './data/prices.js';
import { MEALS, SHIFTS, swapMeal, setShift, replanDay, defaultLoc } from './planner.js';
import { esc, toast, render, ui } from './app.js';

const MAX_HISTORY_CHARS = 1_200_000;
let busy = false;
let pendingImage = null; // { media_type, data, thumb }

const SUGGESTIONS = [
  '¿Qué ceno hoy con lo que tengo en casa?',
  'Mañana doblo, ¿qué me llevo?',
  'Cámbiame la cena de mañana por algo más rápido',
  '¿Cómo subo la ferritina con la comida?',
  'Dame una merienda con hierro para el hospital',
];

function md(text) {
  const lines = esc(text).split('\n');
  let html = '';
  let inList = false;
  for (const raw of lines) {
    const line = raw.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[\s(])\*(?!\s)(.+?)\*(?=[\s).,!?]|$)/g, '$1<i>$2</i>');
    const li = line.match(/^\s*(?:[-•*]|\d+[.)])\s+(.*)$/);
    if (li) {
      if (!inList) { html += '<ul>'; inList = true; }
      html += `<li>${li[1]}</li>`;
      continue;
    }
    if (inList) { html += '</ul>'; inList = false; }
    if (line.trim() === '') continue;
    const h = line.match(/^#{1,4}\s+(.*)$/);
    html += h ? `<p><b>${h[1]}</b></p>` : `<p>${line}</p>`;
  }
  if (inList) html += '</ul>';
  return html;
}

export function renderChat() {
  const msgs = state.chat.display;
  const name = state.profile.name || 'chef';
  return `<section class="view band-white chat-view">
    <header class="topbar">
      <span class="logo" aria-hidden="true">C</span>
      <div class="grow"><span class="chip f-violet">Chef Privado · IA</span></div>
      <button class="iconbtn" data-act="menu" aria-label="Más opciones">+</button>
    </header>
    ${msgs.length ? '' : `<div class="card f-violet mt8">
      <p class="label">Tu nutricionista con IA</p>
      <p class="display sm mt8">¿Qué pasa, ${esc(name)}?</p>
      <p class="mt12">Pregúntame lo que quieras de comida: qué tiene hierro, cómo se cocina algo, qué hago con lo que hay en la nevera… Puedo cambiarte el menú, la lista y la despensa. Y mándame fotos de platos o etiquetas.</p>
    </div>`}
    <div class="chat-log mt16" id="chat-log">
      ${msgs.map((m) => `<div class="msg ${m.role === 'user' ? 'user' : 'bot'} ${m.err ? 'err' : ''}">
        ${m.img ? `<img src="${m.img}" alt="Foto enviada">` : ''}${m.role === 'user' ? `<p>${esc(m.text).replace(/\n/g, '<br>')}</p>` : md(m.text)}
        ${m.acts?.length ? `<div class="acts">${m.acts.map((a) => `<span class="chip f-mint">✓ ${esc(a)}</span>`).join('')}</div>` : ''}
      </div>`).join('')}
      ${busy ? '<div class="msg bot"><span class="typing" aria-label="El chef está escribiendo"><i></i><i></i><i></i></span></div>' : ''}
      ${!busy && msgs.length < 2 ? `<div class="seg mt8">${SUGGESTIONS.map((s) => `<button class="chip" data-chat-suggest="${esc(s)}">${esc(s)}</button>`).join('')}</div>` : ''}
    </div>
    <form class="composer" id="composer">
      ${pendingImage ? `<div class="preview"><img src="${pendingImage.thumb}" alt=""><span>Foto lista</span><button type="button" class="btn sm" id="img-x" aria-label="Quitar foto">✕</button></div>` : ''}
      <label class="iconbtn" style="font-size:19px" aria-label="Añadir foto">📷<input type="file" accept="image/*" id="img-in" class="hide"></label>
      <textarea id="chat-input" rows="1" placeholder="Pregúntale al chef…" ${busy ? 'disabled' : ''}></textarea>
      <button class="iconbtn" style="background:var(--carbon);color:var(--paper)" type="submit" ${busy ? 'disabled' : ''} aria-label="Enviar">↑</button>
    </form>
  </section>`;
}

export function bindChat() {
  const form = document.getElementById('composer');
  const input = document.getElementById('chat-input');
  if (!form || !input) return;
  const grow = () => { input.style.height = 'auto'; input.style.height = Math.min(120, input.scrollHeight) + 'px'; };
  input.addEventListener('input', grow);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && window.matchMedia('(hover: hover)').matches) { e.preventDefault(); form.requestSubmit(); }
  });
  form.addEventListener('submit', (e) => { e.preventDefault(); const t = input.value.trim(); if (t || pendingImage) sendToChef(t); });
  document.querySelectorAll('[data-chat-suggest]').forEach((b) => b.addEventListener('click', () => sendToChef(b.dataset.chatSuggest)));
  document.getElementById('img-in')?.addEventListener('change', async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try { pendingImage = await resizeImage(f); render(); } catch { toast('No he podido leer esa foto'); }
  });
  document.getElementById('img-x')?.addEventListener('click', () => { pendingImage = null; render(); });
}

function resizeImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = (max) => Math.min(1, max / Math.max(img.width, img.height));
      const draw = (max, q) => {
        const s = scale(max);
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        return c.toDataURL('image/jpeg', q);
      };
      const full = draw(1024, 0.78);
      const thumb = draw(240, 0.6);
      URL.revokeObjectURL(url);
      resolve({ media_type: 'image/jpeg', data: full.split(',')[1], thumb });
    };
    img.onerror = reject;
    img.src = url;
  });
}

// Contexto de la app que acompaña a cada mensaje
function weekCostEst() {
  let c = 0;
  for (let i = 0; i < 8; i++) c += dayCost(state.plan[addDays(today(), i)]);
  return c * 7 / 8;
}

function buildContext() {
  const k = today();
  const now = new Date();
  const lines = [];
  lines.push(`HOY: ${k} (${prettyDate(k)}), son las ${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}.`);
  const p = state.profile;
  const T = targets();
  lines.push(`Perfil: ${p.weight ? `${p.weight} kg` : 'peso desconocido (estimado 58 kg)'}, ${p.height} cm, ${p.age} años, gimnasio ${p.gymDays} días/semana. Cena en turno de tarde: ${p.eveningDinner === 'casa' ? 'en casa al llegar' : 'tupper en el hospital'}. Vísceras en el menú: ${p.offal ? 'sí' : 'no'}. Presupuesto de comida: ${p.budget || 150} €/mes (≈ ${Math.round(weeklyBudget(p.budget))} €/semana); coste estimado del menú de estos 8 días: ${Math.round(weekCostEst())} €.`);
  lines.push(`Objetivos diarios: ${T.kcal} kcal, ${T.p} g proteína, ${T.fe} mg hierro, ${T.vc} mg vit C, ${T.b12} µg B12, ${T.fol} µg folato, ${T.ca} mg calcio.`);
  lines.push('', 'MENÚ Y TURNOS (próximos 8 días):');
  for (let i = 0; i < 8; i++) {
    const kk = addDays(k, i);
    const d = state.plan[kk];
    const shift = d?.shift || state.shifts[kk] || 'libre';
    lines.push(`${kk} ${prettyDate(kk)} · turno ${SHIFTS[shift].label} (${SHIFTS[shift].hours})`);
    if (!d) { lines.push('  sin planificar'); continue; }
    for (const m of MEALS) {
      const meal = d.meals[m];
      if (!meal) continue;
      const r = getRecipe(meal.r);
      const src = { batch: 'tupper del lote', tupper: 'tupper ya hecho', prep: 'preparar antes', fresh: 'cocinar' }[meal.src] || meal.src;
      lines.push(`  ${m}: ${r?.n || meal.r} [${meal.r}] (${src}${meal.fruit ? `, postre ${FOOD_BY_ID[meal.fruit[0]]?.n}` : ''})${meal.done ? ' ✓ hecha' : ''}`);
    }
    if (i === 0) { const n = dayNutrients(d); lines.push(`  Total planificado hoy: ${Math.round(n.kcal)} kcal, ${Math.round(n.p)} g prot, ${fmt('fe', n.fe)} mg hierro, ${Math.round(n.vc)} mg vit C`); }
  }
  lines.push('', 'TUPPERS HECHOS:', state.tuppers.length ? state.tuppers.map((t) => `- ${getRecipe(t.r)?.n || t.r} [${t.r}] ×${t.portions} en ${t.loc}`).join('\n') : '- ninguno');
  lines.push('', 'EN CASA:');
  if (!state.pantry.length) lines.push('- no ha apuntado nada (puede que tenga cosas igualmente)');
  for (const loc of ['nevera', 'congelador', 'despensa']) {
    const items = state.pantry.filter((x) => x.loc === loc);
    if (items.length) lines.push(`${loc}: ${items.map((x) => `${x.name}${x.g != null ? ` ${x.g} g` : x.qty ? ` (${x.qty})` : ''}`).join(', ')}`);
  }
  if (state.shopping.extra.length) lines.push('', `En su lista de la compra extra: ${state.shopping.extra.map((x) => x.name).join(', ')}`);
  if (state.customRecipes.length) lines.push('', 'SUS RECETAS GUARDADAS:', state.customRecipes.map((r) => `- ${r.id}|${r.n}|${r.time} min`).join('\n'));
  return lines.join('\n');
}

function customRecipeFrom(rec, meal) {
  const ing = [];
  const extraIng = [];
  for (const i of rec.ingredientes) {
    if (i.alimento_id && FOOD_BY_ID[i.alimento_id]) ing.push([i.alimento_id, i.gramos]);
    else extraIng.push({ name: i.nombre, g: i.gramos });
  }
  const r = {
    id: 'c_' + uid(), n: rec.nombre, custom: true,
    meals: rec.momentos?.length ? rec.momentos : meal ? [meal] : ['comida', 'cena'],
    cat: 'otros', time: rec.tiempo_min, active: rec.tiempo_min, tools: [],
    freeze: rec.congelable, batch: false, tupper: rec.tupper, cold: false,
    ing, extraIng, steps: rec.pasos, tip: rec.consejo || '',
  };
  state.customRecipes.push(r);
  return r;
}

function applyActions(actions) {
  const labels = [];
  for (const a of actions) {
    try {
      if (a.type === 'swap') {
        let id = a.recipeId;
        if (a.recipe) id = customRecipeFrom(a.recipe, a.meal).id;
        if (!state.plan[a.date]) replanDay(a.date);
        swapMeal(a.date, a.meal, id);
        labels.push(`${a.meal} del ${prettyDate(a.date)}: ${getRecipe(id)?.n}`);
      } else if (a.type === 'shift') {
        setShift(a.date, a.shift);
        if (!state.plan[a.date]) replanDay(a.date);
        labels.push(`${prettyDate(a.date)}: turno ${SHIFTS[a.shift].label}`);
      } else if (a.type === 'shopping') {
        for (const it of a.items) state.shopping.extra.push({ id: uid(), name: it.name, qty: it.qty || '' });
        labels.push(`A la lista: ${a.items.map((i) => i.name).join(', ')}`);
      } else if (a.type === 'pantry') {
        for (const it of a.items) {
          if (a.op === 'add') {
            const f = it.f ? FOOD_BY_ID[it.f] : null;
            state.pantry.push({ id: uid(), f: it.f, name: f?.n || it.name, g: it.g, qty: it.g ? '' : 'tengo', loc: it.loc || defaultLoc(f) });
          } else {
            const low = it.name.toLowerCase();
            state.pantry = state.pantry.filter((p) => !((it.f && p.f === it.f) || p.name.toLowerCase().includes(low)));
          }
        }
        labels.push(`Casa: ${a.op === 'add' ? '+' : '−'} ${a.items.map((i) => i.name).join(', ')}`);
      } else if (a.type === 'recipe') {
        const r = customRecipeFrom(a.recipe);
        labels.push(`Receta guardada: ${r.n}`);
      }
    } catch (e) {
      console.error(e);
    }
  }
  return labels;
}

export async function sendToChef(text) {
  if (busy) return;
  const code = state.profile.accessCode;
  const img = pendingImage;
  pendingImage = null;
  state.chat.display.push({ role: 'user', text: text || '📷', img: img?.thumb });
  if (!code) {
    state.chat.display.push({ role: 'bot', text: 'Me falta el **código de acceso**. Pídeselo a tu novio y ponlo en Ajustes (botón +).', err: true });
    save();
    return;
  }
  busy = true;
  save();
  if (JSON.stringify(state.chat.messages).length > MAX_HISTORY_CHARS) state.chat.messages = [];
  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-app-key': code },
      body: JSON.stringify({
        messages: state.chat.messages,
        text,
        image: img ? { media_type: img.media_type, data: img.data } : null,
        context: buildContext(),
        profile: { name: state.profile.name, partner: state.profile.partner, banter: state.profile.banter, dislikes: state.profile.dislikes },
        customRecipeIds: state.customRecipes.map((r) => r.id),
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (data.reset) state.chat.messages = [];
      throw new Error(data.error || `Error ${res.status}`);
    }
    state.chat.messages.push(...data.messages);
    const labels = applyActions(data.actions || []);
    state.chat.display.push({ role: 'bot', text: data.text || '…', acts: labels });
  } catch (e) {
    state.chat.display.push({ role: 'bot', text: `Ups: ${e.message || 'sin conexión'}. ¿Lo intentas otra vez?`, err: true });
  } finally {
    busy = false;
    if (state.chat.display.length > 120) state.chat.display = state.chat.display.slice(-100);
    save();
    if (ui.view === 'chef') requestAnimationFrame(() => window.scrollTo(0, document.body.scrollHeight));
  }
}
