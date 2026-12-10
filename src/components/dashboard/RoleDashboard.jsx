// "Mi inicio": panel propio para cada tipo de usuario, con lo que a cada uno le interesa.
// Basado en la lista de beneficios por perfil de LEO (28 nov 2026) y la paleta cielo.
// Mientras no existan pedidos, viajes ni precios reales, las cifras son de ejemplo y lo dicen.
import {
  Sprout, Store, Bike, Truck, ShoppingBasket, HeartHandshake, ArrowRight, Plus, Package,
  TrendingUp, Clock, MapPin, Star, Wallet, Gift, BarChart3, Route, Percent, ChefHat, Info,
} from 'lucide-react';
import campesinoImg from '../../assets/familia/15-Campesino.webp';
import tenderoImg from '../../assets/familia/13-Tendero.webp';
import domiciliarioImg from '../../assets/familia/14-Domiciliario.webp';
import transportadorImg from '../../assets/familia/16-Transportador.webp';
import clienteImg from '../../assets/familia/17-Cliente.webp';
import fundacionImg from '../../assets/familia/18-Fundacion.webp';
import SellerHome from '../seller/SellerHome';

// Normaliza los nombres de rol que vienen de la base de datos
const roleKey = (rol) => {
  const r = (rol || 'Cliente').toLowerCase();
  if (r.startsWith('campesino') || r.startsWith('productor')) return 'campesino';
  if (r.startsWith('tienda') || r.startsWith('tendero')) return 'tienda';
  if (r.startsWith('domiciliario')) return 'domiciliario';
  if (r.startsWith('transportador')) return 'transportador';
  if (r.startsWith('fundaci')) return 'fundacion';
  return 'cliente';
};

const ROLES = {
  campesino: {
    label: 'Campesino', icon: Sprout, img: campesinoImg,
    title: 'Tu cosecha, vendida a tiempo',
    sub: 'Publica lo que tienes, mira los precios del día y consigue transporte sin intermediarios.',
    actions: [
      { t: 'Publicar cosecha', icon: Plus, go: 'seller-products', main: true },
      { t: 'Mis productos', icon: Package, go: 'seller-products' },
      { t: 'Pedir transporte', icon: Truck, soon: true },
    ],
    stats: [
      { v: '6', t: 'productos publicados' },
      { v: '120 kg', t: 'vendidos esta semana' },
      { v: '$840.000', t: 'en ventas del mes' },
      { v: '38 kg', t: 'que no se perdieron' },
    ],
    panel: {
      title: 'Precios de hoy en la plaza', icon: TrendingUp,
      note: 'Pronto con los precios oficiales del DANE (SIPSA) para que decidas cuándo y a cuánto vender.',
      kind: 'prices',
      rows: [
        { n: 'Papa pastusa', u: 'kg', p: '$1.950', d: '+4%' },
        { n: 'Tomate chonto', u: 'kg', p: '$2.600', d: '-6%' },
        { n: 'Cebolla cabezona', u: 'kg', p: '$2.100', d: '+2%' },
        { n: 'Plátano hartón', u: 'kg', p: '$2.300', d: '0%' },
        { n: 'Mora de Castilla', u: 'kg', p: '$4.800', d: '-3%' },
      ],
    },
    side: {
      title: 'Transportadores cerca de tu finca', icon: Truck,
      items: [
        { t: 'Camión 3,5 t', d: 'Pasa por Fusagasugá el jueves · cupo 1.200 kg' },
        { t: 'Furgón refrigerado', d: 'Ruta Chía - Bogotá el sábado · cupo 800 kg' },
      ],
    },
  },
  tienda: {
    label: 'Tienda', icon: Store, img: tenderoImg,
    title: 'Lo que vence pronto, vendido hoy',
    sub: 'Pon en promoción lo que se te iba a perder, llega a clientes nuevos y compra directo al campesino.',
    actions: [
      { t: 'Publicar producto', icon: Plus, go: 'seller-products', main: true },
      { t: 'Mis productos', icon: Package, go: 'seller-products' },
      { t: 'Activar Hora SADYA', icon: Clock, soon: true },
    ],
    stats: [
      { v: '14', t: 'productos en promoción' },
      { v: '5', t: 'vencen hoy' },
      { v: '$1,2 M', t: 'vendidos esta semana' },
      { v: '23', t: 'clientes nuevos' },
    ],
    panel: {
      title: 'Ponlos en promoción antes de que venzan', icon: Percent,
      note: 'SADYA te sugiere el descuento según los días que le quedan a cada producto.',
      kind: 'expiring',
      rows: [
        { n: 'Pan tajado integral', q: '8 unidades', w: 'Vence hoy', s: '50%' },
        { n: 'Yogur de mora 1 L', q: '6 unidades', w: 'Vence mañana', s: '40%' },
        { n: 'Banano maduro', q: '12 kg', w: '2 días', s: '35%' },
        { n: 'Queso campesino', q: '4 libras', w: '3 días', s: '25%' },
      ],
    },
    side: {
      title: 'Compra directo al campesino', icon: Sprout,
      items: [
        { t: 'Tomate chonto · 200 kg', d: 'Finca La Esperanza, Fusagasugá · $2.200 kg' },
        { t: 'Papa criolla · 150 kg', d: 'Vereda El Rosal, Subachoque · $2.900 kg' },
      ],
    },
  },
  domiciliario: {
    label: 'Domiciliario', icon: Bike, img: domiciliarioImg,
    title: 'Pedidos cerca de ti, cuando quieras',
    sub: 'Activa tu disponibilidad, toma los pedidos más cercanos y recibe tu pago seguro.',
    toggle: true,
    actions: [
      { t: 'Ver pedidos cerca', icon: MapPin, main: true, soon: true },
      { t: 'Mis ganancias', icon: Wallet, soon: true },
      { t: 'Mi perfil', icon: Bike, go: 'profile' },
    ],
    stats: [
      { v: '7', t: 'entregas hoy' },
      { v: '$186.000', t: 'ganados esta semana' },
      { v: '4,9', t: 'calificación', icon: Star },
      { v: '42 km', t: 'recorridos hoy' },
    ],
    panel: {
      title: 'Pedidos disponibles cerca de ti', icon: MapPin,
      note: 'Ordenados por cercanía a tu ubicación actual.',
      kind: 'jobs',
      rows: [
        { n: 'Panadería La Espiga → Chapinero', d: '1,2 km', p: '$6.500' },
        { n: 'Fruver El Campo → Teusaquillo', d: '2,4 km', p: '$8.000' },
        { n: 'Supermercado Don Luis → Galerías', d: '3,1 km', p: '$9.500' },
      ],
    },
    side: {
      title: 'Tu bono de la semana', icon: Gift, progress: { done: 25, goal: 30, t: 'entregas para ganar $40.000 extra' },
    },
  },
  transportador: {
    label: 'Transportador', icon: Truck, img: transportadorImg,
    title: 'Viajes con carga, sin intermediarios',
    sub: 'Encuentra fletes de alimentos desde las fincas, evita volver vacío y cobra por la plataforma.',
    actions: [
      { t: 'Ver viajes disponibles', icon: Route, main: true, soon: true },
      { t: 'Mis viajes', icon: Truck, soon: true },
      { t: 'Mi vehículo', icon: Package, go: 'profile' },
    ],
    stats: [
      { v: '9', t: 'viajes disponibles' },
      { v: '4', t: 'viajes este mes' },
      { v: '$2,1 M', t: 'ingresos del mes' },
      { v: '180 km', t: 'sin ir vacío' },
    ],
    panel: {
      title: 'Viajes disponibles', icon: Route,
      note: 'Fletes de campesinos y tiendas que necesitan mover alimentos.',
      kind: 'jobs',
      rows: [
        { n: 'Fusagasugá → Corabastos · 1.100 kg', d: 'Jueves 5:00 a. m.', p: '$420.000' },
        { n: 'Chía → Bogotá norte · 600 kg', d: 'Sábado 6:00 a. m.', p: '$230.000' },
        { n: 'Subachoque → Engativá · 900 kg', d: 'Lunes 4:30 a. m.', p: '$350.000' },
      ],
    },
    side: {
      title: 'Viaje de regreso con carga', icon: Route,
      items: [
        { t: 'Corabastos → Fusagasugá', d: 'Insumos para 2 fincas · 400 kg · $160.000' },
      ],
    },
  },
  cliente: {
    label: 'Cliente', icon: ShoppingBasket, img: clienteImg,
    title: 'Tus promociones de hoy',
    sub: 'Comida buena que vence pronto, en tiendas de tu barrio, hasta 60% más barata.',
    actions: [
      { t: 'Ver promociones cerca', icon: Percent, go: 'promos', main: true },
      { t: 'Mis pedidos', icon: Package, soon: true },
      { t: 'Mi perfil', icon: ShoppingBasket, go: 'profile' },
    ],
    stats: [
      { v: '$68.500', t: 'ahorrados este mes' },
      { v: '9 kg', t: 'de comida que salvaste' },
      { v: '6', t: 'compras' },
      { v: '120', t: 'puntos SADYA', icon: Star },
    ],
    panel: {
      title: 'Promociones cerca de ti', icon: Percent,
      note: 'Según tu dirección. En la Hora SADYA (6:00 a 8:00 p. m.) bajan todavía más.',
      kind: 'promos',
      rows: [
        { n: 'Pan artesanal x 6', s: 'Panadería La Espiga · 300 m', p: '$4.500', b: '$9.000', off: '50%' },
        { n: 'Fresas 500 g', s: 'Fruver El Campo · 650 m', p: '$3.900', b: '$6.500', off: '40%' },
        { n: 'Yogur griego 1 L', s: 'Súper Don Luis · 900 m', p: '$7.200', b: '$12.000', off: '40%' },
      ],
    },
    side: {
      title: 'Receta de la semana', icon: ChefHat,
      items: [
        { t: 'Batido de banano maduro y avena', d: 'Aprovecha el banano que ya está pintón. 5 minutos.' },
      ],
    },
  },
  fundacion: {
    label: 'Fundación', icon: HeartHandshake, img: fundacionImg,
    title: 'Alimentos para tu comunidad',
    sub: 'Recibe donaciones aptas para consumo, coordina la recogida y mide el impacto de tu trabajo.',
    actions: [
      { t: 'Ver donaciones', icon: Gift, main: true, soon: true },
      { t: 'Programar recogida', icon: Truck, soon: true },
      { t: 'Reportes de impacto', icon: BarChart3, soon: true },
    ],
    stats: [
      { v: '340 kg', t: 'alimentos recibidos' },
      { v: '85', t: 'familias atendidas' },
      { v: '3', t: 'donaciones por recoger' },
      { v: '12', t: 'donantes activos' },
    ],
    panel: {
      title: 'Donaciones disponibles para recoger', icon: Gift,
      note: 'Las donaciones se activan en una fase posterior. Así se verán.',
      kind: 'jobs',
      rows: [
        { n: 'Frutas y verduras · 45 kg', d: 'Fruver El Campo · hoy antes de 7:00 p. m.', p: 'Recoger' },
        { n: 'Pan del día · 60 unidades', d: 'Panadería La Espiga · mañana 8:00 a. m.', p: 'Recoger' },
        { n: 'Lácteos · 20 unidades', d: 'Súper Don Luis · jueves', p: 'Recoger' },
      ],
    },
    side: {
      title: 'Tu impacto este mes', icon: BarChart3,
      items: [
        { t: '1.020 platos servidos', d: 'Equivalente a los alimentos recibidos' },
        { t: '0,8 t de CO₂ evitadas', d: 'Por comida que no fue a la basura' },
      ],
    },
  },
};

function Stat({ v, t, icon: Icon }) {
  return (
    <div className="flex flex-col gap-1 rounded-[20px] border border-borde bg-white p-5">
      <span className="flex items-center gap-1.5 font-display text-[28px] font-bold leading-none text-cielo-noche">
        {v}{Icon && <Icon className="h-5 w-5 fill-sol text-sol" />}
      </span>
      <span className="text-sm text-tinta-suave">{t}</span>
    </div>
  );
}

function PanelRows({ kind, rows }) {
  if (kind === 'prices') {
    return (
      <table className="w-full text-left text-[15px]">
        <thead>
          <tr className="border-b border-borde text-[13px] text-tinta-suave">
            <th className="py-2 font-semibold">Producto</th>
            <th className="py-2 text-right font-semibold">Precio</th>
            <th className="py-2 text-right font-semibold">Vs. semana pasada</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.n} className="border-b border-borde/60 last:border-0">
              <td className="py-3 font-semibold text-tinta">{r.n}</td>
              <td className="py-3 text-right text-tinta">{r.p} <span className="text-tinta-suave">/{r.u}</span></td>
              <td className={`py-3 text-right font-semibold ${r.d.startsWith('+') ? 'text-cielo' : r.d.startsWith('-') ? 'text-tinta-suave' : 'text-tinta'}`}>{r.d}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }
  if (kind === 'expiring') {
    return (
      <ul className="flex flex-col divide-y divide-borde">
        {rows.map((r) => (
          <li key={r.n} className="flex flex-wrap items-center gap-3 py-3">
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="font-semibold text-tinta">{r.n}</span>
              <span className="text-sm text-tinta-suave">{r.q} · {r.w}</span>
            </span>
            <span className="rounded-full bg-celeste px-3 py-1 text-sm font-semibold text-cielo">Sugerido -{r.s}</span>
            <button type="button" className="cursor-pointer rounded-full bg-cielo px-4 py-2 text-sm font-semibold text-white hover:bg-cielo-noche">Publicar</button>
          </li>
        ))}
      </ul>
    );
  }
  if (kind === 'promos') {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {rows.map((r) => (
          <div key={r.n} className="flex flex-col gap-1 rounded-2xl border border-borde bg-bruma p-4">
            <span className="self-start rounded-full bg-cielo px-2.5 py-0.5 text-xs font-bold text-white">-{r.off}</span>
            <span className="mt-1 font-semibold text-tinta">{r.n}</span>
            <span className="text-[13px] text-tinta-suave">{r.s}</span>
            <span className="mt-1 flex items-baseline gap-2">
              <span className="font-display text-xl font-bold text-cielo-noche">{r.p}</span>
              <span className="text-sm text-tinta-suave line-through">{r.b}</span>
            </span>
          </div>
        ))}
      </div>
    );
  }
  return (
    <ul className="flex flex-col divide-y divide-borde">
      {rows.map((r) => (
        <li key={r.n} className="flex flex-wrap items-center gap-3 py-3">
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="font-semibold text-tinta">{r.n}</span>
            <span className="text-sm text-tinta-suave">{r.d}</span>
          </span>
          <span className="font-display text-lg font-bold text-cielo-noche">{r.p}</span>
        </li>
      ))}
    </ul>
  );
}

function SidePanel({ side }) {
  const Icon = side.icon;
  return (
    <div className="flex flex-col gap-3 rounded-[22px] border border-borde bg-white p-5">
      <h3 className="flex items-center gap-2 font-display text-lg font-bold text-cielo-noche">
        <Icon className="h-5 w-5 text-cielo" /> {side.title}
      </h3>
      {side.progress && (
        <div className="flex flex-col gap-2">
          <div className="h-3 overflow-hidden rounded-full bg-celeste">
            <div className="h-full rounded-full bg-cielo" style={{ width: `${(side.progress.done / side.progress.goal) * 100}%` }} />
          </div>
          <span className="text-sm text-tinta">
            <b>{side.progress.done} de {side.progress.goal}</b> {side.progress.t}
          </span>
        </div>
      )}
      {side.items?.map((i) => (
        <div key={i.t} className="flex flex-col rounded-2xl bg-bruma p-3.5">
          <span className="font-semibold text-tinta">{i.t}</span>
          <span className="text-sm text-tinta-suave">{i.d}</span>
        </div>
      ))}
    </div>
  );
}

// Los beneficios de cada perfil (lista de LEO), resumidos en cuatro
const BENEFITS = {
  campesino: ['Vende a tiempo y pierde menos cosecha', 'Vende también lo que no pasa por calibre', 'Precios actualizados para decidir', 'Incentivos por donar alimentos'],
  tienda: ['Gana con lo que está por vencer', 'Más rotación y mejor inventario', 'Clientes nuevos del barrio', 'Incentivos por donar alimentos'],
  domiciliario: ['Pedidos permanentes y cercanos', 'Horario flexible', 'Pagos seguros y a tiempo', 'Bonos por cumplimiento'],
  transportador: ['Fletes constantes de alimentos', 'Menos viajes vacíos', 'Pagos seguros por la plataforma', 'Bonificaciones por cumplimiento'],
  cliente: ['Hasta 60% menos en tu mercado', 'Información clara de cada producto', 'Apoyas a campesinos y tiendas', 'Puntos y descuentos exclusivos'],
  fundacion: ['Alimentos aptos para consumo', 'Menos tiempo buscando donantes', 'Recogida con rutas inteligentes', 'Reportes de impacto social'],
};

export default function RoleDashboard({ user, onNavigate, onSoon }) {
  const key = roleKey(user?.rol);
  if (key === 'campesino' || key === 'tienda') {
    return <SellerHome user={user} kind={key} onNavigate={onNavigate} />;
  }
  const role = ROLES[key];
  const RoleIcon = role.icon;
  const PanelIcon = role.panel.icon;
  const name = (user?.nombres || '').split(' ')[0] || 'vecino';

  const runAction = (a) => {
    if (a.soon) return onSoon?.(a.t);
    onNavigate?.(a.go);
  };

  return (
    <div className="pb-16">
      {/* Saludo con la foto del perfil */}
      <section className="bg-gradient-to-b from-cielo to-cielo-claro">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-8 px-4 pt-10 pb-16 sm:px-6 lg:px-8">
          <div className="flex min-w-0 flex-[1_1_460px] flex-col gap-4 text-white">
            <span className="flex items-center gap-2 self-start rounded-full border border-white/40 bg-white/20 px-3.5 py-1.5 text-sm font-semibold">
              <RoleIcon className="h-4 w-4" /> Mi inicio · {role.label}
            </span>
            <h1 className="font-display text-3xl font-bold leading-tight sm:text-[42px]">
              Hola, {name}. {role.title}
            </h1>
            <p className="max-w-xl text-lg text-white">{role.sub}</p>
            {role.toggle && (
              <label className="flex cursor-pointer items-center gap-3 self-start rounded-full bg-white/15 px-4 py-2">
                <input type="checkbox" defaultChecked className="peer sr-only" />
                <span className="relative h-6 w-11 rounded-full bg-white/40 transition peer-checked:bg-white after:absolute after:top-1 after:left-1 after:h-4 after:w-4 after:rounded-full after:bg-cielo after:transition peer-checked:after:translate-x-5" />
                <span className="font-semibold">Disponible para pedidos</span>
              </label>
            )}
            <div className="flex flex-wrap gap-3 pt-1">
              {role.actions.map((a) => {
                const Icon = a.icon;
                return (
                  <button
                    key={a.t}
                    type="button"
                    onClick={() => runAction(a)}
                    className={`flex cursor-pointer items-center gap-2 rounded-full px-5 py-3 text-[15px] font-semibold ${a.main ? 'bg-white text-cielo-noche hover:bg-celeste' : 'border-[1.5px] border-white text-white hover:bg-white/10'}`}
                  >
                    <Icon className="h-4 w-4" /> {a.t}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="hidden h-56 min-w-0 flex-[0_1_340px] overflow-hidden rounded-[26px] shadow-[0_20px_50px_rgba(14,63,122,0.35)] md:block">
            <img src={role.img} alt="" className="h-full w-full object-cover" />
          </div>
        </div>
      </section>

      {/* Cifras del perfil */}
      <section aria-label="Tus cifras" className="relative mx-auto -mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {role.stats.map((s) => <Stat key={s.t} {...s} />)}
        </div>
        <p className="mt-2 flex items-center gap-1.5 text-[13px] text-tinta-suave">
          <Info className="h-3.5 w-3.5" /> Cifras de ejemplo mientras se conectan tus datos reales.
        </p>
      </section>

      {/* Panel principal y panel lateral */}
      <section className="mx-auto mt-8 grid max-w-7xl grid-cols-1 gap-5 px-4 sm:px-6 lg:grid-cols-[1fr_340px] lg:px-8">
        <div className="flex flex-col gap-3 rounded-[22px] border border-borde bg-white p-5 sm:p-6">
          <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-cielo-noche">
            <PanelIcon className="h-6 w-6 text-cielo" /> {role.panel.title}
          </h2>
          <p className="text-[15px] text-tinta-suave">{role.panel.note}</p>
          <PanelRows kind={role.panel.kind} rows={role.panel.rows} />
        </div>
        <div className="flex flex-col gap-5">
          <SidePanel side={role.side} />
          <div className="flex flex-col gap-3 rounded-[22px] bg-cielo-noche p-5 text-white">
            <h3 className="font-display text-lg font-bold">Lo que ganas en SADYA</h3>
            <ul className="flex flex-col gap-2">
              {BENEFITS[key].map((b) => (
                <li key={b} className="flex items-start gap-2 text-[15px]">
                  <ArrowRight className="mt-1 h-4 w-4 flex-none text-blue-200" /> {b}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
