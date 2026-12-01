// Recetario de Chef Privado. Pensado para riesgo de anemia: casi todas las comidas y cenas
// llevan una fuente de hierro y algo con vitamina C para absorberlo mejor.
// Cantidades por ración. Sin horno, sin picante y sin "pollo sudado".
//
// meals: en qué momentos encaja · cat: tipo de proteína principal
// time: minutos totales · active: minutos de trabajo real
// tools: olla, sarten, airfryer, micro, ninguno · freeze: se puede congelar
// batch: ideal para cocinar en lote el finde · tupper: aguanta bien recalentada o en fiambrera
// cold: se come fría (no necesita micro) · ing: [idAlimento, gramos por ración, nota]

const R = (o) => ({ tools: [], freeze: false, batch: false, tupper: false, cold: false, ...o });

export const RECIPES = [
  // ════════════ DESAYUNOS ════════════
  R({
    id: 'tostada_jamon_tomate', n: 'Tostadas integrales con tomate, AOVE y jamón + kiwi', meals: ['desayuno'], cat: 'carne_roja',
    time: 5, active: 5, tools: ['ninguno'],
    ing: [['pan_integral', 70], ['tomate', 80], ['aceite', 8], ['jamon', 30], ['kiwi', 75]],
    steps: ['Tuesta el pan.', 'Ralla el tomate encima, un chorrito de aceite y una pizca de sal.', 'Pon el jamón por encima.', 'Kiwi de postre: su vitamina C ayuda a absorber el hierro del pan y del jamón.'],
  }),
  R({
    id: 'avena_cacao_platano', n: 'Porridge de avena con cacao, plátano y pipas de calabaza', meals: ['desayuno', 'merienda'], cat: 'otros',
    time: 5, active: 3, tools: ['micro'], tupper: true,
    ing: [['avena', 50], ['leche', 200], ['cacao', 8], ['platano', 100], ['pipas_calabaza', 10], ['fresas', 80]],
    steps: ['Mezcla avena, leche y cacao en un bol grande.', 'Micro 2 min a máxima potencia, remueve, y 30-60 s más.', 'Plátano en rodajas, fresas y pipas de calabaza por encima.', 'Truco: puedes dejarlo hecho la noche antes en frío (overnight oats) y comértelo tal cual.'],
    tip: 'El cacao puro y las pipas de calabaza son de lo más rico en hierro que hay en el súper.',
  }),
  R({
    id: 'revuelto_espinacas_desayuno', n: 'Huevos revueltos con espinacas y tostada + naranja', meals: ['desayuno', 'cena'], cat: 'huevo',
    time: 10, active: 10, tools: ['sarten'],
    ing: [['huevo', 120], ['espinacas', 60], ['aceite', 5], ['pan_integral', 50], ['naranja', 150]],
    steps: ['Saltea las espinacas 1-2 min en la sartén con unas gotas de aceite.', 'Añade los huevos batidos con sal y remueve a fuego medio-bajo hasta que cuajen jugosos.', 'Sirve con la tostada.', 'Naranja de postre (o en zumo) para absorber mejor el hierro.'],
  }),
  R({
    id: 'yogur_avena_fresas', n: 'Bol de yogur proteico con avena, fresas y nueces', meals: ['desayuno', 'merienda'], cat: 'otros',
    time: 3, active: 3, tools: ['ninguno'], tupper: true, cold: true,
    ing: [['yogur_prot', 240], ['avena', 30], ['fresas', 100], ['nueces', 15], ['miel', 5]],
    steps: ['Pon los yogures en un bol o en un tupper.', 'Añade la avena, las fresas troceadas y las nueces.', 'Un hilo de miel si te apetece.'],
  }),
  R({
    id: 'cereales_hierro', n: 'Copos de maíz enriquecidos con yogur y kiwi', meals: ['desayuno'], cat: 'otros',
    time: 2, active: 2, tools: ['ninguno'], cold: true,
    ing: [['cereales_fe', 40], ['yogur', 125], ['kiwi', 150], ['almendras', 10]],
    steps: ['Cereales en un bol con el yogur.', 'Dos kiwis troceados y unas almendras.', 'Mira la etiqueta: busca cereales que pongan "con hierro" o "enriquecidos".'],
  }),
  R({
    id: 'tostada_hummus_huevo', n: 'Tostada de hummus con huevo a la plancha y pimiento', meals: ['desayuno', 'cena'], cat: 'huevo',
    time: 8, active: 8, tools: ['sarten'],
    ing: [['pan_integral', 70], ['hummus', 40], ['huevo', 60], ['pimiento_rojo', 50], ['aceite', 3], ['mandarina', 140]],
    steps: ['Tuesta el pan y úntalo con hummus.', 'Haz el huevo a la plancha.', 'Pon tiras de pimiento rojo crudo y el huevo por encima.', 'Dos mandarinas de postre.'],
  }),
  R({
    id: 'tortitas_avena_platano', n: 'Tortitas de avena y plátano en sartén', meals: ['desayuno', 'merienda'], cat: 'huevo',
    time: 15, active: 15, tools: ['sarten'],
    ing: [['avena', 50], ['platano', 100], ['huevo', 60], ['leche', 50], ['fresas', 100], ['crema_cacahuete', 10]],
    steps: ['Tritura (o aplasta con un tenedor) plátano, huevo, avena y leche hasta tener una masa.', 'Sartén antiadherente a fuego medio, unas gotas de aceite.', 'Pon cucharadas de masa, 2 min por lado.', 'Sirve con fresas y un poco de crema de cacahuete.'],
  }),
  R({
    id: 'bocata_tortilla_desayuno', n: 'Tostada con tortilla francesa y pavo + zumo de naranja', meals: ['desayuno'], cat: 'huevo',
    time: 7, active: 7, tools: ['sarten'],
    ing: [['pan_integral', 70], ['huevo', 60], ['pavo_fiambre', 30], ['aceite', 3], ['naranja', 300, 'en zumo']],
    steps: ['Haz una tortilla francesa con el huevo.', 'Monta la tostada con la tortilla y el pavo.', 'Exprime dos naranjas.'],
  }),

  // ════════════ MERIENDAS / SNACKS (aguantan en la taquilla) ════════════
  R({
    id: 'snack_orejones_almendras', n: 'Orejones, almendras y una mandarina', meals: ['merienda'], cat: 'otros',
    time: 1, active: 1, tools: ['ninguno'], tupper: true, cold: true,
    ing: [['orejones', 30], ['almendras', 20], ['mandarina', 140]],
    steps: ['Mételo todo en un tupper pequeño o bolsita. Aguanta todo el turno sin nevera.'],
  }),
  R({
    id: 'bocata_jamon_tomate', n: 'Bocadillo integral de jamón y tomate + kiwi', meals: ['merienda'], cat: 'carne_roja',
    time: 4, active: 4, tools: ['ninguno'], tupper: true, cold: true,
    ing: [['pan_integral', 80], ['jamon', 40], ['tomate', 50], ['aceite', 5], ['kiwi', 75]],
    steps: ['Abre el pan, unta tomate rallado y aceite.', 'Mete el jamón.', 'Envuélvelo en papel de aluminio. El kiwi ya viene con envase de fábrica.'],
  }),
  R({
    id: 'tortitas_cacahuete', n: 'Tortitas de arroz con crema de cacahuete y plátano', meals: ['merienda'], cat: 'otros',
    time: 2, active: 2, tools: ['ninguno'], tupper: true, cold: true,
    ing: [['tortitas_arroz', 24], ['crema_cacahuete', 20], ['platano', 120]],
    steps: ['Unta la crema de cacahuete en 3 tortitas.', 'Plátano a rodajas por encima o aparte.'],
  }),
  R({
    id: 'hummus_crudites', n: 'Hummus con palitos de zanahoria y pimiento + pan', meals: ['merienda'], cat: 'legumbre',
    time: 5, active: 5, tools: ['ninguno'], tupper: true, cold: true,
    ing: [['hummus', 80], ['zanahoria', 80], ['pimiento_rojo', 80], ['pan_integral', 30]],
    steps: ['Corta zanahoria y pimiento en palitos.', 'Hummus en un tupper pequeño aparte.', 'Una rebanada de pan para mojar.'],
  }),
  R({
    id: 'choco_mandarinas', n: 'Onzas de chocolate 85%, nueces y mandarinas', meals: ['merienda'], cat: 'otros',
    time: 1, active: 1, tools: ['ninguno'], tupper: true, cold: true,
    ing: [['chocolate_85', 20], ['nueces', 15], ['mandarina', 140]],
    steps: ['Dos onzas, un puñado de nueces y dos mandarinas. Sin más.'],
    tip: 'El chocolate negro 85% tiene bastante hierro. El de leche, casi nada.',
  }),
  R({
    id: 'yogur_kiwi_pipas', n: 'Yogur proteico con kiwi y pipas de calabaza', meals: ['merienda', 'desayuno'], cat: 'otros',
    time: 2, active: 2, tools: ['ninguno'], tupper: true, cold: true,
    ing: [['yogur_prot', 120], ['kiwi', 75], ['pipas_calabaza', 15]],
    steps: ['Yogur, kiwi troceado y pipas. Si lo llevas al hospital, las pipas aparte para que no se ablanden.'],
  }),
  R({
    id: 'wrap_pavo_queso', n: 'Wrap de pavo, queso fresco y canónigos', meals: ['merienda'], cat: 'ave',
    time: 4, active: 4, tools: ['ninguno'], tupper: true, cold: true,
    ing: [['tortilla_trigo', 40], ['pavo_fiambre', 50], ['queso_fresco', 30], ['canonigos', 20], ['mandarina', 70]],
    steps: ['Extiende la tortilla, pon el queso, el pavo y los canónigos.', 'Enrolla apretando y envuelve en papel film.'],
  }),

  // ════════════ COMIDAS Y CENAS · LEGUMBRES ════════════
  R({
    id: 'lentejas_estofadas', n: 'Lentejas estofadas con verduras', meals: ['comida', 'cena'], cat: 'legumbre',
    time: 50, active: 15, tools: ['olla'], freeze: true, batch: true, tupper: true,
    ing: [['lentejas', 80], ['zanahoria', 50], ['pimiento_verde', 40], ['cebolla', 50], ['tomate', 50], ['patata', 60], ['ajo', 3], ['aceite', 8], ['pimenton', 2], ['especias', 0, 'laurel y sal']],
    steps: [
      'Pica la cebolla, el pimiento, el ajo y el tomate; pela la zanahoria y la patata y córtalas en dados.',
      'Sofríe cebolla, pimiento y ajo con el aceite 5 min a fuego medio. Añade el tomate 3 min más.',
      'Fuego fuera, pimentón dulce, remueve 10 segundos (si no, amarga).',
      'Añade las lentejas lavadas, la zanahoria, una hoja de laurel y agua hasta cubrir 3 dedos por encima.',
      'Cuando hierva, fuego suave 25 min. Añade la patata y 15-20 min más, hasta que estén tiernas. Sal al final.',
      'Si vas a congelar, mejor sin patata (se pone harinosa) o cháfala dentro del caldo.',
    ],
    tip: 'Con pimiento y tomate en el guiso, más una naranja o un kiwi de postre, absorbes bastante más hierro de las lentejas.',
  }),
  R({
    id: 'lentejas_chorizo', n: 'Lentejas de la abuela con chorizo', meals: ['comida'], cat: 'legumbre',
    time: 50, active: 15, tools: ['olla'], freeze: true, batch: true, tupper: true,
    ing: [['lentejas', 80], ['chorizo', 25], ['zanahoria', 40], ['pimiento_verde', 30], ['cebolla', 50], ['patata', 60], ['ajo', 3], ['aceite', 5], ['pimenton', 2]],
    steps: [
      'Igual que las lentejas estofadas: sofrito de cebolla, pimiento y ajo con poco aceite.',
      'Añade el chorizo en rodajas finas 1 min para que suelte el sabor.',
      'Pimentón, lentejas, zanahoria, laurel y agua. 25 min a fuego suave, patata y 15-20 min más.',
    ],
    tip: 'Clásico de los domingos. El chorizo da sabor: con 25 g por ración basta.',
  }),
  R({
    id: 'lentejas_expres', n: 'Lentejas exprés salteadas con pimiento y huevo', meals: ['comida', 'cena'], cat: 'legumbre',
    time: 10, active: 10, tools: ['sarten'], tupper: true,
    ing: [['lentejas_bote', 200], ['pimiento_rojo', 80], ['cebolla', 40], ['huevo', 60], ['aceite', 8], ['pimenton', 1], ['espinacas', 40]],
    steps: [
      'Lava y escurre las lentejas de bote.',
      'Sartén con aceite: cebolla y pimiento rojo en tiras, 4 min.',
      'Añade las espinacas y las lentejas con una pizca de pimentón, 3 min removiendo.',
      'Haz un hueco, casca el huevo y tapa 2-3 min (o revuélvelo todo).',
    ],
  }),
  R({
    id: 'ensalada_lentejas', n: 'Ensalada templada de lentejas, canónigos y huevo', meals: ['comida', 'cena'], cat: 'legumbre',
    time: 12, active: 8, tools: ['olla'], tupper: true, cold: true,
    ing: [['lentejas_bote', 200], ['canonigos', 40], ['pimiento_rojo', 60], ['tomate', 80], ['huevo', 60], ['aceite', 10], ['limon', 15]],
    steps: [
      'Cuece el huevo 10 min (o usa uno ya cocido).',
      'Lava y escurre las lentejas.',
      'Mezcla con los canónigos, el pimiento rojo y el tomate picados.',
      'Aliña con aceite, zumo de limón y sal. El huevo en cuartos por encima.',
    ],
    tip: 'El limón y el pimiento crudo aportan mucha vitamina C, la combinación perfecta con las lentejas.',
  }),
  R({
    id: 'garbanzos_espinacas', n: 'Garbanzos con espinacas', meals: ['comida', 'cena'], cat: 'legumbre',
    time: 20, active: 15, tools: ['sarten'], freeze: true, batch: true, tupper: true,
    ing: [['garbanzos_bote', 200], ['espinacas', 120], ['ajo', 5], ['pan', 15], ['aceite', 12], ['pimenton', 2], ['tomate_triturado', 60], ['especias', 0, 'comino']],
    steps: [
      'Dora en el aceite el ajo laminado y el pan en dados; sácalos y májalos con un tenedor (o mortero).',
      'En esa sartén, el tomate triturado 3 min, el pimentón y una pizca de comino.',
      'Añade las espinacas hasta que bajen.',
      'Incorpora los garbanzos escurridos, el majado y un chorrito de agua. 5 min a fuego suave.',
    ],
  }),
  R({
    id: 'potaje_alubias', n: 'Potaje de alubias con verduras', meals: ['comida'], cat: 'legumbre',
    time: 40, active: 15, tools: ['olla'], freeze: true, batch: true, tupper: true,
    ing: [['alubias_bote', 220], ['acelgas', 80], ['zanahoria', 50], ['cebolla', 50], ['pimiento_rojo', 40], ['patata', 60], ['ajo', 3], ['aceite', 8], ['pimenton', 2], ['caldo', 250]],
    steps: [
      'Sofrito de cebolla, pimiento y ajo con el aceite, 6 min.',
      'Pimentón fuera del fuego, después el caldo, la zanahoria y la patata en dados. 15 min.',
      'Añade las acelgas picadas y las alubias escurridas. 10 min más a fuego suave.',
      'Si lo quieres más espeso, chafa unas alubias contra el borde de la olla.',
    ],
  }),
  R({
    id: 'ensalada_garbanzos_atun', n: 'Ensalada de garbanzos con atún y pimiento', meals: ['comida', 'cena'], cat: 'pescado',
    time: 8, active: 8, tools: ['ninguno'], tupper: true, cold: true,
    ing: [['garbanzos_bote', 180], ['atun_lata', 56], ['pimiento_rojo', 70], ['tomate', 100], ['cebolla', 20], ['huevo', 60], ['aceite', 10], ['perejil', 3]],
    steps: [
      'Lava y escurre los garbanzos.',
      'Pica el pimiento rojo, el tomate, un poco de cebolla y el perejil.',
      'Mézclalo todo con el atún escurrido y el huevo cocido.',
      'Aliña con aceite, sal y un chorrito de vinagre o limón. En tupper aguanta 2 días en la nevera.',
    ],
    tip: 'Ideal para los días de doblar: se come fría y no necesitas cola en el micro.',
  }),
  R({
    id: 'cuscus_garbanzos', n: 'Cuscús con verduras y garbanzos', meals: ['comida', 'cena'], cat: 'legumbre',
    time: 15, active: 10, tools: ['sarten', 'micro'], tupper: true, cold: true,
    ing: [['cuscus', 60], ['garbanzos_bote', 120], ['calabacin', 80], ['pimiento_rojo', 60], ['cebolla', 30], ['aceite', 10], ['pasas', 10], ['especias', 0, 'comino, sal']],
    steps: [
      'Pon el cuscús en un bol con el mismo volumen de agua hirviendo con sal. Tapa 5 min y suelta con un tenedor.',
      'Mientras, saltea cebolla, pimiento y calabacín en dados 6-7 min con el aceite y el comino.',
      'Añade los garbanzos 2 min.',
      'Mezcla todo con el cuscús y las pasas. Se come caliente o frío.',
    ],
  }),
  R({
    id: 'chili_ternera', n: 'Chili suave de ternera con alubias (sin picante)', meals: ['comida', 'cena'], cat: 'carne_roja',
    time: 35, active: 15, tools: ['olla'], freeze: true, batch: true, tupper: true,
    ing: [['picada_vacuno', 100], ['alubias_bote', 150], ['tomate_triturado', 120], ['pimiento_rojo', 60], ['cebolla', 50], ['ajo', 3], ['aceite', 5], ['pimenton', 3], ['arroz', 50], ['especias', 0, 'comino, orégano']],
    steps: [
      'Sofríe la cebolla y el pimiento en dados 5 min con el aceite.',
      'Añade la carne picada y deshazla con la cuchara hasta que pierda el color rosa.',
      'Pimentón DULCE, comino y orégano (cero picante), y después el tomate triturado. 15 min a fuego suave.',
      'Añade las alubias escurridas, 5 min más.',
      'Sirve con arroz (cuécelo aparte 15 min o usa un vasito de arroz cocido).',
    ],
    tip: 'La carne de ternera aporta hierro hemo, que además ayuda a absorber el hierro de las alubias.',
  }),

  // ════════════ CARNE ════════════
  R({
    id: 'albondigas_tomate', n: 'Albóndigas de ternera en salsa de tomate', meals: ['comida', 'cena'], cat: 'carne_roja',
    time: 35, active: 20, tools: ['airfryer', 'sarten'], freeze: true, batch: true, tupper: true,
    ing: [['picada_vacuno', 130], ['huevo', 15], ['pan_rallado', 10], ['ajo', 2], ['perejil', 3], ['tomate_triturado', 120], ['cebolla', 40], ['aceite', 6], ['arroz', 50]],
    steps: [
      'Mezcla la carne con el huevo batido, el pan rallado, ajo y perejil picados y sal.',
      'Haz bolitas del tamaño de una nuez.',
      'Air fryer a 190 °C, 10-12 min, agitando a mitad.',
      'Mientras, en una sartén pocha la cebolla 5 min, añade el tomate triturado y 10 min a fuego suave.',
      'Mete las albóndigas en la salsa 5 min. Con arroz o pan.',
      'Para congelar: en tupper ya con la salsa. Aguantan 3 meses.',
    ],
  }),
  R({
    id: 'macarrones_bolonesa', n: 'Macarrones boloñesa con verduras escondidas', meals: ['comida', 'cena'], cat: 'carne_roja',
    time: 30, active: 15, tools: ['olla', 'sarten'], freeze: true, batch: true, tupper: true,
    ing: [['pasta', 80], ['picada_vacuno', 100], ['tomate_triturado', 120], ['zanahoria', 40], ['calabacin', 50], ['cebolla', 40], ['aceite', 6], ['queso_rallado', 10], ['especias', 0, 'orégano']],
    steps: [
      'Ralla la zanahoria y el calabacín (así ni se notan). Pica la cebolla.',
      'Sofríe las verduras 5 min, añade la carne y deshazla 5 min.',
      'Tomate triturado y orégano, 15 min a fuego suave.',
      'Cuece la pasta según el paquete (unos 10 min) y mézclala con la salsa.',
      'Para congelar, mejor la salsa sola y cuecer la pasta el día que la comas (o congélala ya mezclada, aguanta bien).',
    ],
  }),
  R({
    id: 'filete_pimientos_patatas', n: 'Filete de ternera con pimientos y patatas en air fryer', meals: ['comida', 'cena'], cat: 'carne_roja',
    time: 25, active: 10, tools: ['airfryer', 'sarten'],
    ing: [['ternera', 140], ['patata', 180], ['pimiento_rojo', 80], ['pimiento_verde', 60], ['aceite', 10]],
    steps: [
      'Corta la patata en gajos y los pimientos en tiras. Mézclalos con 1 cucharadita de aceite y sal.',
      'Air fryer a 200 °C, 18-20 min, agitando 2 veces.',
      'En los últimos 3 min, sartén muy caliente con unas gotas de aceite: filete 1-2 min por lado. Sal al final.',
    ],
    tip: 'Ternera con pimiento rojo: hierro hemo y vitamina C en el mismo plato.',
  }),
  R({
    id: 'fajitas_ternera', n: 'Fajitas de ternera con pimientos (sin picante)', meals: ['cena', 'comida'], cat: 'carne_roja',
    time: 15, active: 15, tools: ['sarten'], tupper: true,
    ing: [['ternera', 120], ['tortilla_trigo', 80], ['pimiento_rojo', 80], ['pimiento_verde', 40], ['cebolla', 40], ['aceite', 8], ['aguacate', 40], ['pimenton', 1], ['especias', 0, 'comino']],
    steps: [
      'Corta la ternera, los pimientos y la cebolla en tiras.',
      'Sartén muy caliente con el aceite: la carne 2-3 min con sal, pimentón dulce y comino. Sácala.',
      'Saltea las verduras 5 min, devuelve la carne 1 min.',
      'Calienta las tortillas 20 s en el micro y rellénalas con la carne, las verduras y el aguacate.',
    ],
  }),
  R({
    id: 'hamburguesa_casera', n: 'Hamburguesa casera de ternera con ensalada', meals: ['cena', 'comida'], cat: 'carne_roja',
    time: 15, active: 8, tools: ['airfryer'], freeze: true,
    ing: [['picada_vacuno', 130], ['pan_integral', 70], ['tomate', 80], ['lechuga', 40], ['cebolla', 15], ['queso_curado', 15], ['pimiento_rojo', 60]],
    steps: [
      'Forma la hamburguesa con la carne y sal, aplastándola a 1,5 cm. Un hoyito en el centro para que no se abombe.',
      'Air fryer 190 °C, 9-10 min, dándole la vuelta a mitad. El queso encima el último minuto.',
      'Monta con pan integral tostado, tomate, lechuga y cebolla. Pimiento rojo en tiras de acompañamiento.',
      'Puedes congelar las hamburguesas crudas, separadas con papel de horno.',
    ],
  }),
  R({
    id: 'lomo_arroz_pimientos', n: 'Lomo a la plancha con arroz y pimientos asados', meals: ['comida', 'cena'], cat: 'cerdo',
    time: 20, active: 10, tools: ['sarten', 'olla'], tupper: true,
    ing: [['lomo_cerdo', 130], ['arroz', 70], ['pimiento_asado', 100], ['aceite', 8], ['ajo', 3]],
    steps: [
      'Cuece el arroz 15-17 min en agua con sal y escúrrelo.',
      'Calienta los pimientos asados con un ajo laminado en la sartén 3 min y sácalos.',
      'En la misma sartén, el lomo 2 min por lado.',
    ],
  }),
  R({
    id: 'higado_encebollado', n: 'Hígado de ternera encebollado con pimientos', meals: ['comida', 'cena'], cat: 'visceras',
    time: 20, active: 15, tools: ['sarten'],
    ing: [['higado_ternera', 120], ['cebolla', 100], ['pimiento_rojo', 80], ['aceite', 10], ['vino_blanco', 15], ['pan', 40]],
    steps: [
      'Pocha la cebolla en tiras y el pimiento con el aceite, 10 min a fuego medio-bajo.',
      'Sube el fuego, añade el hígado en tiras finas y saltéalo 2-3 min. No te pases o se queda duro.',
      'Un chorrito de vino blanco, 1 min para que se evapore. Sal al final.',
      'Con pan para mojar.',
    ],
    tip: 'Es la bomba de hierro y B12. Con una vez cada 2-3 semanas basta, no lo comas a diario.',
  }),
  R({
    id: 'morcilla_pimientos_huevo', n: 'Morcilla de Burgos con pimientos y huevo', meals: ['cena', 'comida'], cat: 'visceras',
    time: 15, active: 10, tools: ['sarten', 'airfryer'],
    ing: [['morcilla', 70], ['pimiento_rojo', 100], ['pimiento_verde', 50], ['huevo', 60], ['aceite', 5], ['pan', 30]],
    steps: [
      'Pimientos en tiras a la sartén con el aceite, 8 min.',
      'Morcilla en rodajas gruesas a la air fryer 180 °C, 6-7 min (o a la sartén vuelta y vuelta).',
      'Huevo a la plancha. Sirve todo junto.',
    ],
    tip: 'Mucho hierro pero también mucha grasa: un plato ocasional, no de todas las semanas.',
  }),
  R({
    id: 'arroz_pollo_verduras', n: 'Arroz con pollo y verduras', meals: ['comida'], cat: 'ave',
    time: 35, active: 15, tools: ['sarten'], freeze: true, batch: true, tupper: true,
    ing: [['arroz', 70], ['pollo_muslo', 120], ['pimiento_rojo', 60], ['judias_verdes', 50], ['guisantes', 40], ['tomate_triturado', 50], ['ajo', 3], ['aceite', 10], ['pimenton', 2], ['caldo', 220]],
    steps: [
      'Dora el pollo en dados con el aceite y sal, 5 min. Que quede dorado, no cocido en caldo.',
      'Añade el pimiento y las judías verdes troceadas, 4 min.',
      'Ajo, tomate triturado 2 min, pimentón y el arroz 1 min.',
      'Caldo caliente y guisantes. 17-18 min a fuego medio sin remover. 5 min de reposo tapado.',
    ],
  }),
  R({
    id: 'pollo_limon_brocoli', n: 'Pollo al limón con brócoli y boniato en air fryer', meals: ['comida', 'cena'], cat: 'ave',
    time: 25, active: 8, tools: ['airfryer'], tupper: true,
    ing: [['pollo_pechuga', 150], ['brocoli', 120], ['boniato', 150], ['limon', 30], ['aceite', 10], ['ajo', 3], ['especias', 0, 'orégano, sal']],
    steps: [
      'Boniato en dados, a la air fryer con media cucharadita de aceite, 200 °C, 10 min.',
      'Mientras, corta el pollo en dados y mézclalo con zumo de limón, ajo, orégano, sal y el resto del aceite.',
      'Añade el pollo y el brócoli en ramilletes a la cesta. 10-12 min más a 190 °C, agitando a mitad.',
      'Ralladura de limón por encima.',
    ],
  }),
  R({
    id: 'wrap_pollo_aguacate', n: 'Wrap de pollo, aguacate y pimiento', meals: ['comida', 'cena'], cat: 'ave',
    time: 15, active: 15, tools: ['sarten'], tupper: true, cold: true,
    ing: [['pollo_pechuga', 120], ['tortilla_trigo', 80], ['aguacate', 50], ['pimiento_rojo', 60], ['lechuga', 30], ['tomate', 50], ['aceite', 5]],
    steps: [
      'Filetea el pollo y hazlo a la plancha con sal y pimentón dulce, 3-4 min por lado. Córtalo en tiras.',
      'Rellena las tortillas con el pollo, aguacate, pimiento, lechuga y tomate.',
      'Enrolla apretado. Para el tupper, envuelve cada wrap en papel de aluminio.',
    ],
  }),
  R({
    id: 'salteado_pavo_verduras', n: 'Salteado de pavo con verduras y arroz integral', meals: ['comida', 'cena'], cat: 'ave',
    time: 25, active: 12, tools: ['sarten', 'olla'], freeze: true, batch: true, tupper: true,
    ing: [['pavo', 130], ['arroz_integral', 60], ['verduras_salteado', 150], ['pimiento_rojo', 50], ['aceite', 10], ['sesamo', 5], ['curry', 2]],
    steps: [
      'Cuece el arroz integral (unos 25 min; o usa arroz de vasito para ir rápido).',
      'Pavo en tiras, a la sartén muy caliente con el aceite y sal, 4 min. Sácalo.',
      'Saltea las verduras y el pimiento 5-6 min a fuego fuerte.',
      'Devuelve el pavo con una pizca de curry suave y salsa de soja si tienes. Sésamo por encima.',
    ],
  }),
  R({
    id: 'pasta_pesto_pollo', n: 'Pasta integral con pesto de espinacas y pollo', meals: ['comida', 'cena'], cat: 'ave',
    time: 20, active: 12, tools: ['olla', 'sarten'], tupper: true,
    ing: [['pasta_integral', 80], ['pollo_pechuga', 100], ['espinacas', 50], ['nueces', 10], ['queso_rallado', 10], ['aceite', 12], ['ajo', 2], ['limon', 10], ['tomate', 80, 'cherry']],
    steps: [
      'Cuece la pasta según el paquete.',
      'Tritura espinacas crudas, nueces, queso, ajo, aceite, zumo de limón y una pizca de sal (si no tienes batidora, pica todo muy fino).',
      'Pollo en dados a la plancha 6 min.',
      'Mezcla la pasta con el pesto, el pollo y los tomatitos partidos.',
    ],
  }),

  // ════════════ PESCADO Y MARISCO ════════════
  R({
    id: 'merluza_salsa_verde_almejas', n: 'Merluza en salsa verde con almejas', meals: ['comida', 'cena'], cat: 'pescado',
    time: 20, active: 15, tools: ['sarten'],
    ing: [['merluza', 150], ['almejas', 80], ['ajo', 5], ['perejil', 8], ['harina', 5], ['vino_blanco', 30], ['aceite', 10], ['patata', 120], ['caldo', 100]],
    steps: [
      'Deja las almejas en agua con sal 30 min para que suelten la arena (si puedes, antes).',
      'Patata en rodajas finas: micro 5-6 min tapada con un chorrito de agua.',
      'Sartén: aceite con el ajo picado a fuego suave. Añade la harina y remueve 30 s.',
      'Vino blanco, caldo y perejil picado, removiendo hasta que espese un poco.',
      'Mete la merluza con sal y las almejas. Tapa 4-5 min, moviendo la sartén, hasta que se abran las almejas.',
      'Sirve con la patata.',
    ],
    tip: 'Las almejas son de lo más rico en hierro y B12 que existe. El perejil, además, aporta vitamina C.',
  }),
  R({
    id: 'salmon_airfryer', n: 'Salmón en air fryer con espárragos y patata', meals: ['comida', 'cena'], cat: 'pescado',
    time: 20, active: 5, tools: ['airfryer', 'micro'],
    ing: [['salmon', 130], ['esparragos', 100], ['patata', 150], ['limon', 20], ['aceite', 5]],
    steps: [
      'Patata en dados al micro, 5 min tapada.',
      'Pásala a la air fryer con los espárragos y unas gotas de aceite: 200 °C, 6 min.',
      'Añade el salmón con sal: 8-10 min más a 190 °C.',
      'Limón exprimido por encima.',
    ],
  }),
  R({
    id: 'pasta_sardinas', n: 'Pasta integral con sardinas, tomate y espinacas', meals: ['comida', 'cena'], cat: 'pescado',
    time: 15, active: 10, tools: ['olla', 'sarten'], tupper: true,
    ing: [['pasta_integral', 80], ['sardinas_lata', 85], ['tomate_triturado', 100], ['espinacas', 50], ['ajo', 3], ['aceite', 5], ['limon', 10]],
    steps: [
      'Cuece la pasta.',
      'En la sartén, ajo laminado con un poco del aceite de la lata, 1 min.',
      'Tomate triturado 5 min, espinacas hasta que bajen.',
      'Sardinas en trozos, 1 min sin remover mucho. Mézclalo con la pasta y unas gotas de limón.',
    ],
    tip: 'Las sardinas en lata con espina aportan hierro, B12, omega-3 y mucho calcio.',
  }),
  R({
    id: 'caballa_ensalada', n: 'Caballa en air fryer con ensalada de tomate y pimiento', meals: ['cena', 'comida'], cat: 'pescado',
    time: 15, active: 5, tools: ['airfryer'],
    ing: [['caballa', 140], ['tomate', 150], ['pimiento_rojo', 80], ['cebolla', 20], ['aceite', 8], ['pan_integral', 40]],
    steps: [
      'Caballa con sal y unas gotas de aceite: air fryer 200 °C, 8-10 min, piel hacia arriba.',
      'Ensalada de tomate, pimiento rojo y cebolla con aceite y sal.',
      'Con una rebanada de pan.',
    ],
  }),
  R({
    id: 'arroz_mejillones', n: 'Arroz caldoso con mejillones y calamar', meals: ['comida'], cat: 'pescado',
    time: 35, active: 15, tools: ['sarten'], tupper: true,
    ing: [['arroz', 70], ['mejillones', 150], ['calamar', 70], ['pimiento_rojo', 50], ['tomate_triturado', 60], ['cebolla', 40], ['ajo', 3], ['aceite', 10], ['pimenton', 2], ['caldo', 350]],
    steps: [
      'Abre los mejillones en una olla tapada con un dedo de agua, 3-4 min. Guarda el agua colada.',
      'Sofríe la cebolla, el pimiento y el ajo 5 min; añade el calamar 3 min.',
      'Tomate 2 min, pimentón, arroz 1 min.',
      'Caldo más el agua de los mejillones. 17 min a fuego medio. Los mejillones (sin concha) al final.',
    ],
  }),
  R({
    id: 'revuelto_gambas_esparragos', n: 'Revuelto de gambas, espárragos y espinacas', meals: ['cena'], cat: 'pescado',
    time: 12, active: 12, tools: ['sarten'],
    ing: [['huevo', 120], ['gambas', 80], ['esparragos', 80], ['espinacas', 40], ['aceite', 8], ['ajo', 3], ['pan_integral', 40]],
    steps: [
      'Saltea el ajo y los espárragos en trozos 4 min.',
      'Gambas 2 min, espinacas 1 min.',
      'Huevos batidos con sal, a fuego bajo, removiendo hasta que cuajen jugosos.',
    ],
  }),
  R({
    id: 'tosta_berberechos', n: 'Ensalada de canónigos con berberechos, tomate y huevo', meals: ['cena'], cat: 'pescado',
    time: 8, active: 8, tools: ['ninguno'], cold: true, tupper: true,
    ing: [['berberechos', 63], ['canonigos', 50], ['tomate', 120], ['pimiento_rojo', 50], ['huevo', 60], ['aceite', 10], ['limon', 10], ['pan_integral', 40]],
    steps: [
      'Canónigos, tomate y pimiento rojo picados en un bol.',
      'Añade los berberechos escurridos y el huevo cocido en cuartos.',
      'Aliña con aceite, limón y sal. Con pan.',
    ],
    tip: 'Una lata de berberechos tiene un montón de hierro. Una cena de 8 minutos a nivel de nutricionista.',
  }),

  // ════════════ HUEVO Y VERDURA ════════════
  R({
    id: 'tortilla_espinacas_queso', n: 'Tortilla de espinacas y queso con ensalada', meals: ['cena'], cat: 'huevo',
    time: 12, active: 12, tools: ['sarten'], tupper: true,
    ing: [['huevo', 120], ['espinacas', 80], ['queso_fresco', 30], ['tomate', 120], ['pimiento_rojo', 40], ['aceite', 8], ['pan_integral', 35]],
    steps: [
      'Saltea las espinacas 2 min.',
      'Bate los huevos con sal, mezcla con las espinacas y el queso en dados.',
      'Sartén pequeña a fuego medio-bajo, 3 min, dale la vuelta con un plato, 2 min.',
      'Ensalada de tomate y pimiento.',
    ],
  }),
  R({
    id: 'pisto_huevo', n: 'Pisto con huevo', meals: ['cena', 'comida'], cat: 'huevo',
    time: 35, active: 15, tools: ['sarten'], freeze: true, batch: true, tupper: true,
    ing: [['calabacin', 120], ['berenjena', 80], ['pimiento_rojo', 80], ['pimiento_verde', 50], ['cebolla', 60], ['tomate_triturado', 120], ['aceite', 12], ['huevo', 60], ['pan_integral', 40]],
    steps: [
      'Pica todas las verduras en dados pequeños.',
      'Pocha cebolla y pimientos 8 min con el aceite.',
      'Calabacín y berenjena 10 min a fuego medio.',
      'Tomate triturado y sal, 10 min a fuego suave.',
      'Huevo frito o a la plancha por encima al servir. (Congela el pisto sin el huevo.)',
    ],
  }),
  R({
    id: 'crema_calabacin_tortilla', n: 'Crema de calabacín + tortilla francesa con jamón', meals: ['cena'], cat: 'huevo',
    time: 25, active: 10, tools: ['olla', 'sarten'], freeze: true, tupper: true,
    ing: [['calabacin', 250], ['cebolla', 40], ['patata', 50], ['queso_batido', 50], ['aceite', 8], ['huevo', 60], ['jamon', 20], ['pan_integral', 35]],
    steps: [
      'Calabacín, cebolla y patata troceados en la olla, cubiertos de agua justo con sal. 15 min.',
      'Quita parte del agua, añade el queso batido y tritura.',
      'Tortilla francesa con el jamón picado.',
      'Congela solo la crema.',
    ],
  }),
  R({
    id: 'quinoa_edamame', n: 'Quinoa salteada con edamame, pimiento y huevo', meals: ['comida', 'cena'], cat: 'legumbre',
    time: 20, active: 10, tools: ['olla', 'sarten'], tupper: true, cold: true,
    ing: [['quinoa', 60], ['edamame', 80], ['pimiento_rojo', 70], ['zanahoria', 40], ['huevo', 60], ['aceite', 10], ['sesamo', 5]],
    steps: [
      'Lava la quinoa y cuécela 12-14 min en el doble de agua con sal.',
      'Saltea pimiento y zanahoria en tiras 4 min, añade el edamame 3 min.',
      'Haz un revuelto rápido con el huevo en la misma sartén.',
      'Mezcla todo con la quinoa y el sésamo.',
    ],
  }),
  R({
    id: 'tofu_salteado', n: 'Tofu crujiente salteado con brócoli y arroz', meals: ['cena', 'comida'], cat: 'legumbre',
    time: 25, active: 12, tools: ['airfryer', 'sarten'], tupper: true,
    ing: [['tofu', 150], ['brocoli', 120], ['pimiento_rojo', 50], ['arroz', 60], ['aceite', 10], ['sesamo', 5]],
    steps: [
      'Escurre el tofu y córtalo en dados. Air fryer 200 °C, 12 min con unas gotas de aceite.',
      'Cuece el arroz 15 min.',
      'Saltea el brócoli y el pimiento 6 min. Añade el tofu y salsa de soja si tienes.',
    ],
  }),
  R({
    id: 'sopa_cocido_rapida', n: 'Sopa de cocido rápida con garbanzos y pollo', meals: ['cena', 'comida'], cat: 'legumbre',
    time: 30, active: 10, tools: ['olla'], freeze: true, batch: true, tupper: true,
    ing: [['caldo', 350], ['garbanzos_bote', 120], ['pollo_pechuga', 70], ['fideos', 25], ['zanahoria', 50], ['jamon', 15], ['espinacas', 40], ['perejil', 3]],
    steps: [
      'Pon el caldo a hervir con la zanahoria en rodajas y la pechuga entera, 12 min.',
      'Saca el pollo, desmígalo y vuelve a meterlo.',
      'Añade los fideos, los garbanzos, el jamón picado y las espinacas. 5 min.',
      'Perejil picado al final.',
    ],
  }),
];

export const RECIPE_BY_ID = Object.fromEntries(RECIPES.map((r) => [r.id, r]));
