# Chef Privado

Una app web para el iPhone que se instala en la pantalla de inicio. Hace estas cosas:

- **Menú semanal según los turnos** (tarde 15–22, doble 8–22, mañana o libre), pensado para el riesgo de anemia: casi todas las comidas llevan una fuente de hierro y algo con vitamina C.
- **Batch cooking del finde**: qué cocinar, cuántas raciones, en qué orden y qué va a la nevera y qué al congelador.
- **Aviso a las 22:30** con lo que hay que sacar del congelador y lo que hay que meter en la mochila para el hospital. Sale en la app y se puede añadir al Calendario del iPhone.
- **Botón "Mañana doblo"**: rehace el día siguiente y usa primero los tuppers que ya haya hechos.
- **Lista de la compra para Mercadona** por secciones, que descuenta lo que ya hay en casa y se puede compartir por WhatsApp.
- **Despensa**: nevera, congelador, despensa y tuppers.
- **Recetario** con tiempos, utensilios (sin horno), raciones ajustables y nutrientes por ración.
- **Buscador de alimentos** con nutrientes por 100 g y declaraciones "fuente de" / "alto en" según la normativa de la UE.
- **Chef con IA** (Claude): resuelve dudas, analiza fotos de platos o etiquetas y puede cambiar el menú, la lista y la despensa.

## Cómo está hecha

- `public/`: la app (HTML, CSS y JavaScript sin dependencias). Los datos se guardan en el propio móvil, con copia de seguridad en Ajustes.
- `api/chat.js`: función serverless que habla con la API de Claude. La clave de Anthropic solo vive aquí.
- `api/ics.js`: genera el archivo de calendario con los recordatorios.
- `public/js/data/`: base de alimentos (valores aproximados de BEDCA/USDA) y recetario.

## Publicarla en Vercel (gratis)

1. Sube esta carpeta a un repositorio de GitHub.
2. En vercel.com: **Add New → Project →** importa el repositorio. No hace falta tocar nada más, `vercel.json` ya lo configura.
3. En **Settings → Environment Variables** añade:
   - `ANTHROPIC_API_KEY`: tu clave de console.anthropic.com.
   - `APP_KEY`: un código inventado (p. ej. `lentejas-con-kiwi-2026`). Es lo que protege tu saldo.
   - (Opcional) `CHEF_MODEL`: `claude-opus-5-5` por defecto. Con `claude-sonnet-5-5` cuesta la mitad y con `claude-haiku-5-5` sale casi gratis.
4. Vuelve a desplegar (**Deployments → Redeploy**).
5. Mándale el enlace con el código ya puesto: `https://TU-APP.vercel.app/?code=TU_APP_KEY`
6. Ella lo abre en Safari → Compartir → **Añadir a pantalla de inicio**.

Consejo: en console.anthropic.com pon un **límite de gasto mensual** (Settings → Limits) para que nunca pase de lo que quieras.

## Probar en local

```bash
npm install
APP_KEY=prueba ANTHROPIC_API_KEY=sk-ant-... npm run dev
```

Abre http://localhost:3000/?code=prueba
