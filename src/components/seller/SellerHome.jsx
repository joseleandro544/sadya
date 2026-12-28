// Inicio de vendedores (campesino y tienda): alertas de vencimiento, avisos,
// promociones sugeridas, consulta de ventas y precios frente a la plaza.
// Datos de ejemplo hasta conectar pedidos reales y SIPSA-DANE.
import { useEffect, useState } from 'react';
import {
  Plus, Package, AlertTriangle, Bell, Percent, BarChart3, Check, Info, Landmark,
} from 'lucide-react';
import campesinoImg from '../../assets/familia/15-Campesino.webp';
import tenderoImg from '../../assets/familia/13-Tendero.webp';
import { DEMO, expiryLevel, money, roundPrice, findRef, qtyText } from './sellerData';
import { apiFetch } from '../../api';
import useSellerProducts from './useSellerProducts';
import EditProductModal from './EditProductModal';

const COPY = {
  campesino: {
    label: 'Campesino', img: campesinoImg,
    title: 'Tu cosecha, vendida a tiempo',
    sub: 'Publica tus productos con solo 3 toques y genera ganancias.',
  },
  tienda: {
    label: 'Tienda', img: tenderoImg,
    title: 'Lo que vence pronto, vendido hoy',
    sub: 'Te avisamos antes de que algo se venza, te sugerimos el descuento y ves tus ventas al día.',
  },
};

const PERIODS = [['hoy', 'Hoy'], ['semana', 'Esta semana'], ['mes', 'Este mes']];
const BAR_LABELS = { hoy: ['', '', '', '', '', '', 'Hoy'], semana: ['Vie', 'Sáb', 'Dom', 'Lun', 'Mar', 'Mié', 'Jue'], mes: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'] };

function Card({ title, icon: Icon, children, right, id }) {
  return (
    <section id={id} className="flex flex-col gap-4 rounded-[22px] border border-borde bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold text-cielo-noche sm:text-2xl">
          <Icon className="h-6 w-6 text-cielo" /> {title}
        </h2>
        {right}
      </div>
      {children}
    </section>
  );
}

// Avisos por correo: el vendedor escribe su correo y los activa.
function EmailAlerts({ user }) {
  const [email, setEmail] = useState(user?.email || '');
  const [on, setOn] = useState(false);
  const [msg, setMsg] = useState({ ok: true, t: '' });
  const [busy, setBusy] = useState(false);
  const valid = /^\S+@\S+\.\S+$/.test(email.trim());

  useEffect(() => {
    let alive = true;
    apiFetch('/api/alerts/email').then((r) => r.json()).then((b) => {
      if (alive && b.status === 'ok') { setOn(b.data.enabled); setEmail(b.data.email || ''); }
    }).catch(() => {});
    return () => { alive = false; };
  }, []);

  const save = async (nextOn, nextEmail) => {
    setBusy(true); setMsg({ ok: true, t: '' });
    try {
      const res = await apiFetch('/api/alerts/email', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: nextOn, email: nextEmail }),
      });
      const b = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(b.message || 'No se pudo guardar.');
      setOn(nextOn);
      setMsg({ ok: true, t: nextOn ? `Listo. Te escribiremos a ${nextEmail.trim()}.` : 'Avisos por correo apagados.' });
    } catch (e) { setMsg({ ok: false, t: e.message }); } finally { setBusy(false); }
  };

  const sendTest = async () => {
    setBusy(true); setMsg({ ok: true, t: '' });
    try {
      const res = await apiFetch('/api/alerts/email/test', { method: 'POST' });
      const b = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(b.message || 'No se pudo enviar.');
      setMsg({ ok: true, t: b.message });
    } catch (e) { setMsg({ ok: false, t: e.message }); } finally { setBusy(false); }
  };

  return (
    <div className="flex flex-col gap-3 border-t border-borde pt-4">
      <label className="flex cursor-pointer items-center justify-between gap-3">
        <span className="flex flex-col">
          <span className="font-semibold text-tinta">Avisos por correo</span>
          <span className="text-sm text-tinta-suave">Un correo cada mañana si tienes productos que vencen en 3 días o menos.</span>
        </span>
        <input type="checkbox" checked={on} disabled={busy} onChange={() => (on ? save(false, email) : setOn(true))} className="peer sr-only" />
        <span className="relative h-6 w-11 flex-none rounded-full bg-borde transition peer-checked:bg-cielo after:absolute after:top-1 after:left-1 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-5" />
      </label>
      {on && (
        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-tinta">¿A qué correo te escribimos?</span>
          <div className="flex flex-wrap gap-2">
            <input type="email" value={email} onChange={(e) => { setEmail(e.target.value); setMsg({ ok: true, t: '' }); }} placeholder="tucorreo@ejemplo.com" className="min-w-0 flex-1 rounded-2xl border-[1.5px] border-borde px-4 py-2.5 outline-none focus:border-cielo" />
            <button type="button" disabled={!valid || busy} onClick={() => save(true, email)} className="cursor-pointer rounded-full bg-cielo px-5 py-2.5 text-sm font-semibold text-white hover:bg-cielo-noche disabled:opacity-40">Guardar</button>
          </div>
          <button type="button" disabled={!valid || busy} onClick={sendTest} className="self-start cursor-pointer text-sm font-semibold text-cielo hover:underline disabled:opacity-40">Enviarme un correo de prueba</button>
        </div>
      )}
      {msg.t && (
        <span className={`flex items-center gap-1.5 text-sm font-semibold ${msg.ok ? 'text-cielo' : 'text-red-700'}`}>
          {msg.ok && <Check className="h-4 w-4" />} {msg.t}
        </span>
      )}
    </div>
  );
}

export default function SellerHome({ user, kind, onNavigate }) {
  const copy = COPY[kind];
  const data = DEMO[kind]; // solo las ventas siguen siendo de ejemplo (aún no hay pedidos)
  const name = (user?.nombres || '').split(' ')[0] || 'vecino';
  const { products, loading, error, update, reload } = useSellerProducts(user?.id);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(null);
  const [actionError, setActionError] = useState('');
  const [period, setPeriod] = useState('semana');

  const active = products.filter((p) => p.active);
  const sellable = active.filter((p) => p.days >= 0).sort((a, b) => a.days - b.days);
  const expired = active.filter((p) => p.days < 0);
  const urgent = sellable.filter((p) => p.days <= 2 && !p.promo);
  const inPromo = sellable.filter((p) => p.promo);
  const soon = sellable.filter((p) => p.days <= 3);
  const sales = data.sales[period];
  const maxBar = Math.max(...sales.bars, 1);

  const setPromo = async (p, price) => {
    setBusy(p.id); setActionError('');
    try { await update(p.id, { costo_con_descuento: price }); } catch (e) { setActionError(e.message); } finally { setBusy(null); }
  };

  const notices = [
    ...urgent.map((p) => {
      return { icon: AlertTriangle, t: `${p.n} ${expiryLevel(p.days).t.toLowerCase()}`, d: 'Considera ponerlo en promoción.', strong: true };
    }),
    ...expired.map((p) => ({ icon: AlertTriangle, t: `${p.n} ya venció`, d: 'Ya no se puede vender. Dónalo o descártalo en Mis productos.', strong: true })),
  ];

  const unitLabel = kind === 'campesino' ? 'kg vendidos' : 'productos vendidos';

  return (
    <div className="pb-16">
      {/* Saludo */}
      <section className="bg-gradient-to-b from-cielo to-cielo-claro">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-8 px-4 pt-10 pb-16 sm:px-6 lg:px-8">
          <div className="flex min-w-0 flex-[1_1_460px] flex-col gap-4 text-white">
            <h1 className="font-display text-3xl font-bold leading-tight sm:text-[42px]">Hola, {name}. {copy.title}</h1>
            <p className="max-w-xl text-lg">{copy.sub}</p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button type="button" onClick={() => onNavigate('quick-publish')} className="flex cursor-pointer items-center gap-2 rounded-full bg-white px-6 py-3.5 text-base font-semibold text-cielo-noche hover:bg-celeste">
                <Plus className="h-5 w-5" /> Publicar producto
              </button>
              <button type="button" onClick={() => onNavigate('seller-products')} className="flex cursor-pointer items-center gap-2 rounded-full border-[1.5px] border-white px-6 py-3.5 text-base font-semibold text-white hover:bg-white/10">
                <Package className="h-5 w-5" /> Mis productos
              </button>
            </div>
          </div>
          <div className="hidden h-56 min-w-0 flex-[0_1_340px] overflow-hidden rounded-[26px] shadow-[0_20px_50px_rgba(14,63,122,0.35)] md:block">
            <img src={copy.img} alt="" className="h-full w-full object-cover" />
          </div>
        </div>
      </section>

      <div className="relative mx-auto -mt-8 flex max-w-7xl flex-col gap-5 px-4 sm:px-6 lg:px-8">
        {/* Alerta principal */}
        {urgent.length > 0 && (
          <a href="#vencimientos" className="flex flex-wrap items-center gap-3 rounded-[20px] border border-amber-200 bg-amber-50 p-4 shadow-[0_10px_30px_rgba(14,63,122,0.08)] sm:p-5">
            <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-amber-100 text-amber-700">
              <AlertTriangle className="h-5 w-5" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="font-semibold text-tinta">
                {urgent.length === 1 ? 'Tienes 1 producto que vence' : `Tienes ${urgent.length} productos que vencen`} en 2 días o menos
              </span>
              <span className="text-sm text-tinta-suave">Ponlos en promoción y no pierdas tu dinero.</span>
            </span>
            <span className="w-full rounded-full bg-cielo px-4 py-2 text-center text-sm font-semibold text-white sm:w-auto">Ver y poner en promoción</span>
          </a>
        )}

        {error && <p className="rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        {/* Mi inventario de un vistazo (datos reales) */}
        <section aria-label="Mi inventario" className="grid grid-cols-3 gap-3">
          {[[sellable.length, 'a la venta'], [soon.length, 'vencen en 3 días o menos'], [inPromo.length, 'en promoción']].map(([v, t]) => (
            <div key={t} className="flex flex-col gap-0.5 rounded-[20px] border border-borde bg-white p-4">
              <span className="font-display text-[28px] font-bold leading-none text-cielo-noche">{loading ? '…' : v}</span>
              <span className="text-sm text-tinta-suave">{t}</span>
            </div>
          ))}
        </section>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_360px]">
          {/* Alertas de vencimiento + promociones sugeridas */}
          <Card id="vencimientos" title="Por vencer y promoción sugerida" icon={Percent}>
            <p className="-mt-2 text-[15px] text-tinta-suave">
              Estos productos vencen pronto. Un descuento ayuda a venderlos a tiempo.
            </p>
            {actionError && <p className="rounded-2xl bg-red-50 p-3 text-sm text-red-700">{actionError}</p>}
            {!loading && sellable.length === 0 ? (
              <div className="flex flex-col items-start gap-3 rounded-2xl bg-bruma p-5">
                <span className="font-semibold text-tinta">Aún no tienes productos a la venta</span>
                <span className="text-sm text-tinta-suave">Publica el primero en 3 toques y aquí verás cuándo vence y qué descuento ponerle.</span>
                <button type="button" onClick={() => onNavigate('quick-publish')} className="flex cursor-pointer items-center gap-2 rounded-full bg-cielo px-5 py-2.5 text-sm font-semibold text-white hover:bg-cielo-noche">
                  <Plus className="h-4 w-4" /> Publicar mi primer producto
                </button>
              </div>
            ) : (
              <ul className="flex flex-col divide-y divide-borde">
                {sellable.map((p) => {
                  const lvl = expiryLevel(p.days);
                  return (
                    <li key={p.id} className="flex flex-wrap items-center gap-3 py-3.5">
                      <span className={`h-3 w-3 flex-none rounded-full ${lvl.dot}`} />
                      <span className="flex min-w-[160px] flex-1 flex-col">
                        <span className="font-semibold text-tinta">{p.n}</span>
                        <span className="text-sm text-tinta-suave">{qtyText(p.q, p.u)} · {money(p.price)} por {p.u}</span>
                      </span>
                      <span className={`rounded-full border px-3 py-1 text-[13px] font-semibold ${lvl.cls}`}>{lvl.t}</span>
                      {p.promo ? (
                        <span className="flex items-center gap-2">
                          <span className="flex items-center gap-1.5 rounded-full bg-celeste px-4 py-2 text-sm font-semibold text-cielo">
                            <Check className="h-4 w-4" /> En promoción a {money(p.promo)}
                          </span>
                          <button type="button" disabled={busy === p.id} onClick={() => setPromo(p, null)} className="cursor-pointer text-sm font-semibold text-tinta-suave hover:text-cielo hover:underline">
                            Quitar
                          </button>
                        </span>
                      ) : (
                        <button type="button" onClick={() => setEditing(p.raw)} className="cursor-pointer rounded-full bg-cielo px-4 py-2 text-sm font-semibold text-white hover:bg-cielo-noche">
                          Ajustar descuento
                        </button>
                      )}
                      {!p.promo && p.days <= 3 && (
                        <span className="w-full pl-6 text-[13px] text-tinta-suave">Sugerencia: considera un descuento, para tener mayor publicidad.</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          {/* Avisos */}
          <Card title="Avisos" icon={Bell}>
            {notices.length === 0 ? (
              <p className="-mt-1 rounded-2xl bg-bruma p-3.5 text-[15px] text-tinta-suave">
                {loading ? 'Revisando tus productos…' : 'Todo en orden: no tienes productos por vencer.'}
              </p>
            ) : (
              <ul className="-mt-1 flex flex-col gap-2.5">
                {notices.map((n) => (
                  <li key={n.t} className="flex gap-3 rounded-2xl bg-amber-50 p-3.5">
                    <n.icon className="mt-0.5 h-5 w-5 flex-none text-amber-700" />
                    <span className="flex flex-col">
                      <span className="font-semibold text-tinta">{n.t}</span>
                      <span className="text-sm text-tinta-suave">{n.d}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <EmailAlerts user={user} />
          </Card>
        </div>

        {/* Consulta de ventas */}
        <Card
          title="Mis ventas (ejemplo)"
          icon={BarChart3}
          right={(
            <div className="flex rounded-full border border-borde bg-bruma p-1">
              {PERIODS.map(([k, t]) => (
                <button key={k} type="button" onClick={() => setPeriod(k)} className={`cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-semibold ${period === k ? 'bg-cielo text-white' : 'text-tinta-suave hover:text-cielo'}`}>
                  {t}
                </button>
              ))}
            </div>
          )}
        >
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1fr]">
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-3 gap-3">
                {[[money(sales.total), 'vendido'], [sales.kg, unitLabel], [sales.orders, 'pedidos']].map(([v, t]) => (
                  <div key={t} className="flex flex-col gap-0.5 rounded-2xl bg-bruma p-3.5">
                    <span className="font-display text-xl font-bold text-cielo-noche sm:text-2xl">{v}</span>
                    <span className="text-[13px] text-tinta-suave">{t}</span>
                  </div>
                ))}
              </div>
              <div className="flex h-40 items-end gap-2 rounded-2xl border border-borde p-3" aria-label="Ventas por día">
                {sales.bars.map((b, i) => (
                  <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                    <div className={`w-full max-w-10 rounded-t-lg ${b ? 'bg-cielo' : 'bg-transparent'}`} style={{ height: `${(b / maxBar) * 100}%` }} title={b ? `${money(b * 1000)}` : ''} />
                    <span className="text-[11px] text-tinta-suave">{BAR_LABELS[period][i]}</span>
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-semibold text-tinta">Lo que más vendes</span>
                {data.top.map((t, i) => (
                  <div key={t.n} className="flex items-center justify-between gap-3 text-[15px]">
                    <span className="text-tinta">{i + 1}. {t.n} <span className="text-tinta-suave">· {t.q}</span></span>
                    <span className="font-semibold text-cielo-noche">{money(t.v)}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-sm font-semibold text-tinta">Últimas ventas</span>
              <ul className="flex flex-col divide-y divide-borde rounded-2xl border border-borde px-4">
                {data.recent.map((r) => (
                  <li key={r.when} className="flex items-center justify-between gap-3 py-3">
                    <span className="flex min-w-0 flex-col">
                      <span className="font-semibold text-tinta">{r.who}</span>
                      <span className="text-sm text-tinta-suave">{r.what}</span>
                      <span className="text-xs text-tinta-suave">{r.when}</span>
                    </span>
                    <span className="font-display text-lg font-bold text-cielo-noche">{money(r.v)}</span>
                  </li>
                ))}
              </ul>
              <button type="button" className="mt-1 self-start cursor-pointer text-sm font-semibold text-cielo hover:underline">Descargar mis ventas en Excel</button>
            </div>
          </div>
        </Card>

        {/* Precio frente a la plaza */}
        <Card title="Tu precio frente a la plaza (ejemplo)" icon={Landmark}>
          <p className="-mt-2 text-[15px] text-tinta-suave">
            Comparamos tu precio con el precio mayorista de plazas como Corabastos. Por ahora son precios de ejemplo; pronto serán los oficiales que publica el DANE (SIPSA).
          </p>
          <ul className="flex flex-col divide-y divide-borde">
            <li className="hidden grid-cols-[1.2fr_0.7fr_0.7fr_2fr] gap-3 pb-2 text-[13px] font-semibold text-tinta-suave sm:grid">
              <span>Producto</span><span className="text-right">Tu precio</span><span className="text-right">Plaza hoy</span><span>Sugerencia</span>
            </li>
            {sellable.map((p) => {
              const ref = findRef(p.n);
              let tip = 'Sin precio público: usa tu precio de lista.';
              let refTxt = '—';
              if (ref?.sipsa) {
                const base = kind === 'tienda' ? ref.ref * 1.3 : ref.ref;
                refTxt = money(ref.ref);
                const diff = Math.round(((p.price - base) / base) * 100);
                tip = diff > 8 ? `Estás ${diff}% arriba. Prueba ${money(roundPrice(base))} para vender más rápido.`
                  : diff < -8 ? `Estás ${Math.abs(diff)}% abajo. Podrías cobrar hasta ${money(roundPrice(base))}.`
                    : 'Buen precio para vender rápido.';
              }
              return (
                <li key={p.n} className="grid grid-cols-2 gap-x-3 gap-y-1 py-3 text-[15px] sm:grid-cols-[1.2fr_0.7fr_0.7fr_2fr] sm:items-center">
                  <span className="col-span-2 font-semibold text-tinta sm:col-span-1">{p.n}</span>
                  <span className="text-tinta sm:text-right"><span className="text-tinta-suave sm:hidden">Tu precio: </span>{money(p.price)}</span>
                  <span className="text-tinta sm:text-right"><span className="text-tinta-suave sm:hidden">Plaza: </span>{refTxt}</span>
                  <span className="col-span-2 text-sm text-tinta-suave sm:col-span-1">{tip}</span>
                </li>
              );
            })}
          </ul>
          {kind === 'tienda' && (
            <p className="text-[13px] text-tinta-suave">Para tiendas sumamos un 30% al precio mayorista, que es lo normal al por menor.</p>
          )}
        </Card>

        <p className="flex items-center gap-1.5 text-[13px] text-tinta-suave">
          <Info className="h-3.5 w-3.5" /> Tus productos, vencimientos y promociones son reales. Las ventas y los precios de la plaza son de ejemplo mientras se conectan los pedidos y el DANE.
        </p>
      </div>

      {editing && (
        <EditProductModal
          product={editing}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); reload(); }}
        />
      )}
    </div>
  );
}
