// Base de alimentos de Chef Privado.
// Valores por 100 g de porción comestible, en crudo salvo que el nombre diga otra cosa.
// Valores aproximados a partir de tablas de composición (BEDCA / USDA FoodData Central)
// y etiquetado típico de productos de supermercado. Redondeados.
//
// kcal; p = proteína (g); c = hidratos disponibles (g); f = grasa (g); fib = fibra (g)
// fe = hierro (mg); hemo = true si el hierro es mayoritariamente hemo (mejor absorción)
// vc = vitamina C (mg); b12 = vitamina B12 (µg); fol = folato (µg); ca = calcio (mg)
// aisle = sección del súper; unit = [nombre, gramos] para mostrar unidades; pack = tamaño típico de envase (g)
// cond = condimento (no se pesa en la lista de la compra)

export const AISLES = [
  'Fruta y verdura', 'Carne', 'Pescado y marisco', 'Huevos y lácteos', 'Panadería y cereales',
  'Legumbres, arroz y pasta', 'Conservas y botes', 'Frutos secos y semillas', 'Congelados',
  'Aceite, especias y salsas', 'Otros',
];

const F = (id, n, aisle, v, extra = {}) => ({ id, n, aisle, ...v, ...extra });

export const FOODS = [
  // ── Legumbres
  F('lentejas', 'Lentejas pardinas (secas)', 'Legumbres, arroz y pasta', { kcal: 315, p: 24, c: 49, f: 1.5, fib: 11, fe: 7.1, vc: 2, b12: 0, fol: 180, ca: 55 }, { pack: 1000 }),
  F('lentejas_bote', 'Lentejas cocidas (bote)', 'Conservas y botes', { kcal: 92, p: 7, c: 12, f: 0.5, fib: 4.5, fe: 2.2, vc: 1, b12: 0, fol: 50, ca: 20 }, { pack: 400, unit: ['bote escurrido', 270] }),
  F('garbanzos', 'Garbanzos (secos)', 'Legumbres, arroz y pasta', { kcal: 340, p: 20, c: 50, f: 5.5, fib: 15, fe: 6.2, vc: 4, b12: 0, fol: 180, ca: 115 }, { pack: 1000 }),
  F('garbanzos_bote', 'Garbanzos cocidos (bote)', 'Conservas y botes', { kcal: 115, p: 7, c: 14, f: 2.5, fib: 5.5, fe: 1.8, vc: 1, b12: 0, fol: 55, ca: 40 }, { pack: 400, unit: ['bote escurrido', 250] }),
  F('alubias', 'Alubias blancas (secas)', 'Legumbres, arroz y pasta', { kcal: 300, p: 21, c: 45, f: 1.5, fib: 17, fe: 6.5, vc: 2, b12: 0, fol: 280, ca: 130 }, { pack: 1000 }),
  F('alubias_bote', 'Alubias cocidas (bote)', 'Conservas y botes', { kcal: 90, p: 6.5, c: 12, f: 0.5, fib: 6, fe: 2, vc: 1, b12: 0, fol: 60, ca: 45 }, { pack: 400, unit: ['bote escurrido', 250] }),
  F('edamame', 'Edamame (congelado)', 'Congelados', { kcal: 120, p: 11, c: 9, f: 5, fib: 5, fe: 2.3, vc: 6, b12: 0, fol: 300, ca: 63 }, { pack: 400 }),
  F('soja_text', 'Soja texturizada', 'Legumbres, arroz y pasta', { kcal: 330, p: 50, c: 18, f: 1, fib: 18, fe: 9, vc: 0, b12: 0, fol: 300, ca: 240 }, { pack: 200 }),
  F('tofu', 'Tofu firme', 'Huevos y lácteos', { kcal: 120, p: 12.5, c: 1.5, f: 7, fib: 1, fe: 2.7, vc: 0, b12: 0, fol: 20, ca: 350 }, { pack: 400 }),
  F('hummus', 'Hummus', 'Huevos y lácteos', { kcal: 170, p: 7, c: 12, f: 10, fib: 5, fe: 2.4, vc: 0, b12: 0, fol: 60, ca: 40 }, { pack: 240 }),

  // ── Carne
  F('ternera', 'Filete de ternera magro', 'Carne', { kcal: 130, p: 21, c: 0, f: 5, fib: 0, fe: 2.3, hemo: true, vc: 0, b12: 2, fol: 6, ca: 6 }, { pack: 400, unit: ['filete', 130] }),
  F('ternera_guisar', 'Ternera para guisar (morcillo/aguja)', 'Carne', { kcal: 150, p: 20, c: 0, f: 7.5, fib: 0, fe: 2.4, hemo: true, vc: 0, b12: 2.5, fol: 6, ca: 6 }, { pack: 600 }),
  F('picada_vacuno', 'Carne picada de vacuno', 'Carne', { kcal: 210, p: 19, c: 0, f: 15, fib: 0, fe: 2.2, hemo: true, vc: 0, b12: 2.2, fol: 7, ca: 15 }, { pack: 500 }),
  F('higado_ternera', 'Hígado de ternera', 'Carne', { kcal: 135, p: 20, c: 4, f: 4, fib: 0, fe: 6.5, hemo: true, vc: 1, b12: 59, fol: 290, ca: 5 }, { pack: 400, unit: ['filete', 120] }),
  F('higado_pollo', 'Hígado de pollo', 'Carne', { kcal: 120, p: 17, c: 0.7, f: 5, fib: 0, fe: 9, hemo: true, vc: 18, b12: 17, fol: 590, ca: 8 }, { pack: 400 }),
  F('morcilla', 'Morcilla de Burgos', 'Carne', { kcal: 380, p: 14, c: 10, f: 33, fib: 1, fe: 14, hemo: true, vc: 0, b12: 1, fol: 5, ca: 25 }, { pack: 400, unit: ['morcilla', 200] }),
  F('lomo_cerdo', 'Lomo de cerdo', 'Carne', { kcal: 150, p: 21, c: 0, f: 7, fib: 0, fe: 0.8, hemo: true, vc: 0, b12: 0.7, fol: 3, ca: 8 }, { pack: 500, unit: ['filete', 110] }),
  F('pollo_pechuga', 'Pechuga de pollo', 'Carne', { kcal: 110, p: 23, c: 0, f: 1.5, fib: 0, fe: 0.6, hemo: true, vc: 0, b12: 0.3, fol: 4, ca: 5 }, { pack: 500, unit: ['pechuga', 220] }),
  F('pollo_muslo', 'Contramuslo de pollo sin piel', 'Carne', { kcal: 140, p: 19, c: 0, f: 7, fib: 0, fe: 1, hemo: true, vc: 0, b12: 0.4, fol: 7, ca: 9 }, { pack: 600 }),
  F('pavo', 'Pechuga de pavo', 'Carne', { kcal: 105, p: 24, c: 0, f: 1, fib: 0, fe: 0.7, hemo: true, vc: 0, b12: 0.5, fol: 7, ca: 8 }, { pack: 400 }),
  F('cordero', 'Cordero (pierna)', 'Carne', { kcal: 230, p: 18, c: 0, f: 17, fib: 0, fe: 1.8, hemo: true, vc: 0, b12: 2.3, fol: 18, ca: 10 }, { pack: 500 }),
  F('jamon', 'Jamón serrano', 'Carne', { kcal: 240, p: 31, c: 0, f: 13, fib: 0, fe: 2.3, hemo: true, vc: 0, b12: 1, fol: 3, ca: 12 }, { pack: 100, unit: ['loncha', 15] }),
  F('pavo_fiambre', 'Fiambre de pechuga de pavo', 'Carne', { kcal: 100, p: 19, c: 2, f: 1.5, fib: 0, fe: 0.8, hemo: true, vc: 0, b12: 0.3, fol: 5, ca: 10 }, { pack: 200, unit: ['loncha', 12] }),
  F('chorizo', 'Chorizo', 'Carne', { kcal: 455, p: 24, c: 2, f: 38, fib: 0, fe: 1.9, hemo: true, vc: 0, b12: 1, fol: 5, ca: 10 }, { pack: 200 }),

  // ── Pescado y marisco
  F('almejas', 'Almejas', 'Pescado y marisco', { kcal: 75, p: 13, c: 2.5, f: 1, fib: 0, fe: 7, hemo: true, vc: 13, b12: 49, fol: 16, ca: 46 }, { pack: 500 }),
  F('berberechos', 'Berberechos al natural (lata)', 'Conservas y botes', { kcal: 70, p: 14, c: 1.5, f: 1, fib: 0, fe: 10, hemo: true, vc: 0, b12: 30, fol: 15, ca: 60 }, { pack: 63, unit: ['lata escurrida', 63] }),
  F('mejillones', 'Mejillones', 'Pescado y marisco', { kcal: 86, p: 12, c: 3.7, f: 2.2, fib: 0, fe: 4, hemo: true, vc: 8, b12: 12, fol: 42, ca: 26 }, { pack: 1000 }),
  F('mejillones_lata', 'Mejillones en escabeche (lata)', 'Conservas y botes', { kcal: 170, p: 15, c: 3, f: 10, fib: 0, fe: 4.5, hemo: true, vc: 0, b12: 15, fol: 30, ca: 40 }, { pack: 69, unit: ['lata escurrida', 69] }),
  F('sardinas_lata', 'Sardinas en aceite (lata)', 'Conservas y botes', { kcal: 210, p: 24, c: 0, f: 12, fib: 0, fe: 2.9, hemo: true, vc: 0, b12: 9, fol: 10, ca: 380 }, { pack: 85, unit: ['lata escurrida', 85] }),
  F('atun_lata', 'Atún al natural (lata)', 'Conservas y botes', { kcal: 110, p: 25, c: 0, f: 1, fib: 0, fe: 1.3, hemo: true, vc: 0, b12: 2.5, fol: 4, ca: 12 }, { pack: 56, unit: ['lata escurrida', 56] }),
  F('salmon', 'Salmón', 'Pescado y marisco', { kcal: 200, p: 20, c: 0, f: 13, fib: 0, fe: 0.4, hemo: true, vc: 0, b12: 3.2, fol: 26, ca: 12 }, { pack: 500, unit: ['lomo', 125] }),
  F('merluza', 'Merluza', 'Pescado y marisco', { kcal: 85, p: 17, c: 0, f: 1.5, fib: 0, fe: 0.5, hemo: true, vc: 0, b12: 1, fol: 10, ca: 30 }, { pack: 500, unit: ['lomo', 150] }),
  F('caballa', 'Caballa', 'Pescado y marisco', { kcal: 200, p: 19, c: 0, f: 14, fib: 0, fe: 1.6, hemo: true, vc: 0, b12: 8.7, fol: 1, ca: 12 }, { pack: 400 }),
  F('gambas', 'Langostinos / gambas peladas', 'Congelados', { kcal: 85, p: 20, c: 0, f: 0.5, fib: 0, fe: 0.5, hemo: true, vc: 0, b12: 1.1, fol: 3, ca: 70 }, { pack: 300 }),
  F('calamar', 'Calamar / anillas', 'Congelados', { kcal: 90, p: 16, c: 3, f: 1.4, fib: 0, fe: 0.7, hemo: true, vc: 5, b12: 1.3, fol: 5, ca: 32 }, { pack: 400 }),

  // ── Huevos y lácteos
  F('huevo', 'Huevo', 'Huevos y lácteos', { kcal: 145, p: 12.5, c: 0.5, f: 10, fib: 0, fe: 1.9, vc: 0, b12: 1.1, fol: 47, ca: 55 }, { pack: 720, unit: ['huevo', 60] }),
  F('leche', 'Leche semidesnatada', 'Huevos y lácteos', { kcal: 46, p: 3.2, c: 4.7, f: 1.6, fib: 0, fe: 0, vc: 1, b12: 0.4, fol: 5, ca: 120 }, { pack: 1000, unit: ['vaso', 250] }),
  F('yogur', 'Yogur natural', 'Huevos y lácteos', { kcal: 62, p: 3.8, c: 4.6, f: 3, fib: 0, fe: 0.1, vc: 0.5, b12: 0.4, fol: 7, ca: 140 }, { pack: 500, unit: ['yogur', 125] }),
  F('yogur_prot', 'Yogur alto en proteínas', 'Huevos y lácteos', { kcal: 60, p: 10, c: 4, f: 0.3, fib: 0, fe: 0.1, vc: 0, b12: 0.5, fol: 10, ca: 120 }, { pack: 480, unit: ['yogur', 120] }),
  F('queso_batido', 'Queso fresco batido 0%', 'Huevos y lácteos', { kcal: 46, p: 8, c: 3.5, f: 0.2, fib: 0, fe: 0.1, vc: 0, b12: 0.4, fol: 10, ca: 100 }, { pack: 500 }),
  F('queso_fresco', 'Queso fresco (tipo Burgos)', 'Huevos y lácteos', { kcal: 175, p: 12, c: 3, f: 13, fib: 0, fe: 0.2, vc: 0, b12: 0.6, fol: 10, ca: 400 }, { pack: 250 }),
  F('queso_curado', 'Queso curado', 'Huevos y lácteos', { kcal: 400, p: 26, c: 0.5, f: 32, fib: 0, fe: 0.4, vc: 0, b12: 1.5, fol: 15, ca: 800 }, { pack: 250 }),
  F('mozzarella', 'Mozzarella', 'Huevos y lácteos', { kcal: 250, p: 18, c: 2, f: 19, fib: 0, fe: 0.3, vc: 0, b12: 1.5, fol: 7, ca: 500 }, { pack: 125 }),
  F('queso_rallado', 'Queso rallado', 'Huevos y lácteos', { kcal: 390, p: 28, c: 1, f: 30, fib: 0, fe: 0.5, vc: 0, b12: 1.5, fol: 10, ca: 900 }, { pack: 200 }),

  // ── Panadería y cereales
  F('pan_integral', 'Pan integral', 'Panadería y cereales', { kcal: 250, p: 10, c: 42, f: 3.5, fib: 7, fe: 2.5, vc: 0, b12: 0, fol: 50, ca: 70 }, { pack: 450, unit: ['rebanada', 35] }),
  F('pan', 'Pan de barra', 'Panadería y cereales', { kcal: 270, p: 9, c: 55, f: 1.5, fib: 3, fe: 1.5, vc: 0, b12: 0, fol: 30, ca: 40 }, { pack: 250 }),
  F('avena', 'Copos de avena', 'Panadería y cereales', { kcal: 370, p: 13, c: 59, f: 7, fib: 10, fe: 4.3, vc: 0, b12: 0, fol: 32, ca: 54 }, { pack: 500 }),
  F('cereales_fe', 'Copos de maíz enriquecidos (con hierro)', 'Panadería y cereales', { kcal: 375, p: 7, c: 84, f: 1, fib: 3, fe: 8, vc: 0, b12: 1.3, fol: 200, ca: 10 }, { pack: 500 }),
  F('tortitas_arroz', 'Tortitas de arroz', 'Panadería y cereales', { kcal: 380, p: 8, c: 80, f: 3, fib: 3, fe: 1, vc: 0, b12: 0, fol: 10, ca: 10 }, { pack: 130, unit: ['tortita', 8] }),
  F('tortilla_trigo', 'Tortillas de trigo (wraps)', 'Panadería y cereales', { kcal: 300, p: 8, c: 50, f: 7, fib: 3, fe: 2, vc: 0, b12: 0, fol: 40, ca: 80 }, { pack: 320, unit: ['tortilla', 40] }),

  // ── Arroz, pasta y granos
  F('arroz', 'Arroz redondo / largo', 'Legumbres, arroz y pasta', { kcal: 355, p: 7, c: 78, f: 0.6, fib: 1.3, fe: 0.8, vc: 0, b12: 0, fol: 8, ca: 10 }, { pack: 1000 }),
  F('arroz_integral', 'Arroz integral', 'Legumbres, arroz y pasta', { kcal: 360, p: 7.5, c: 75, f: 2.7, fib: 3.5, fe: 1.5, vc: 0, b12: 0, fol: 20, ca: 23 }, { pack: 1000 }),
  F('pasta', 'Pasta (macarrones, espaguetis…)', 'Legumbres, arroz y pasta', { kcal: 355, p: 12.5, c: 71, f: 1.5, fib: 3, fe: 1.3, vc: 0, b12: 0, fol: 18, ca: 21 }, { pack: 500 }),
  F('pasta_integral', 'Pasta integral', 'Legumbres, arroz y pasta', { kcal: 350, p: 13, c: 64, f: 2.5, fib: 8, fe: 3.6, vc: 0, b12: 0, fol: 50, ca: 40 }, { pack: 500 }),
  F('fideos', 'Fideos', 'Legumbres, arroz y pasta', { kcal: 355, p: 12, c: 72, f: 1.5, fib: 3, fe: 1.3, vc: 0, b12: 0, fol: 18, ca: 21 }, { pack: 500 }),
  F('quinoa', 'Quinoa', 'Legumbres, arroz y pasta', { kcal: 368, p: 14, c: 57, f: 6, fib: 7, fe: 4.6, vc: 0, b12: 0, fol: 184, ca: 47 }, { pack: 500 }),
  F('cuscus', 'Cuscús', 'Legumbres, arroz y pasta', { kcal: 360, p: 12.8, c: 72, f: 0.6, fib: 5, fe: 1.1, vc: 0, b12: 0, fol: 20, ca: 24 }, { pack: 500 }),

  // ── Verdura
  F('espinacas', 'Espinacas frescas', 'Fruta y verdura', { kcal: 23, p: 2.9, c: 1.4, f: 0.4, fib: 2.2, fe: 2.7, vc: 28, b12: 0, fol: 194, ca: 99 }, { pack: 300 }),
  F('espinacas_cong', 'Espinacas congeladas', 'Congelados', { kcal: 25, p: 3, c: 1.5, f: 0.5, fib: 2.5, fe: 2.4, vc: 10, b12: 0, fol: 120, ca: 130 }, { pack: 750 }),
  F('acelgas', 'Acelgas', 'Fruta y verdura', { kcal: 20, p: 1.8, c: 2, f: 0.2, fib: 1.6, fe: 1.8, vc: 30, b12: 0, fol: 14, ca: 51 }, { pack: 500 }),
  F('canonigos', 'Canónigos', 'Fruta y verdura', { kcal: 21, p: 2, c: 2.6, f: 0.4, fib: 1.5, fe: 2.2, vc: 38, b12: 0, fol: 14, ca: 38 }, { pack: 125 }),
  F('rucula', 'Rúcula', 'Fruta y verdura', { kcal: 25, p: 2.6, c: 2, f: 0.7, fib: 1.6, fe: 1.5, vc: 15, b12: 0, fol: 97, ca: 160 }, { pack: 100 }),
  F('lechuga', 'Lechuga / mezcla de ensalada', 'Fruta y verdura', { kcal: 15, p: 1.4, c: 1.5, f: 0.2, fib: 1.3, fe: 0.9, vc: 9, b12: 0, fol: 38, ca: 36 }, { pack: 250 }),
  F('brocoli', 'Brócoli', 'Fruta y verdura', { kcal: 34, p: 2.8, c: 4, f: 0.4, fib: 2.6, fe: 0.7, vc: 89, b12: 0, fol: 63, ca: 47 }, { pack: 500 }),
  F('pimiento_rojo', 'Pimiento rojo', 'Fruta y verdura', { kcal: 31, p: 1, c: 4.5, f: 0.3, fib: 2.1, fe: 0.4, vc: 128, b12: 0, fol: 46, ca: 7 }, { pack: 250, unit: ['pimiento', 200] }),
  F('pimiento_verde', 'Pimiento verde', 'Fruta y verdura', { kcal: 20, p: 0.9, c: 3, f: 0.2, fib: 1.7, fe: 0.3, vc: 80, b12: 0, fol: 10, ca: 10 }, { pack: 200, unit: ['pimiento', 150] }),
  F('tomate', 'Tomate', 'Fruta y verdura', { kcal: 18, p: 0.9, c: 3, f: 0.2, fib: 1.2, fe: 0.3, vc: 14, b12: 0, fol: 15, ca: 10 }, { pack: 1000, unit: ['tomate', 150] }),
  F('cebolla', 'Cebolla', 'Fruta y verdura', { kcal: 40, p: 1.1, c: 7.5, f: 0.1, fib: 1.7, fe: 0.2, vc: 7, b12: 0, fol: 19, ca: 23 }, { pack: 1000, unit: ['cebolla', 150] }),
  F('ajo', 'Ajo', 'Fruta y verdura', { kcal: 149, p: 6.4, c: 30, f: 0.5, fib: 2.1, fe: 1.7, vc: 31, b12: 0, fol: 3, ca: 181 }, { pack: 250, unit: ['diente', 5], cond: true }),
  F('zanahoria', 'Zanahoria', 'Fruta y verdura', { kcal: 41, p: 0.9, c: 7, f: 0.2, fib: 2.8, fe: 0.3, vc: 6, b12: 0, fol: 19, ca: 33 }, { pack: 1000, unit: ['zanahoria', 80] }),
  F('calabacin', 'Calabacín', 'Fruta y verdura', { kcal: 17, p: 1.2, c: 2.5, f: 0.3, fib: 1, fe: 0.4, vc: 18, b12: 0, fol: 24, ca: 16 }, { pack: 500, unit: ['calabacín', 300] }),
  F('berenjena', 'Berenjena', 'Fruta y verdura', { kcal: 25, p: 1, c: 3, f: 0.2, fib: 3, fe: 0.2, vc: 2, b12: 0, fol: 22, ca: 9 }, { pack: 500, unit: ['berenjena', 300] }),
  F('patata', 'Patata', 'Fruta y verdura', { kcal: 77, p: 2, c: 17, f: 0.1, fib: 2.2, fe: 0.8, vc: 20, b12: 0, fol: 15, ca: 12 }, { pack: 3000, unit: ['patata', 200] }),
  F('boniato', 'Boniato', 'Fruta y verdura', { kcal: 86, p: 1.6, c: 17, f: 0.1, fib: 3, fe: 0.6, vc: 2.4, b12: 0, fol: 11, ca: 30 }, { pack: 1000, unit: ['boniato', 300] }),
  F('champinon', 'Champiñones', 'Fruta y verdura', { kcal: 22, p: 3.1, c: 1, f: 0.3, fib: 1, fe: 0.5, vc: 2, b12: 0.1, fol: 17, ca: 3 }, { pack: 250 }),
  F('guisantes', 'Guisantes (congelados)', 'Congelados', { kcal: 80, p: 5.4, c: 10, f: 0.4, fib: 5, fe: 1.5, vc: 40, b12: 0, fol: 65, ca: 25 }, { pack: 1000 }),
  F('judias_verdes', 'Judías verdes', 'Fruta y verdura', { kcal: 31, p: 1.8, c: 4, f: 0.2, fib: 2.7, fe: 1, vc: 12, b12: 0, fol: 33, ca: 37 }, { pack: 500 }),
  F('coliflor', 'Coliflor', 'Fruta y verdura', { kcal: 25, p: 1.9, c: 3, f: 0.3, fib: 2, fe: 0.4, vc: 48, b12: 0, fol: 57, ca: 22 }, { pack: 800 }),
  F('esparragos', 'Espárragos verdes', 'Fruta y verdura', { kcal: 20, p: 2.2, c: 2, f: 0.1, fib: 2.1, fe: 2.1, vc: 6, b12: 0, fol: 52, ca: 24 }, { pack: 250 }),
  F('verduras_salteado', 'Verduras para saltear (congeladas)', 'Congelados', { kcal: 35, p: 2, c: 5, f: 0.3, fib: 2.5, fe: 0.7, vc: 25, b12: 0, fol: 35, ca: 30 }, { pack: 600 }),
  F('tomate_triturado', 'Tomate triturado (bote)', 'Conservas y botes', { kcal: 25, p: 1.2, c: 4, f: 0.2, fib: 1.5, fe: 0.7, vc: 10, b12: 0, fol: 10, ca: 20 }, { pack: 400 }),
  F('pimiento_asado', 'Pimiento rojo asado (bote)', 'Conservas y botes', { kcal: 30, p: 1, c: 5, f: 0.3, fib: 1.5, fe: 0.5, vc: 60, b12: 0, fol: 20, ca: 10 }, { pack: 290 }),
  F('perejil', 'Perejil fresco', 'Fruta y verdura', { kcal: 36, p: 3, c: 3.5, f: 0.8, fib: 3.3, fe: 6.2, vc: 133, b12: 0, fol: 152, ca: 138 }, { pack: 50, cond: true }),
  F('gazpacho', 'Gazpacho (brick)', 'Conservas y botes', { kcal: 45, p: 0.8, c: 4, f: 2.8, fib: 0.8, fe: 0.4, vc: 12, b12: 0, fol: 10, ca: 10 }, { pack: 1000, unit: ['vaso', 250] }),

  // ── Fruta
  F('kiwi', 'Kiwi', 'Fruta y verdura', { kcal: 61, p: 1.1, c: 12, f: 0.5, fib: 3, fe: 0.3, vc: 93, b12: 0, fol: 25, ca: 34 }, { pack: 600, unit: ['kiwi', 75] }),
  F('naranja', 'Naranja', 'Fruta y verdura', { kcal: 47, p: 0.9, c: 10, f: 0.1, fib: 2.4, fe: 0.1, vc: 53, b12: 0, fol: 30, ca: 40 }, { pack: 2000, unit: ['naranja', 150] }),
  F('mandarina', 'Mandarina', 'Fruta y verdura', { kcal: 53, p: 0.8, c: 12, f: 0.3, fib: 1.8, fe: 0.2, vc: 27, b12: 0, fol: 16, ca: 37 }, { pack: 1000, unit: ['mandarina', 70] }),
  F('fresas', 'Fresas', 'Fruta y verdura', { kcal: 32, p: 0.7, c: 6, f: 0.3, fib: 2, fe: 0.4, vc: 59, b12: 0, fol: 24, ca: 16 }, { pack: 500 }),
  F('platano', 'Plátano', 'Fruta y verdura', { kcal: 89, p: 1.1, c: 20, f: 0.3, fib: 2.6, fe: 0.3, vc: 9, b12: 0, fol: 20, ca: 5 }, { pack: 1000, unit: ['plátano', 120] }),
  F('manzana', 'Manzana', 'Fruta y verdura', { kcal: 52, p: 0.3, c: 12, f: 0.2, fib: 2.4, fe: 0.1, vc: 5, b12: 0, fol: 3, ca: 6 }, { pack: 1000, unit: ['manzana', 170] }),
  F('pera', 'Pera', 'Fruta y verdura', { kcal: 57, p: 0.4, c: 13, f: 0.1, fib: 3, fe: 0.2, vc: 4, b12: 0, fol: 7, ca: 9 }, { pack: 1000, unit: ['pera', 170] }),
  F('limon', 'Limón', 'Fruta y verdura', { kcal: 29, p: 1.1, c: 3, f: 0.3, fib: 2.8, fe: 0.6, vc: 53, b12: 0, fol: 11, ca: 26 }, { pack: 500, unit: ['limón', 100] }),
  F('mango', 'Mango', 'Fruta y verdura', { kcal: 60, p: 0.8, c: 14, f: 0.4, fib: 1.6, fe: 0.2, vc: 36, b12: 0, fol: 43, ca: 11 }, { pack: 400, unit: ['mango', 300] }),
  F('pina', 'Piña', 'Fruta y verdura', { kcal: 50, p: 0.5, c: 12, f: 0.1, fib: 1.4, fe: 0.3, vc: 48, b12: 0, fol: 18, ca: 13 }, { pack: 1000 }),
  F('aguacate', 'Aguacate', 'Fruta y verdura', { kcal: 160, p: 2, c: 2, f: 15, fib: 6.7, fe: 0.6, vc: 10, b12: 0, fol: 81, ca: 12 }, { pack: 500, unit: ['aguacate', 150] }),
  F('orejones', 'Orejones de albaricoque', 'Frutos secos y semillas', { kcal: 240, p: 3.4, c: 55, f: 0.5, fib: 7, fe: 2.7, vc: 1, b12: 0, fol: 10, ca: 55 }, { pack: 200 }),
  F('pasas', 'Uvas pasas', 'Frutos secos y semillas', { kcal: 300, p: 3, c: 75, f: 0.5, fib: 3.7, fe: 1.9, vc: 2, b12: 0, fol: 5, ca: 50 }, { pack: 200 }),
  F('datiles', 'Dátiles', 'Frutos secos y semillas', { kcal: 280, p: 2.5, c: 67, f: 0.4, fib: 8, fe: 1, vc: 0, b12: 0, fol: 19, ca: 39 }, { pack: 200 }),

  // ── Frutos secos, semillas y dulces
  F('almendras', 'Almendras', 'Frutos secos y semillas', { kcal: 600, p: 21, c: 7, f: 52, fib: 12, fe: 3.7, vc: 0, b12: 0, fol: 44, ca: 260 }, { pack: 200 }),
  F('nueces', 'Nueces', 'Frutos secos y semillas', { kcal: 650, p: 15, c: 7, f: 65, fib: 6.7, fe: 2.9, vc: 1, b12: 0, fol: 98, ca: 98 }, { pack: 200 }),
  F('pipas_calabaza', 'Pipas de calabaza peladas', 'Frutos secos y semillas', { kcal: 560, p: 30, c: 11, f: 49, fib: 6, fe: 8.8, vc: 2, b12: 0, fol: 58, ca: 46 }, { pack: 200 }),
  F('sesamo', 'Sésamo / tahini', 'Frutos secos y semillas', { kcal: 595, p: 17, c: 9, f: 54, fib: 9, fe: 6, vc: 0, b12: 0, fol: 98, ca: 420 }, { pack: 200 }),
  F('crema_cacahuete', 'Crema de cacahuete', 'Frutos secos y semillas', { kcal: 590, p: 25, c: 13, f: 50, fib: 6, fe: 1.9, vc: 0, b12: 0, fol: 90, ca: 45 }, { pack: 350 }),
  F('chocolate_85', 'Chocolate negro 85%', 'Otros', { kcal: 600, p: 11, c: 20, f: 50, fib: 12, fe: 11, vc: 0, b12: 0, fol: 10, ca: 70 }, { pack: 100, unit: ['onza', 10] }),
  F('cacao', 'Cacao puro en polvo', 'Otros', { kcal: 350, p: 20, c: 13, f: 11, fib: 30, fe: 13, vc: 0, b12: 0, fol: 30, ca: 130 }, { pack: 250 }),
  F('miel', 'Miel', 'Otros', { kcal: 304, p: 0.3, c: 82, f: 0, fib: 0, fe: 0.4, vc: 0.5, b12: 0, fol: 2, ca: 6 }, { pack: 500 }),

  // ── Aceite, especias y salsas
  F('aceite', 'Aceite de oliva virgen extra', 'Aceite, especias y salsas', { kcal: 899, p: 0, c: 0, f: 99.9, fib: 0, fe: 0.6, vc: 0, b12: 0, fol: 0, ca: 1 }, { pack: 1000, unit: ['cucharada', 10] }),
  F('pimenton', 'Pimentón dulce', 'Aceite, especias y salsas', { kcal: 280, p: 14, c: 19, f: 13, fib: 35, fe: 21, vc: 1, b12: 0, fol: 49, ca: 229 }, { pack: 75, cond: true }),
  F('caldo', 'Caldo de pollo o verduras', 'Conservas y botes', { kcal: 5, p: 0.5, c: 0.5, f: 0.1, fib: 0, fe: 0, vc: 0, b12: 0, fol: 0, ca: 2 }, { pack: 1000 }),
  F('curry', 'Curry suave en polvo', 'Aceite, especias y salsas', { kcal: 325, p: 14, c: 25, f: 14, fib: 53, fe: 19, vc: 1, b12: 0, fol: 154, ca: 525 }, { pack: 50, cond: true }),
  F('especias', 'Sal, pimienta, comino, orégano, laurel…', 'Aceite, especias y salsas', { kcal: 0, p: 0, c: 0, f: 0, fib: 0, fe: 0, vc: 0, b12: 0, fol: 0, ca: 0 }, { cond: true }),
  F('vino_blanco', 'Vino blanco (para cocinar)', 'Otros', { kcal: 80, p: 0.1, c: 2.6, f: 0, fib: 0, fe: 0.3, vc: 0, b12: 0, fol: 0, ca: 9 }, { pack: 750, cond: true }),
  F('harina', 'Harina de trigo', 'Panadería y cereales', { kcal: 350, p: 10, c: 73, f: 1, fib: 3, fe: 1.2, vc: 0, b12: 0, fol: 26, ca: 15 }, { pack: 1000, cond: true }),
  F('pan_rallado', 'Pan rallado', 'Panadería y cereales', { kcal: 390, p: 13, c: 72, f: 5, fib: 4.5, fe: 4.8, vc: 0, b12: 0, fol: 70, ca: 180 }, { pack: 500, cond: true }),
];

export const FOOD_BY_ID = Object.fromEntries(FOODS.map((f) => [f.id, f]));

// Valores de referencia de nutrientes (VRN) de la UE, Reglamento 1169/2011, anexo XIII.
export const NRV = { fe: 14, vc: 80, b12: 2.5, fol: 200, ca: 800 };

export const NUTRIENTS = {
  kcal: { label: 'Energía', unit: 'kcal' },
  p: { label: 'Proteína', unit: 'g' },
  c: { label: 'Hidratos', unit: 'g' },
  f: { label: 'Grasa', unit: 'g' },
  fib: { label: 'Fibra', unit: 'g' },
  fe: { label: 'Hierro', unit: 'mg' },
  vc: { label: 'Vitamina C', unit: 'mg' },
  b12: { label: 'Vitamina B12', unit: 'µg' },
  fol: { label: 'Folato', unit: 'µg' },
  ca: { label: 'Calcio', unit: 'mg' },
};

// Declaraciones nutricionales según el Reglamento (CE) 1924/2006 (por 100 g).
export function claims(food) {
  const out = [];
  const add = (level, what) => out.push({ level, what });
  for (const k of ['fe', 'vc', 'b12', 'fol', 'ca']) {
    const pct = (food[k] / NRV[k]) * 100;
    if (pct >= 30) add('alto', NUTRIENTS[k].label);
    else if (pct >= 15) add('fuente', NUTRIENTS[k].label);
  }
  if (food.fib >= 6) add('alto', 'Fibra');
  else if (food.fib >= 3) add('fuente', 'Fibra');
  if (food.kcal > 0) {
    const protPct = (food.p * 4) / food.kcal;
    if (protPct >= 0.2) add('alto', 'Proteína');
    else if (protPct >= 0.12) add('fuente', 'Proteína');
  }
  return out;
}
