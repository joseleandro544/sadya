// Campanita de notificaciones de campesino y tendero: avisos reales de vencimiento
// calculados con sus productos publicados.
import { useMemo, useState } from 'react';
import { Bell, AlertTriangle, Percent, Clock } from 'lucide-react';
import useSellerProducts from './useSellerProducts';
import { suggestDiscount, money, roundPrice } from './sellerData';

const seenKey = (userId) => `sadya_seen_alerts_${userId}`;

function readSeen(userId) {
  try { return JSON.parse(localStorage.getItem(seenKey(userId)) || '[]'); } catch { return []; }
}

// Arma la lista de avisos a partir de los productos del vendedor
export function buildAlerts(products) {
  const alerts = [];
  products.filter((p) => p.active).forEach((p) => {
    if (p.days < 0) {
      alerts.push({
        id: `${p.id}-vencido`, icon: AlertTriangle, tone: 'red', order: 0,
        title: `${p.n} ya venció`,
        text: 'Ya no se puede vender. Dónalo o descártalo en Mis productos.',
      });
    } else if (p.days <= 3 && !p.promo) {
      const d = suggestDiscount(p.days);
      const when = p.days === 0 ? 'vence hoy' : p.days === 1 ? 'vence mañana' : `vence en ${p.days} días`;
      alerts.push({
        id: `${p.id}-porvencer-${p.days}`, icon: Clock, tone: p.days <= 1 ? 'red' : 'amber', order: 1 + p.days,
        title: `${p.n} ${when}`,
        text: `Bájalo ${d.pct}%: quedaría en ${money(roundPrice(p.price * (1 - d.pct / 100)))} por ${p.u}.`,
      });
    } else if (p.days <= 3 && p.promo) {
      alerts.push({
        id: `${p.id}-promo-${p.days}`, icon: Percent, tone: 'blue', order: 10 + p.days,
        title: `${p.n} está en promoción`,
        text: `Va a ${money(p.promo)} y ${p.days === 0 ? 'vence hoy' : `vence en ${p.days} día${p.days === 1 ? '' : 's'}`}. Mira si quieres bajarlo más.`,
      });
    }
  });
  return alerts.sort((a, b) => a.order - b.order);
}

const TONE = {
  red: 'bg-red-50 text-red-600',
  amber: 'bg-amber-50 text-amber-700',
  blue: 'bg-celeste text-cielo',
};

export default function SellerBell({ user, onOpenMyHome }) {
  const { products, loading, reload } = useSellerProducts(user?.id);
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(() => readSeen(user?.id));

  const alerts = useMemo(() => buildAlerts(products), [products]);
  const unread = alerts.filter((a) => !seen.includes(a.id)).length;

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next) {
      reload();
      const all = alerts.map((a) => a.id);
      setSeen(all);
      localStorage.setItem(seenKey(user?.id), JSON.stringify(all));
    }
  };

  return (
    <div className="relative">
      <button
        onClick={toggle}
        aria-label="Notificaciones"
        className="group flex cursor-pointer flex-col items-center justify-center text-slate-600 transition-colors duration-200 hover:text-blue-600 focus:outline-none"
      >
        <div className="relative p-1">
          <Bell className="h-5 w-5 transition-transform group-hover:scale-110" />
          {unread > 0 && (
            <span className="absolute -top-0.5 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
              {unread}
            </span>
          )}
        </div>
        <span className="mt-0.5 hidden text-[10px] font-medium tracking-tight text-slate-500 group-hover:text-blue-600 md:block">
          Notificaciones
        </span>
      </button>

      {open && (
        <div className="fixed inset-x-3 top-[4.5rem] z-50 rounded-3xl border border-slate-100 bg-white p-4 shadow-2xl sm:absolute sm:inset-x-auto sm:top-auto sm:right-0 sm:mt-3 sm:w-96">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 px-1">
            <h3 className="text-base font-extrabold tracking-tight text-slate-900">Avisos de tus productos</h3>
          </div>
          <div className="custom-scrollbar mt-3 max-h-80 space-y-2 overflow-y-auto pr-1">
            {loading ? (
              <p className="py-8 text-center text-xs text-slate-400">Cargando…</p>
            ) : alerts.length === 0 ? (
              <div className="px-4 py-8 text-center text-slate-400">
                <Bell className="mx-auto mb-2 h-8 w-8 text-slate-300" />
                <p className="text-xs font-bold text-slate-700">Todo en orden</p>
                <p className="mt-0.5 text-[11px]">Ningún producto tuyo vence en los próximos 3 días.</p>
              </div>
            ) : (
              alerts.map((a) => (
                <button
                  key={a.id}
                  onClick={() => { setOpen(false); onOpenMyHome?.(); }}
                  className="flex w-full cursor-pointer items-start gap-3 rounded-2xl border border-slate-100/80 bg-slate-50 p-3 text-left transition-colors hover:bg-slate-100/80"
                >
                  <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${TONE[a.tone]}`}>
                    <a.icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-extrabold text-slate-900">{a.title}</span>
                    <span className="mt-0.5 block text-[11px] leading-snug text-slate-600">{a.text}</span>
                  </span>
                </button>
              ))
            )}
          </div>
          <button
            onClick={() => { setOpen(false); onOpenMyHome?.(); }}
            className="mt-3 w-full cursor-pointer rounded-xl bg-cielo py-2 text-xs font-bold text-white hover:bg-cielo-noche"
          >
            Ir a Mi inicio
          </button>
        </div>
      )}
    </div>
  );
}
