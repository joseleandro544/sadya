// Ventana para editar un producto ya publicado: precio, promoción, cantidad y vencimiento.
import { useState } from 'react';
import { X } from 'lucide-react';
import { apiFetch } from '../../api';
import { money, daysUntil } from './sellerData';

const iso = (d) => String(d).slice(0, 10);

export default function EditProductModal({ product, onClose, onSaved }) {
  const [price, setPrice] = useState(String(Number(product.costo_original)));
  const [promo, setPromo] = useState(product.costo_con_descuento ? String(Number(product.costo_con_descuento)) : '');
  const [qty, setQty] = useState(String(product.cantidad_disponible));
  const [expiry, setExpiry] = useState(iso(product.fecha_vencimiento));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const d = daysUntil(iso(product.fecha_vencimiento));
  const hint = d <= 7 ? (d <= 0 ? 'vence hoy, un descuento ayuda a venderlo.' : `le quedan ${d} día${d === 1 ? '' : 's'}, un descuento ayuda a venderlo.`) : '';

  const today = new Date().toISOString().slice(0, 10);
  const pct = Number(price) > 0 && Number(promo) > 0 && Number(promo) < Number(price)
    ? Math.round((1 - Number(promo) / Number(price)) * 100) : 0;

  const save = async (e) => {
    e.preventDefault();
    setError('');
    if (!(Number(price) > 0)) return setError('Escribe el precio normal.');
    if (promo && !(Number(promo) > 0 && Number(promo) < Number(price))) return setError('El precio con descuento debe ser menor que el precio normal.');
    if (!/^\d+$/.test(qty)) return setError('La cantidad debe ser un número entero.');
    if (!expiry || expiry < today) return setError('La fecha de vencimiento no puede ser anterior a hoy.');
    setBusy(true);
    try {
      const res = await apiFetch(`/api/products/${product.id_producto}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          costo_original: Number(price),
          costo_con_descuento: promo ? Number(promo) : null,
          cantidad_disponible: Number(qty),
          fecha_vencimiento: expiry,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.message || 'No se pudo guardar el cambio.');
      onSaved(`Cambios guardados en ${product.nombre_producto}.`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const field = 'w-full rounded-2xl border-[1.5px] border-borde bg-white px-4 py-3 text-lg outline-none focus:border-cielo';
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-cielo-noche/50 p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Editar producto">
      <form onSubmit={save} className="flex max-h-[92vh] w-full max-w-md flex-col gap-4 overflow-y-auto rounded-t-[28px] bg-bruma p-5 sm:rounded-[28px]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col">
            <h2 className="font-display text-2xl font-bold text-cielo-noche">Editar producto</h2>
            <span className="text-tinta-suave">{product.nombre_producto}</span>
          </div>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="cursor-pointer rounded-full p-2 hover:bg-white"><X className="h-5 w-5" /></button>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-tinta">Precio normal</span>
          <input className={field} type="number" inputMode="numeric" min="1" value={price} onChange={(e) => setPrice(e.target.value)} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-tinta">Precio con descuento <span className="font-normal text-tinta-suave">(déjalo vacío si no hay promoción)</span></span>
          <input className={field} type="number" inputMode="numeric" min="1" value={promo} onChange={(e) => setPromo(e.target.value)} placeholder="Sin promoción" />
          {pct > 0 && <span className="text-sm font-semibold text-cielo">Bajaste {pct}%: se verá a {money(Number(promo))}</span>}
          {!promo && hint && <span className="text-sm text-tinta-suave">Sugerencia: {hint} Tú decides cuánto.</span>}
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-tinta">Cantidad</span>
            <input className={field} type="number" inputMode="numeric" min="0" value={qty} onChange={(e) => setQty(e.target.value)} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-tinta">Vence</span>
            <input className={`${field} text-base`} type="date" min={today} value={expiry} onChange={(e) => setExpiry(e.target.value)} />
          </label>
        </div>

        {error && <p className="rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <div className="flex gap-3">
          <button type="button" onClick={onClose} className="flex-1 cursor-pointer rounded-full border-[1.5px] border-borde bg-white py-3.5 font-semibold text-tinta">Cancelar</button>
          <button type="submit" disabled={busy} className="flex-1 cursor-pointer rounded-full bg-cielo py-3.5 font-semibold text-white hover:bg-cielo-noche disabled:opacity-50">
            {busy ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </form>
    </div>
  );
}
