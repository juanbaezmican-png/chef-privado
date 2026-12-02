// Precios orientativos de Mercadona (Madrid, finales de 2026), en € por kg de lo que pesa la receta
// (en latas y botes: por kg escurrido; en líquidos: por litro). Sirven para estimar el gasto,
// no son precios exactos: cambian con las ofertas y el tamaño del envase.
export const PRICE_KG = {
  lentejas: 2.4, lentejas_bote: 3.2, garbanzos: 2.6, garbanzos_bote: 3.0, alubias: 3.0, alubias_bote: 3.0,
  edamame: 6.5, soja_text: 9.5, tofu: 6.0, hummus: 7.5,
  ternera: 17, ternera_guisar: 13, picada_vacuno: 8.5, higado_ternera: 9, higado_pollo: 4.5, morcilla: 8,
  lomo_cerdo: 7.5, pollo_pechuga: 8, pollo_muslo: 6.5, pavo: 9.5, cordero: 15, jamon: 20, pavo_fiambre: 11, chorizo: 9,
  almejas: 11, berberechos: 50, mejillones: 4, mejillones_lata: 26, sardinas_lata: 15, atun_lata: 17,
  salmon: 17, merluza: 12, caballa: 8, gambas: 14, calamar: 9,
  huevo: 3.3, leche: 0.95, yogur: 2.4, yogur_prot: 4, queso_batido: 3.2, queso_fresco: 8, queso_curado: 14,
  mozzarella: 8, queso_rallado: 11,
  pan_integral: 3, pan: 2.4, avena: 2.4, cereales_fe: 4.5, tortitas_arroz: 9, tortilla_trigo: 5,
  arroz: 1.6, arroz_integral: 2.2, pasta: 1.6, pasta_integral: 2.4, fideos: 1.6, quinoa: 6.5, cuscus: 2.8,
  espinacas: 5.3, espinacas_cong: 2.2, acelgas: 2.6, canonigos: 9, rucula: 11, lechuga: 5, brocoli: 3.4,
  pimiento_rojo: 2.8, pimiento_verde: 2.6, tomate: 2.4, cebolla: 1.4, ajo: 6, zanahoria: 1.2, calabacin: 2,
  berenjena: 2.4, patata: 1.3, boniato: 2.2, champinon: 5, guisantes: 2.6, judias_verdes: 3.6, coliflor: 2.6,
  esparragos: 9, verduras_salteado: 3.2, tomate_triturado: 1.6, pimiento_asado: 6.5, perejil: 14, gazpacho: 2.4,
  kiwi: 3.5, naranja: 1.6, mandarina: 2.2, fresas: 4, platano: 2, manzana: 2.2, pera: 2.4, limon: 2.4,
  mango: 4, pina: 2.2, aguacate: 6,
  orejones: 12, pasas: 8, datiles: 9, almendras: 14, nueces: 14, pipas_calabaza: 15, sesamo: 10,
  crema_cacahuete: 9, chocolate_85: 16, cacao: 14, miel: 7,
  aceite: 9, pimenton: 25, caldo: 1.2, curry: 40, especias: 0, vino_blanco: 2.5, harina: 0.9, pan_rallado: 2.2,
};

// € de un ingrediente en la cantidad que se usa
export function costOf(fid, g) {
  return ((PRICE_KG[fid] ?? 5) * g) / 1000;
}

// Presupuesto mensual → semanal
export function weeklyBudget(monthly) {
  return (Number(monthly) || 150) * 12 / 52;
}
