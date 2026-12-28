// Publicar producto en 3 pasos, pensado para el celular:
// 1. ¿Qué vendes? (se llenan solos categoría, unidad y foto)
// 2. ¿Cuánto tienes y cuándo vence? (botones, sin calendario salvo "otra fecha")
// 3. Precio (precio de referencia SIPSA y promoción sugerida según los días)
import { useMemo, useState } from 'react';
import { ArrowLeft, Camera, Check, Minus, Plus, Landmark, Percent } from 'lucide-react';
import { apiFetch } from '../../api';
import { uploadImage } from '../../lib/images';
import { CATALOG, UNITS, suggestDiscount, money, roundPrice, findRef, qtyText } from './sellerData';

const isoDays = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};
const daysUntil = (iso) => {
  const t = new Date(); t.setHours(0, 0, 0, 0);
  const d = new Date(`${iso}T00:00:00`);
  return Math.round((d - t) / 86400000);
};

const WHEN = [['Hoy', 0], ['Mañana', 1], ['En 3 días', 3], ['En una semana', 7]];

function Chip({ on, children, ...p }) {
  return (
    <button type="button" {...p} className={`cursor-pointer rounded-full border-[1.5px] px-4 py-2.5 text-[15px] font-semibold transition ${on ? 'border-cielo bg-cielo text-white' : 'border-borde bg-white text-tinta hover:border-cielo'}`}>
      {children}
    </button>
  );
}

export default function QuickPublish({ kind, onBack, onDone }) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [unit, setUnit] = useState('kg');
  const [cat, setCat] = useState('Verduras');
  const [img, setImg] = useState('');
  const [qty, setQty] = useState(1);
  const [expiry, setExpiry] = useState('');
  const [otherDate, setOtherDate] = useState(false);
  const [price, setPrice] = useState('');
  const [promoText, setPromoText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const ref = findRef(name);
  const popular = useMemo(() => CATALOG.filter((c) => (kind === 'campesino' ? c.sipsa && c.cat !== 'Lácteos' : true)).slice(0, kind === 'campesino' ? 10 : 17), [kind]);
  const matches = name.trim().length >= 2 && !ref
    ? CATALOG.filter((c) => c.n.toLowerCase().includes(name.trim().toLowerCase())).slice(0, 5) : [];

  const pick = (c) => {
    setName(c.n); setUnit(c.u); setCat(c.cat); setImg(c.img);
    setPrice(String(roundPrice(kind === 'tienda' ? c.ref * 1.3 : c.ref)));
  };

  const days = expiry ? daysUntil(expiry) : null;
  const disc = days !== null ? suggestDiscount(days) : { pct: 0 };
  const priceNum = Number(price) || 0;
  const promoNum = Number(promoText) || 0;
  const promoPrice = promoNum > 0 && promoNum < priceNum ? promoNum : null;
  const promoPct = promoPrice ? Math.round((1 - promoPrice / priceNum) * 100) : 0;
  const promoTooHigh = promoNum > 0 && promoNum >= priceNum;
  const refPrice = ref?.sipsa ? ref.ref : null;

  const canNext = (step === 1 && name.trim().length >= 2) || (step === 2 && qty > 0 && expiry && days >= 0) || (step === 3 && priceNum > 0 && !promoTooHigh);

  const onPhoto = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try { setImg(await uploadImage(f, 'productos')); } catch { setError('No se pudo subir la foto. Puedes seguir sin ella.'); }
  };

  const publish = async () => {
    setBusy(true); setError('');
    try {
      const res = await apiFetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre_producto: name.trim(),
          categoria: cat,
          cantidad_disponible: qty,
          fecha_vencimiento: expiry,
          fecha_fin_promocion: `${expiry} 00:00:00`,
          costo_original: priceNum,
          costo_con_descuento: promoPrice,
          descripcion: `Vendido por ${unit}`,
          imagen_url: img || null,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.message || 'No se pudo publicar.');
      onDone?.(`¡${name} quedó publicado${promoPrice ? ` en promoción a ${money(promoPrice)}` : ''}!`);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-bruma text-tinta">
      <header className="sticky top-0 z-10 border-b border-borde bg-white">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-3">
          <button type="button" onClick={step === 1 ? onBack : () => setStep(step - 1)} aria-label="Atrás" className="cursor-pointer rounded-full p-2 hover:bg-bruma">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <span className="flex-1 font-display text-lg font-bold text-cielo-noche">Publicar producto</span>
          <span className="text-sm font-semibold text-tinta-suave">Paso {step} de 3</span>
        </div>
        <div className="mx-auto flex max-w-2xl gap-1.5 px-4 pb-3">
          {[1, 2, 3].map((s) => <span key={s} className={`h-1.5 flex-1 rounded-full ${s <= step ? 'bg-cielo' : 'bg-borde'}`} />)}
        </div>
      </header>

      <main className="mx-auto flex max-w-2xl flex-col gap-5 px-4 py-6">
        {step === 1 && (
          <>
            <h1 className="font-display text-[28px] font-bold leading-tight text-cielo-noche">¿Qué vas a vender?</h1>
            <div className="relative">
              <input
                autoFocus value={name} onChange={(e) => { setName(e.target.value); const r = findRef(e.target.value); if (r) pick(r); }}
                placeholder={kind === 'campesino' ? 'Ej. tomate, papa, mora…' : 'Ej. pan tajado, yogur, banano…'}
                className="w-full rounded-2xl border-[1.5px] border-borde bg-white px-4 py-4 text-lg outline-none focus:border-cielo"
              />
              {matches.length > 0 && (
                <ul className="absolute inset-x-0 top-full z-10 mt-1 overflow-hidden rounded-2xl border border-borde bg-white shadow-lg">
                  {matches.map((m) => (
                    <li key={m.n}><button type="button" onClick={() => pick(m)} className="w-full cursor-pointer px-4 py-3 text-left hover:bg-bruma">{m.n} <span className="text-sm text-tinta-suave">· {m.cat}</span></button></li>
                  ))}
                </ul>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-sm font-semibold text-tinta-suave">Lo más publicado</span>
              <div className="flex flex-wrap gap-2">
                {popular.map((c) => <Chip key={c.n} on={name === c.n} onClick={() => pick(c)}>{c.n}</Chip>)}
              </div>
            </div>
            {name.trim().length >= 2 && (
              <div className="flex items-center gap-4 rounded-[20px] border border-borde bg-white p-4">
                {img ? <img src={img} alt="" className="h-20 w-20 flex-none rounded-2xl object-cover" /> : <span className="flex h-20 w-20 flex-none items-center justify-center rounded-2xl bg-celeste text-cielo"><Camera className="h-7 w-7" /></span>}
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="font-semibold">{name}</span>
                  <span className="text-sm text-tinta-suave">{cat} · se vende por {unit}</span>
                  <label className="mt-1 inline-flex w-fit cursor-pointer items-center gap-1.5 text-sm font-semibold text-cielo">
                    <Camera className="h-4 w-4" /> {img ? 'Cambiar por mi foto' : 'Tomar foto (opcional)'}
                    <input type="file" accept="image/*" capture="environment" onChange={onPhoto} className="sr-only" />
                  </label>
                </span>
              </div>
            )}
          </>
        )}

        {step === 2 && (
          <>
            <h1 className="font-display text-[28px] font-bold leading-tight text-cielo-noche">¿Cuánto tienes y cuándo vence?</h1>
            <div className="flex flex-col gap-3 rounded-[20px] border border-borde bg-white p-4">
              <span className="font-semibold">Cantidad</span>
              <div className="flex items-center gap-3">
                <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Menos" className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-borde"><Minus className="h-5 w-5" /></button>
                <input type="number" inputMode="numeric" min="1" value={qty} onChange={(e) => setQty(Math.max(0, parseInt(e.target.value, 10) || 0))} className="w-24 rounded-2xl border-[1.5px] border-borde py-3 text-center font-display text-2xl font-bold outline-none focus:border-cielo" />
                <button type="button" onClick={() => setQty(qty + 1)} aria-label="Más" className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-borde"><Plus className="h-5 w-5" /></button>
              </div>
              <div className="flex flex-wrap gap-2">
                {UNITS.map((u) => <Chip key={u} on={unit === u} onClick={() => setUnit(u)}>{u}</Chip>)}
              </div>
            </div>
            <div className="flex flex-col gap-3 rounded-[20px] border border-borde bg-white p-4">
              <span className="font-semibold">{kind === 'campesino' ? '¿Hasta cuándo está bueno?' : '¿Cuándo vence?'}</span>
              <div className="flex flex-wrap gap-2">
                {WHEN.map(([t, n]) => <Chip key={t} on={!otherDate && expiry === isoDays(n)} onClick={() => { setOtherDate(false); setExpiry(isoDays(n)); }}>{t}</Chip>)}
                <Chip on={otherDate} onClick={() => setOtherDate(true)}>Otra fecha</Chip>
              </div>
              {otherDate && <input type="date" min={isoDays(0)} value={expiry} onChange={(e) => setExpiry(e.target.value)} className="rounded-2xl border-[1.5px] border-borde px-4 py-3 outline-none focus:border-cielo" />}
              {days !== null && days >= 0 && (
                <span className="text-sm text-tinta-suave">Te avisaremos antes de que venza para que no se pierda.</span>
              )}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h1 className="font-display text-[28px] font-bold leading-tight text-cielo-noche">¿A cuánto lo vendes?</h1>
            <div className="flex flex-col gap-3 rounded-[20px] border border-borde bg-white p-4">
              <span className="font-semibold">Precio normal por {unit}</span>
              <div className="flex items-center rounded-2xl border-[1.5px] border-borde px-4 focus-within:border-cielo">
                <span className="font-display text-2xl font-bold text-tinta-suave">$</span>
                <input type="number" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0" className="w-full py-3 pl-2 font-display text-2xl font-bold outline-none" />
              </div>
              {refPrice ? (
                <div className="flex gap-3 rounded-2xl bg-celeste p-3.5">
                  <Landmark className="mt-0.5 h-5 w-5 flex-none text-cielo" />
                  <span className="text-sm text-tinta">
                    <b>Plaza hoy: {money(refPrice)} por {ref.u}</b> (precio mayorista SIPSA-DANE).{' '}
                    {kind === 'tienda' ? `En tienda lo normal es cerca de ${money(roundPrice(refPrice * 1.3))}.` : 'Si lo dejas cerca de ese valor, se vende más rápido.'}
                  </span>
                </div>
              ) : (
                <span className="text-sm text-tinta-suave">Este producto no tiene precio público. Usa tu precio de lista.</span>
              )}
            </div>
            {days !== null && days <= 7 && (
              <div className="flex flex-col gap-3 rounded-[20px] border-[1.5px] border-cielo bg-white p-4">
                <span className="flex items-center gap-2 font-semibold"><Percent className="h-5 w-5 text-cielo" /> ¿Quieres ponerle descuento? <span className="font-normal text-tinta-suave">(opcional)</span></span>
                <span className="text-sm text-tinta-suave">Sugerencia: como {disc.why}, un descuento ayuda a venderlo antes de que se pierda. Tú decides cuánto.</span>
                <div className="flex items-center rounded-2xl border-[1.5px] border-borde px-4 focus-within:border-cielo">
                  <span className="font-display text-2xl font-bold text-tinta-suave">$</span>
                  <input type="number" inputMode="numeric" value={promoText} onChange={(e) => setPromoText(e.target.value)} placeholder="Precio con descuento" className="w-full py-3 pl-2 font-display text-2xl font-bold outline-none" />
                </div>
                {promoPct > 0 && <span className="text-sm font-semibold text-cielo">Bajaste {promoPct}%: se verá a {money(promoPrice)}</span>}
                {promoTooHigh && <span className="text-sm font-semibold text-red-700">El precio con descuento debe ser menor al precio normal.</span>}
              </div>
            )}
            <div className="flex flex-col gap-2">
              <span className="text-sm font-semibold text-tinta-suave">Así lo verán los compradores</span>
              <div className="flex gap-4 rounded-[20px] border border-borde bg-white p-4">
                {img && <img src={img} alt="" className="h-24 w-24 flex-none rounded-2xl object-cover" />}
                <span className="flex flex-col gap-1">
                  {promoPrice && <span className="self-start rounded-full bg-sol px-2.5 py-0.5 text-xs font-bold text-sol-tinta">-{promoPct}%</span>}
                  <span className="font-semibold">{name}</span>
                  <span className="text-sm text-tinta-suave">{qtyText(qty, unit)} disponibles · {days === 0 ? 'vence hoy' : days === 1 ? 'vence mañana' : `vence en ${days} días`}</span>
                  <span className="flex items-baseline gap-2">
                    <span className="font-display text-2xl font-bold text-cielo-noche">{money(promoPrice ?? priceNum)}</span>
                    {promoPrice && <span className="text-tinta-suave line-through">{money(priceNum)}</span>}
                    <span className="text-sm text-tinta-suave">/ {unit}</span>
                  </span>
                </span>
              </div>
            </div>
          </>
        )}

        {error && <p className="rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <button
          type="button" disabled={!canNext || busy}
          onClick={() => (step < 3 ? setStep(step + 1) : publish())}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-cielo py-4 text-lg font-semibold text-white hover:bg-cielo-noche disabled:cursor-not-allowed disabled:opacity-40"
        >
          {step < 3 ? 'Siguiente' : busy ? 'Publicando…' : (<><Check className="h-5 w-5" /> Publicar</>)}
        </button>
      </main>
    </div>
  );
}
