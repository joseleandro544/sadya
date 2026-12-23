// Datos y reglas del inicio de vendedores (campesino y tienda).
// Los precios de referencia y las ventas son DE EJEMPLO hasta conectar
// SIPSA-DANE (precios mayoristas de plazas como Corabastos) y los pedidos reales.

const IMG = (id) => `https://images.unsplash.com/${id}?w=400&fit=crop&q=70`;

// Productos frecuentes: al escribir el nombre se llenan solos la categoría, la unidad,
// la foto sugerida y el precio de referencia. ref = precio mayorista por unidad (ejemplo).
export const CATALOG = [
  { n: 'Tomate chonto', cat: 'Verduras', u: 'kg', ref: 2600, img: IMG('photo-1592924357228-91a4daadcfea'), sipsa: true },
  { n: 'Papa pastusa', cat: 'Verduras', u: 'kg', ref: 1950, img: IMG('photo-1518977676601-b53f82aba655'), sipsa: true },
  { n: 'Papa criolla', cat: 'Verduras', u: 'kg', ref: 2900, img: IMG('photo-1518977676601-b53f82aba655'), sipsa: true },
  { n: 'Cebolla cabezona', cat: 'Verduras', u: 'kg', ref: 2100, img: IMG('photo-1618512496248-a07fe83aa8cb'), sipsa: true },
  { n: 'Zanahoria', cat: 'Verduras', u: 'kg', ref: 1700, img: IMG('photo-1598170845058-32b9d6a5c717'), sipsa: true },
  { n: 'Plátano hartón', cat: 'Frutas', u: 'kg', ref: 2300, img: IMG('photo-1571771894821-ce9b6c11b08e'), sipsa: true },
  { n: 'Banano', cat: 'Frutas', u: 'kg', ref: 1800, img: IMG('photo-1571771894821-ce9b6c11b08e'), sipsa: true },
  { n: 'Mora de Castilla', cat: 'Frutas', u: 'kg', ref: 4800, img: IMG('photo-1464965911861-746a04b4bca6'), sipsa: true },
  { n: 'Fresa', cat: 'Frutas', u: 'kg', ref: 7200, img: IMG('photo-1464965911861-746a04b4bca6'), sipsa: true },
  { n: 'Aguacate Hass', cat: 'Frutas', u: 'kg', ref: 6500, img: IMG('photo-1523049673857-eb18f1d7b578'), sipsa: true },
  { n: 'Naranja', cat: 'Frutas', u: 'kg', ref: 2200, img: IMG('photo-1582979512210-99b6a53386f9'), sipsa: true },
  { n: 'Fríjol bola roja', cat: 'Granos', u: 'kg', ref: 9800, img: IMG('photo-1551462147-ff29053bfc14'), sipsa: true },
  { n: 'Queso campesino', cat: 'Lácteos', u: 'libra', ref: 9500, img: IMG('photo-1486297678162-eb2a19b0a32d'), sipsa: true },
  { n: 'Leche entera 1 L', cat: 'Lácteos', u: 'unidad', ref: 4200, img: IMG('photo-1550583724-b2692b85b150') },
  { n: 'Yogur 1 L', cat: 'Lácteos', u: 'unidad', ref: 9000, img: IMG('photo-1488477181946-6428a0291777') },
  { n: 'Pan tajado', cat: 'Panadería', u: 'unidad', ref: 6500, img: IMG('photo-1509440159596-0249088772ff') },
  { n: 'Pan artesanal x 6', cat: 'Panadería', u: 'paquete', ref: 9000, img: IMG('photo-1509440159596-0249088772ff') },
];

export const UNITS = ['kg', 'libra', 'unidad', 'paquete', 'bulto', 'canastilla'];

// Regla de promoción sugerida: entre menos días le quedan, más descuento.
export function suggestDiscount(days) {
  if (days <= 0) return { pct: 50, why: 'vence hoy' };
  if (days === 1) return { pct: 40, why: 'vence mañana' };
  if (days <= 3) return { pct: 30, why: `le quedan ${days} días` };
  if (days <= 7) return { pct: 15, why: `le queda ${days === 7 ? 'una semana' : `${days} días`}` };
  return { pct: 0, why: 'todavía tiene tiempo' };
}

// Semáforo de vencimiento
export function expiryLevel(days) {
  if (days <= 0) return { t: 'Vence hoy', cls: 'bg-red-50 text-red-700 border-red-200', dot: 'bg-red-500' };
  if (days <= 2) return { t: days === 1 ? 'Vence mañana' : `Vence en ${days} días`, cls: 'bg-amber-50 text-amber-800 border-amber-200', dot: 'bg-amber-500' };
  if (days <= 7) return { t: `Vence en ${days} días`, cls: 'bg-celeste text-cielo border-borde', dot: 'bg-cielo' };
  return { t: `${days} días`, cls: 'bg-bruma text-tinta-suave border-borde', dot: 'bg-tinta-suave' };
}

export const money = (v) => `$${Math.round(v).toLocaleString('es-CO')}`;
export const roundPrice = (v) => Math.round(v / 50) * 50;

// Inventario y ventas de ejemplo por tipo de vendedor
export const DEMO = {
  campesino: {
    inventory: [
      { n: 'Tomate chonto', q: 180, u: 'kg', price: 2400, days: 2 },
      { n: 'Mora de Castilla', q: 40, u: 'kg', price: 4500, days: 1 },
      { n: 'Papa pastusa', q: 600, u: 'kg', price: 1800, days: 20 },
      { n: 'Plátano hartón', q: 120, u: 'kg', price: 2100, days: 5 },
      { n: 'Cebolla cabezona', q: 90, u: 'kg', price: 2000, days: 9 },
    ],
    sales: {
      hoy: { total: 186000, kg: 74, orders: 3, bars: [0, 0, 0, 0, 0, 0, 186] },
      semana: { total: 1240000, kg: 520, orders: 14, bars: [120, 210, 95, 260, 180, 189, 186] },
      mes: { total: 4380000, kg: 1910, orders: 52, bars: [980, 1150, 1010, 1240] },
    },
    top: [
      { n: 'Papa pastusa', v: 520000, q: '290 kg' },
      { n: 'Tomate chonto', v: 410000, q: '170 kg' },
      { n: 'Plátano hartón', v: 310000, q: '150 kg' },
    ],
    recent: [
      { who: 'Fruver El Campo', what: 'Tomate chonto · 40 kg', v: 96000, when: 'Hoy 9:20 a. m.' },
      { who: 'Tienda Doña Rosa', what: 'Mora · 12 kg', v: 54000, when: 'Hoy 8:05 a. m.' },
      { who: 'Restaurante Sazón', what: 'Papa pastusa · 20 kg', v: 36000, when: 'Ayer 4:40 p. m.' },
    ],
  },
  tienda: {
    inventory: [
      { n: 'Pan tajado', q: 8, u: 'unidad', price: 6500, days: 0 },
      { n: 'Yogur 1 L', q: 6, u: 'unidad', price: 9000, days: 1 },
      { n: 'Banano', q: 12, u: 'kg', price: 2800, days: 2 },
      { n: 'Queso campesino', q: 4, u: 'libra', price: 11000, days: 3 },
      { n: 'Leche entera 1 L', q: 20, u: 'unidad', price: 4800, days: 6 },
    ],
    sales: {
      hoy: { total: 142500, kg: 18, orders: 9, bars: [0, 0, 0, 0, 0, 0, 142] },
      semana: { total: 980000, kg: 120, orders: 61, bars: [110, 150, 120, 160, 140, 158, 142] },
      mes: { total: 3650000, kg: 470, orders: 236, bars: [820, 900, 960, 970] },
    },
    top: [
      { n: 'Pan tajado', v: 310000, q: '62 unidades' },
      { n: 'Yogur 1 L', v: 240000, q: '40 unidades' },
      { n: 'Banano', v: 120000, q: '55 kg' },
    ],
    recent: [
      { who: 'Laura M.', what: 'Pan tajado x 2 · Yogur x 1', v: 13500, when: 'Hoy 7:10 p. m. · Hora SADYA' },
      { who: 'Andrés P.', what: 'Banano · 3 kg', v: 5900, when: 'Hoy 5:45 p. m.' },
      { who: 'Camila R.', what: 'Queso campesino · 1 libra', v: 8800, when: 'Ayer 6:30 p. m.' },
    ],
  },
};

export const findRef = (name) => CATALOG.find((c) => c.n.toLowerCase() === (name || '').trim().toLowerCase());

// "6 unidades", "1 libra", "40 kg"
export const qtyText = (q, u) => {
  if (q === 1 || u === 'kg') return `${q} ${u}`;
  return `${q} ${u.endsWith('d') ? `${u}es` : `${u}s`}`;
};

// ── Productos reales del vendedor ─────────────────────────
export const daysUntil = (iso) => {
  const t = new Date(); t.setHours(0, 0, 0, 0);
  const d = new Date(`${String(iso).slice(0, 10)}T00:00:00`);
  return Math.round((d - t) / 86400000);
};

// "Vendido por kg" -> "kg"
export const unitOf = (p) => (/^Vendido por (.+)$/i.exec(p.descripcion || '')?.[1] || 'unidad');

// Pasa un producto de la base de datos al formato que usa el inicio
export function normalizeProduct(p) {
  const price = Number(p.costo_original);
  const promo = p.costo_con_descuento ? Number(p.costo_con_descuento) : null;
  return {
    id: p.id_producto,
    n: p.nombre_producto,
    q: p.cantidad_disponible,
    u: unitOf(p),
    price,
    promo,
    days: daysUntil(p.fecha_vencimiento),
    active: [1, 4, 6].includes(p.id_estado) && p.cantidad_disponible > 0,
    raw: p,
  };
}
