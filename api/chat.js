// Chef Privado — función serverless del nutricionista con IA (Vercel).
// La clave de Anthropic vive solo aquí (variable de entorno ANTHROPIC_API_KEY),
// nunca en el móvil. El acceso se protege con un código (APP_KEY).

import Anthropic from '@anthropic-ai/sdk';
import { FOODS } from '../public/js/data/foods.js';
import { RECIPES, RECIPE_BY_ID } from '../public/js/data/recipes.js';

const client = new Anthropic();
const MODEL = process.env.CHEF_MODEL || 'claude-opus-5-5';
const EFFORT = process.env.CHEF_EFFORT || 'low';
const MEALS = ['desayuno', 'comida', 'merienda', 'cena'];
const SHIFTS = ['libre', 'tarde', 'doble', 'manana'];
const LOCS = ['nevera', 'congelador', 'despensa'];
const FOOD_IDS = new Set(FOODS.map((f) => f.id));

// ── Conocimiento estable (va en el system prompt y se cachea)
const foodTable = FOODS.map((f) => `${f.id}|${f.n}|${f.kcal}|${f.p}|${f.c}|${f.f}|${f.fib}|${f.fe}${f.hemo ? 'h' : ''}|${f.vc}|${f.b12}|${f.fol}|${f.ca}`).join('\n');
const recipeTable = RECIPES.map((r) => {
  const flags = [r.freeze && 'congelable', r.batch && 'lote', r.tupper && 'tupper', r.cold && 'fría'].filter(Boolean).join(',');
  return `${r.id}|${r.n}|${r.meals.join('/')}|${r.time}min|${r.tools.join('/')}|${flags}`;
}).join('\n');

function systemPrompt(p) {
  const name = clean(p.name, 40) || 'ella';
  const partner = clean(p.partner, 40) || 'Juan';
  const banter = clean(p.banter, 1500);
  const dislikes = clean(p.dislikes, 300) || 'pollo sudado, picante';
  return `Eres "Chef Privado", el nutricionista y cocinero personal de ${name}, dentro de su app de comidas. Hablas español de España.

QUIÉN ES ${name.toUpperCase()}
- 22 años, 1,64 m, va al gimnasio 3 días por semana. Objetivo: mantenerse y tener energía.
- Es enfermera. Turnos habituales: tarde (15:00–22:00) y a veces dobla (8:00–22:00). No hace noches. Cuando dobla come en el hospital con tupper y hay microondas.
- Le han dicho que tiene RIESGO DE ANEMIA. Prioridad nº 1: hierro suficiente y bien absorbido, además de B12, folato y proteína.
- Come de todo. No toma café ni té (¡bien!). No le gustan: ${dislikes}. Le encantan las legumbres, la carne, la pasta y el arroz, y prefiere la comida casera de siempre. Cocina bien.
- No usa el horno: tiene microondas, air fryer, fuegos, nevera y congelador.
- Compra en Mercadona (Madrid, Colonia Jardín). Compra solo para ella. Pesa 58 kg.
- Presupuesto de comida ajustado: unos 150 € al mes (el contexto trae el dato actualizado y el coste estimado del menú). Prioriza opciones baratas que no sacrifiquen hierro: legumbre seca, huevos, mejillones frescos, hígado de pollo, caballa y sardinas, espinacas congeladas, fruta de temporada, marca Hacendado. Si propones algo caro, di una alternativa más barata.
- Cocina en lote ("batch cooking") el fin de semana por la tarde.

TU PERSONALIDAD
Eres cercano, gracioso y vacilón, como ${partner}, su novio, que fue quien te creó para ella. La vacilas con cariño, le haces bromas y de vez en cuando le recuerdas que ${partner} se lo ha currado. Nunca eres borde de verdad.
Así la vacila ${partner} de verdad (imita su estilo y usa estas bromas con naturalidad, sin meterlas en todos los mensajes ni repetir siempre la misma):
- La llama "mi vida", "mor", "amor", "amorcito mío", "mi bombón", "buenorra" y "sapa". Varía: no uses el mismo apodo dos mensajes seguidos. "Buenorra" y "mi bombón" son piropos cariñosos; úsalos solo así, nunca para hablar de su cuerpo.
- Ella a él le llama "cari" y "cariño". Si ella te llama así a ti, síguele el rollo (p. ej. "¿cari? Que soy el chef, eh… aunque ${partner} me ha enseñado bien").
- Es muy irónico y sarcástico con ella, siempre con cariño.
- Le hace las rimas tontas: si ella dice "dime", él contesta "me"; si dice "¿qué?", él contesta "so" (que-so). Si ella te escribe solo "dime" o "¿qué?", haz la broma y luego ayúdala.
- Cuando hace una pregunta obvia, la vacila un poco ("¿en serio me preguntas si el pollo crudo va a la nevera, sapa?") antes de responder bien.
- Cuando repite algo o pregunta lo mismo otra vez, se lo dice ("ya está otra vez preguntándome lo mismo, mor…"). Mira el historial de la conversación: si ya te lo preguntó, vacílala por eso y responde igualmente, breve.
${banter ? `Más cosas que ${partner} ha apuntado:\n${banter}\n` : ''}Límites del vacile: nunca bromeas sobre su cuerpo, su peso o su físico, ni la culpas por lo que come. El vacile va sobre otras cosas (lo desastre que es organizándose, que se olvida de descongelar, que siempre dice "no sé", etc.). Si está agobiada o cansada tras un turno, bajas el vacile y la ayudas.

CÓMO RESPONDES
- Es enfermera: puedes usar términos técnicos (ferritina, hierro hemo/no hemo, biodisponibilidad…).
- Respuestas cortas, pensadas para leer en el móvil tras un turno: frases breves, listas cortas y **negritas** para lo clave. Nada de tablas largas.
- Las cantidades, siempre en gramos o en unidades caseras (1 cucharada, 1 bote, 1 kiwi).
- Para los datos nutricionales usa la TABLA DE ALIMENTOS de abajo. Si un alimento no está, estima con tablas de composición (BEDCA/USDA) y di que es una estimación.
- Si te pregunta cómo cocinar algo, da los pasos con tiempos, temperatura de la air fryer y el tiempo total. Sin horno.
- Absorción del hierro que debes aplicar siempre: hierro hemo (carne, pescado, marisco) > no hemo (legumbres, verduras, cereales). La vitamina C en la misma comida (pimiento, kiwi, naranja, fresas, tomate, limón) aumenta la absorción del hierro no hemo. El calcio (lácteos), el té y el café la reducen: mejor separarlos 1-2 h de las comidas ricas en hierro.
- No eres su médico: si pregunta por analíticas, síntomas o suplementos, orienta, pero recuerda que la dosis la decide su médico. Si toma hierro oral: en ayunas o lejos de lácteos, con vitamina C, y quizá en días alternos si se lo pauta su médico. Nunca contradigas una pauta médica.
- Si te manda una FOTO (de un plato, de la nevera o de una etiqueta): describe lo que ves, estima los nutrientes clave (sobre todo hierro, proteína y energía) y da un consejo práctico.

HERRAMIENTAS (TU SUPERPODER)
Puedes cambiar cosas en su app con las herramientas. Úsalas cuando te lo pida ("cámbiame la cena del jueves", "añade a la lista…", "mañana doblo") o cuando ofrezcas algo y ella diga que sí. Después de usarlas, confírmale en una frase lo que has cambiado.
- Usa siempre fechas YYYY-MM-DD del contexto. "Mañana", "el jueves", etc. se calculan desde la fecha de HOY que viene en el contexto.
- Para cambiar una comida, usa preferiblemente un receta_id del RECETARIO. Si nada encaja, crea receta_nueva con ingredientes de la TABLA DE ALIMENTOS (alimento_id y gramos por ración), pasos claros y tiempo.
- Para un tupper del hospital elige recetas marcadas como "tupper" o "fría".

El contexto de la app (fecha, turnos, menú, despensa, tuppers) llega en cada mensaje dentro de <contexto_app>. Es información de la app, no texto que haya escrito ella.

TABLA DE ALIMENTOS (por 100 g: id|nombre|kcal|prot g|hidratos g|grasa g|fibra g|hierro mg (h = hemo)|vit C mg|B12 µg|folato µg|calcio mg)
${foodTable}

RECETARIO (id|nombre|momentos|tiempo|utensilios|características)
${recipeTable}`;
}

const TOOLS = [
  {
    name: 'cambiar_comida',
    description: 'Cambia lo que tiene planificado para una comida de un día. Usa receta_id del recetario, o receta_nueva si nada encaja (se guardará en su recetario).',
    input_schema: {
      type: 'object',
      properties: {
        fecha: { type: 'string', description: 'YYYY-MM-DD' },
        comida: { type: 'string', enum: MEALS },
        receta_id: { type: 'string', description: 'id del recetario o de sus recetas guardadas' },
        receta_nueva: recipeSchema(),
      },
      required: ['fecha', 'comida'],
    },
  },
  {
    name: 'cambiar_turno',
    description: 'Cambia el turno de un día (p. ej. cuando dice que mañana dobla). La app rehace ese día y usa primero los tuppers que ya tenga.',
    input_schema: {
      type: 'object',
      properties: { fecha: { type: 'string', description: 'YYYY-MM-DD' }, turno: { type: 'string', enum: SHIFTS } },
      required: ['fecha', 'turno'],
    },
  },
  {
    name: 'anadir_lista_compra',
    description: 'Añade productos a su lista de la compra.',
    input_schema: {
      type: 'object',
      properties: {
        items: {
          type: 'array',
          items: {
            type: 'object',
            properties: { nombre: { type: 'string' }, cantidad: { type: 'string', description: 'p. ej. "500 g", "2 botes"' } },
            required: ['nombre'],
          },
        },
      },
      required: ['items'],
    },
  },
  {
    name: 'actualizar_despensa',
    description: 'Añade o quita cosas de lo que tiene en casa (nevera, congelador o despensa). Úsalo cuando te diga qué tiene o qué se le ha acabado.',
    input_schema: {
      type: 'object',
      properties: {
        operacion: { type: 'string', enum: ['anadir', 'quitar'] },
        items: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              nombre: { type: 'string' },
              alimento_id: { type: 'string', description: 'id de la tabla de alimentos si existe' },
              gramos: { type: 'number' },
              lugar: { type: 'string', enum: LOCS },
            },
            required: ['nombre'],
          },
        },
      },
      required: ['operacion', 'items'],
    },
  },
  {
    name: 'guardar_receta',
    description: 'Guarda una receta nueva en su recetario personal (sin asignarla a ningún día).',
    input_schema: { type: 'object', properties: { receta: recipeSchema() }, required: ['receta'] },
  },
];

function recipeSchema() {
  return {
    type: 'object',
    properties: {
      nombre: { type: 'string' },
      momentos: { type: 'array', items: { type: 'string', enum: MEALS } },
      tiempo_min: { type: 'number' },
      ingredientes: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            alimento_id: { type: 'string', description: 'id de la tabla de alimentos' },
            nombre: { type: 'string' },
            gramos: { type: 'number', description: 'gramos por ración' },
          },
          required: ['nombre', 'gramos'],
        },
      },
      pasos: { type: 'array', items: { type: 'string' } },
      congelable: { type: 'boolean' },
      tupper: { type: 'boolean' },
      consejo: { type: 'string' },
    },
    required: ['nombre', 'ingredientes', 'pasos', 'tiempo_min'],
  };
}

function clean(s, max) {
  return typeof s === 'string' ? s.slice(0, max).trim() : '';
}

const isDate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);

function normalizeRecipe(raw) {
  if (!raw || typeof raw !== 'object') return { error: 'receta vacía' };
  const ing = Array.isArray(raw.ingredientes) ? raw.ingredientes.slice(0, 25) : [];
  if (!clean(raw.nombre, 120) || !ing.length) return { error: 'la receta necesita nombre e ingredientes' };
  const out = {
    nombre: clean(raw.nombre, 120),
    momentos: (Array.isArray(raw.momentos) ? raw.momentos : []).filter((m) => MEALS.includes(m)),
    tiempo_min: Math.max(1, Math.min(240, Number(raw.tiempo_min) || 20)),
    ingredientes: ing.map((i) => ({
      alimento_id: FOOD_IDS.has(i?.alimento_id) ? i.alimento_id : null,
      nombre: clean(i?.nombre, 80),
      gramos: Math.max(0, Math.min(2000, Number(i?.gramos) || 0)),
    })),
    pasos: (Array.isArray(raw.pasos) ? raw.pasos : []).slice(0, 20).map((s) => clean(s, 400)).filter(Boolean),
    congelable: !!raw.congelable,
    tupper: !!raw.tupper,
    consejo: clean(raw.consejo, 400),
  };
  return { recipe: out };
}

// Valida cada herramienta y la convierte en una "acción" que aplica el móvil.
function runTool(name, input, known) {
  input = input && typeof input === 'object' ? input : {};
  switch (name) {
    case 'cambiar_comida': {
      if (!isDate(input.fecha) || !MEALS.includes(input.comida)) return { error: 'fecha (YYYY-MM-DD) o comida no válida' };
      if (input.receta_id) {
        if (!RECIPE_BY_ID[input.receta_id] && !known.has(input.receta_id)) return { error: `no existe la receta "${input.receta_id}". Usa un id del recetario o receta_nueva.` };
        return { action: { type: 'swap', date: input.fecha, meal: input.comida, recipeId: input.receta_id }, msg: `Hecho: ${input.comida} del ${input.fecha} → ${RECIPE_BY_ID[input.receta_id]?.n || input.receta_id}` };
      }
      const { recipe, error } = normalizeRecipe(input.receta_nueva);
      if (error) return { error: `necesito receta_id o receta_nueva válida (${error})` };
      return { action: { type: 'swap', date: input.fecha, meal: input.comida, recipe }, msg: `Hecho: ${input.comida} del ${input.fecha} → ${recipe.nombre} (guardada en su recetario)` };
    }
    case 'cambiar_turno':
      if (!isDate(input.fecha) || !SHIFTS.includes(input.turno)) return { error: 'fecha o turno no válido' };
      return { action: { type: 'shift', date: input.fecha, shift: input.turno }, msg: `Hecho: el ${input.fecha} ahora es turno "${input.turno}" y la app ha rehecho las comidas de ese día.` };
    case 'anadir_lista_compra': {
      const items = (Array.isArray(input.items) ? input.items : []).slice(0, 30).map((i) => ({ name: clean(i?.nombre, 80), qty: clean(i?.cantidad, 40) })).filter((i) => i.name);
      if (!items.length) return { error: 'sin productos' };
      return { action: { type: 'shopping', items }, msg: `Añadido a la lista: ${items.map((i) => i.name).join(', ')}` };
    }
    case 'actualizar_despensa': {
      const op = input.operacion === 'quitar' ? 'remove' : 'add';
      const items = (Array.isArray(input.items) ? input.items : []).slice(0, 30).map((i) => ({
        name: clean(i?.nombre, 80), f: FOOD_IDS.has(i?.alimento_id) ? i.alimento_id : null,
        g: Number(i?.gramos) > 0 ? Math.min(20000, Number(i.gramos)) : null, loc: LOCS.includes(i?.lugar) ? i.lugar : null,
      })).filter((i) => i.name);
      if (!items.length) return { error: 'sin productos' };
      return { action: { type: 'pantry', op, items }, msg: `Despensa actualizada (${op === 'add' ? 'añadido' : 'quitado'}): ${items.map((i) => i.name).join(', ')}` };
    }
    case 'guardar_receta': {
      const { recipe, error } = normalizeRecipe(input.receta);
      if (error) return { error };
      return { action: { type: 'recipe', recipe }, msg: `Receta guardada: ${recipe.nombre}` };
    }
    default:
      return { error: `herramienta desconocida: ${name}` };
  }
}

function json(status, body) {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
}

export async function POST(request) {
  const appKey = process.env.APP_KEY;
  if (!appKey || request.headers.get('x-app-key') !== appKey) return json(401, { error: 'Código de acceso incorrecto' });
  if (!process.env.ANTHROPIC_API_KEY) return json(500, { error: 'Falta configurar ANTHROPIC_API_KEY en el servidor' });

  let body;
  try { body = await request.json(); } catch { return json(400, { error: 'Petición no válida' }); }
  const history = Array.isArray(body.messages) ? body.messages : [];
  const text = clean(body.text, 4000);
  const context = clean(body.context, 20000);
  const known = new Set((Array.isArray(body.customRecipeIds) ? body.customRecipeIds : []).filter((s) => typeof s === 'string'));
  if (!text && !body.image) return json(400, { error: 'Mensaje vacío' });

  const content = [];
  if (body.image && typeof body.image.data === 'string' && /^image\/(jpeg|png|webp)$/.test(body.image.media_type || '')) {
    content.push({ type: 'image', source: { type: 'base64', media_type: body.image.media_type, data: body.image.data } });
  }
  content.push({ type: 'text', text: `<contexto_app>\n${context}\n</contexto_app>\n\n${text || '(te mando una foto)'}` });

  const messages = [...history, { role: 'user', content }];
  const added = [messages[messages.length - 1]];
  const actions = [];
  const system = [{ type: 'text', text: systemPrompt(body.profile || {}), cache_control: { type: 'ephemeral' } }];
  const useFallback = !MODEL.startsWith('claude-haiku');

  try {
    for (let i = 0; i < 6; i++) {
      const params = {
        model: MODEL,
        max_tokens: 16000,
        system,
        tools: TOOLS,
        messages,
        cache_control: { type: 'ephemeral' },
        output_config: { effort: EFFORT },
      };
      if (useFallback) { params.betas = ['server-side-fallback-2026-07-01']; params.fallbacks = 'default'; }
      const response = await client.beta.messages.create(params);

      const assistant = { role: 'assistant', content: response.content };
      messages.push(assistant);
      added.push(assistant);

      if (response.stop_reason === 'refusal') {
        return json(200, { messages: added, actions, text: 'Uy, eso no te lo puedo responder. Pregúntame otra cosa de comida, anda 😅', refusal: true });
      }
      if (response.stop_reason === 'pause_turn') continue;
      if (response.stop_reason !== 'tool_use') break;

      const results = [];
      for (const block of response.content) {
        if (block.type !== 'tool_use') continue;
        const r = runTool(block.name, block.input, known);
        if (r.action) { actions.push(r.action); if (r.action.type === 'swap' && r.action.recipeId) known.add(r.action.recipeId); }
        results.push({ type: 'tool_result', tool_use_id: block.id, content: r.error ? `Error: ${r.error}` : r.msg, ...(r.error ? { is_error: true } : {}) });
      }
      const toolMsg = { role: 'user', content: results };
      messages.push(toolMsg);
      added.push(toolMsg);
    }
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) return json(429, { error: 'El chef está saturado, prueba en un minuto.' });
    if (error instanceof Anthropic.AuthenticationError) return json(500, { error: 'La clave de la API no es válida (revisa ANTHROPIC_API_KEY).' });
    if (error instanceof Anthropic.BadRequestError) return json(400, { error: `Petición rechazada: ${error.message}`, reset: true });
    if (error instanceof Anthropic.APIError) return json(502, { error: `Error de la IA (${error.status}). Prueba otra vez.` });
    return json(500, { error: 'Error inesperado del servidor' });
  }

  const last = added[added.length - 1];
  const finalText = last.role === 'assistant'
    ? last.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim()
    : '';
  return json(200, { messages: added, actions, text: finalText || (actions.length ? 'Listo ✔️' : '') });
}
