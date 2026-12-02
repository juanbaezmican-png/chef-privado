// Estado de la app, guardado en el propio iPhone (localStorage).
// En una app añadida a la pantalla de inicio, iOS conserva estos datos.
// Hay copia de seguridad exportable en Ajustes.

const KEY = 'chefprivado.v1';

const defaults = () => ({
  version: 1,
  onboarded: false,
  profile: {
    name: '',
    partner: 'Juan',
    weight: '58',
    height: 164,
    age: 22,
    gymDays: 3,
    eveningDinner: 'hospital', // en turno de tarde: 'hospital' (tupper) o 'casa' (al llegar)
    batchDay: 0, // 0 domingo, 6 sábado
    offal: false, // incluir hígado/morcilla en el menú
    dislikes: 'pollo sudado, picante',
    banter: '',
    budget: 150, // € al mes en comida
    accessCode: '',
  },
  shifts: {}, // 'YYYY-MM-DD' -> 'libre' | 'tarde' | 'doble' | 'manana'
  plan: {}, // 'YYYY-MM-DD' -> { shift, meals: { desayuno, comida, merienda, cena } }
  batches: [], // { id, date, items: [{ r, portions }], done }
  tuppers: [], // { id, r, portions, loc: 'nevera' | 'congelador', since }
  pantry: [], // { id, f?: foodId, name, g?, qty?, loc: 'nevera' | 'congelador' | 'despensa' }
  shopping: { checked: {}, extra: [] }, // extra: { id, name, qty }
  customRecipes: [],
  chat: { messages: [], display: [] },
  favorites: [],
});

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaults();
    const parsed = JSON.parse(raw);
    const d = defaults();
    return { ...d, ...parsed, profile: { ...d.profile, ...(parsed.profile || {}) }, shopping: { ...d.shopping, ...(parsed.shopping || {}) }, chat: { ...d.chat, ...(parsed.chat || {}) } };
  } catch {
    return defaults();
  }
}

export const state = load();

const listeners = new Set();
export function onChange(fn) { listeners.add(fn); }

export function save({ silent = false } = {}) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    // Si el almacenamiento se llena (fotos en el chat), recortamos el historial del chat.
    state.chat.messages = [];
    state.chat.display = state.chat.display.slice(-20);
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  }
  if (!silent) listeners.forEach((fn) => fn());
}

export function exportData() {
  return JSON.stringify(state);
}

export function importData(json) {
  const parsed = JSON.parse(json);
  if (!parsed || typeof parsed !== 'object' || !parsed.profile) throw new Error('Archivo no válido');
  Object.keys(state).forEach((k) => delete state[k]);
  Object.assign(state, defaults(), parsed);
  save();
}

export function uid() {
  return Math.random().toString(36).slice(2, 10);
}

// ── Fechas (hora local del móvil)
export function dkey(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
export function parseKey(k) {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
}
export function addDays(k, n) {
  const d = parseKey(k);
  d.setDate(d.getDate() + n);
  return dkey(d);
}
export function today() { return dkey(new Date()); }
export function mondayOf(k) {
  const d = parseKey(k);
  const dow = (d.getDay() + 6) % 7; // lunes = 0
  d.setDate(d.getDate() - dow);
  return dkey(d);
}
const DOW = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MON = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
export function dowName(k) { return DOW[parseKey(k).getDay()]; }
export function prettyDate(k) {
  const d = parseKey(k);
  return `${DOW[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}`;
}
export function shortDate(k) {
  const d = parseKey(k);
  return `${d.getDate()} ${MON[d.getMonth()]}`;
}
