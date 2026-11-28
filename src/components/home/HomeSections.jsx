// Secciones de la portada con la paleta cielo (boceto aprobado por LEO el 28 nov 2026).
// Orden: barra Hora SADYA, portada de cielo, beneficios, tres puertas, (catálogo),
// campañas, impacto, cómo funciona, invitación a vender y pie de página.
import { Play, Percent, MapPin, ShieldCheck, HeartHandshake, ArrowRight } from 'lucide-react';
import clienteImg from '../../assets/familia/17-Cliente.webp';
import tenderoImg from '../../assets/familia/13-Tendero.webp';
import campesinoImg from '../../assets/familia/15-Campesino.webp';

export function HoraSadyaBar({ onSeeNow }) {
  return (
    <div className="bg-cielo-noche px-4 py-2.5 text-center text-sm text-white">
      <span className="font-bold">Hora SADYA</span> hoy de 6:00 a 8:00 p. m.: lo que vence hoy baja todavía más.{' '}
      <button type="button" onClick={onSeeNow} className="font-semibold underline underline-offset-2 cursor-pointer">
        Ver ahora
      </button>
    </div>
  );
}

function Clouds() {
  return (
    <svg aria-hidden="true" className="absolute inset-0 h-full w-full" viewBox="0 0 1280 560" preserveAspectRatio="xMidYMid slice">
      <g fill="#ffffff" opacity="0.16">
        <ellipse cx="180" cy="110" rx="140" ry="38" />
        <ellipse cx="260" cy="90" rx="90" ry="42" />
        <ellipse cx="1040" cy="80" rx="170" ry="40" />
        <ellipse cx="1120" cy="60" rx="90" ry="40" />
        <ellipse cx="640" cy="520" rx="420" ry="60" />
      </g>
    </svg>
  );
}

export function SkyHero({ onSeePromos, onHowItWorks }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-cielo via-cielo-claro to-celeste">
      <Clouds />
      <div className="relative mx-auto flex max-w-7xl flex-wrap items-center gap-10 px-4 pt-14 pb-20 sm:px-6 lg:px-8 lg:pt-16">
        <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-5 text-white">
          <span className="self-start rounded-full border border-white/40 bg-white/20 px-3.5 py-1.5 text-sm font-semibold">
            Promociones de comida buena que vence pronto
          </span>
          <h1 className="font-display text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-[58px]">
            Tu mercado rinde más.<br />Y alcanza para otros.
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-white">
            Ahorra hasta 60% en pan, frutas, verduras y lácteos de las tiendas de tu barrio. Cada compra ayuda a que otra familia también coma.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <button type="button" onClick={onSeePromos} className="cursor-pointer rounded-full bg-white px-7 py-4 text-base font-semibold text-cielo-noche shadow-sm hover:bg-celeste">
              Ver promociones cerca
            </button>
            <button type="button" onClick={onHowItWorks} className="cursor-pointer rounded-full border-[1.5px] border-white px-7 py-4 text-base font-semibold text-white hover:bg-white/10">
              Cómo funciona
            </button>
          </div>
        </div>
        <div className="relative h-72 min-w-0 flex-[1_1_380px] overflow-hidden rounded-[28px] shadow-[0_24px_60px_rgba(14,63,122,0.35)] sm:h-[340px]">
          <img src={clienteImg} alt="Clienta comprando en una tienda de barrio" className="h-full w-full object-cover" />
          <span className="absolute inset-0 bg-gradient-to-t from-cielo-noche/70 to-transparent" />
          <span className="absolute bottom-5 left-5 flex items-center gap-3 text-white">
            <span className="flex h-13 w-13 items-center justify-center rounded-full bg-white">
              <Play className="h-5 w-5 fill-cielo text-cielo" />
            </span>
            <span className="flex flex-col">
              <span className="font-display text-lg font-semibold">Así ahorra Laura cada semana</span>
              <span className="text-sm">Video de 30 segundos (próximamente)</span>
            </span>
          </span>
        </div>
      </div>
    </section>
  );
}

const BENEFITS = [
  { icon: Percent, t: 'Hasta 60% menos', d: 'en comida que vence pronto' },
  { icon: MapPin, t: 'Recoges cerca', d: 'en tiendas de tu barrio' },
  { icon: ShieldCheck, t: 'Pago seguro', d: 'en línea, sin efectivo' },
  { icon: HeartHandshake, t: 'Cada compra ayuda', d: 'a que otra familia coma' },
];

export function BenefitsStrip() {
  return (
    <section aria-label="Beneficios" className="relative mx-auto -mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 rounded-[22px] border border-borde bg-white shadow-[0_10px_30px_rgba(14,63,122,0.08)] sm:grid-cols-2 lg:grid-cols-4">
        {BENEFITS.map(({ icon: Icon, t, d }) => (
          <div key={t} className="flex items-center gap-3 px-5 py-5">
            <span className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-celeste text-cielo">
              <Icon className="h-5 w-5" />
            </span>
            <span className="flex flex-col">
              <span className="text-[15px] font-semibold text-tinta">{t}</span>
              <span className="text-[13px] text-tinta-suave">{d}</span>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function EntryDoors({ onShopper, onStore, onFarmer }) {
  const doors = [
    { t: 'Quiero ahorrar', d: 'Promociones cerca de ti, lo que ahorras y la comida que salvas.', cta: 'Ver promociones', img: clienteImg, onClick: onShopper },
    { t: 'Tengo una tienda', d: 'Súper, fruver, panadería o restaurante: vende lo que se te iba a perder.', cta: 'Empezar a vender', img: tenderoImg, onClick: onStore },
    { t: 'Soy campesino', d: 'Precios para decidir y venta de la cosecha que no pasa por calibre.', cta: 'Publicar cosecha', img: campesinoImg, onClick: onFarmer },
  ];
  return (
    <section aria-label="Elige cómo entrar" className="mx-auto mt-14 grid max-w-7xl grid-cols-1 gap-5 px-4 sm:px-6 md:grid-cols-3 lg:px-8">
      {doors.map((door) => (
        <button
          key={door.t}
          type="button"
          onClick={door.onClick}
          className="group flex cursor-pointer flex-col overflow-hidden rounded-3xl border border-borde bg-white text-left transition hover:-translate-y-1 hover:shadow-[0_14px_36px_rgba(14,63,122,0.12)]"
        >
          <img src={door.img} alt="" loading="lazy" className="h-44 w-full object-cover" />
          <span className="flex flex-col gap-1.5 px-5 pt-5 pb-6">
            <span className="font-display text-[22px] font-bold text-cielo-noche">{door.t}</span>
            <span className="text-[15px] leading-relaxed text-tinta-suave">{door.d}</span>
            <span className="flex items-center gap-1 pt-1.5 font-semibold text-cielo">
              {door.cta} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </span>
          </span>
        </button>
      ))}
    </section>
  );
}

export function WeeklyCampaigns({ onSelectCategory }) {
  return (
    <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
      <h2 className="font-display text-3xl font-bold text-cielo-noche">Campañas de la semana</h2>
      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
        <button type="button" onClick={() => onSelectCategory('verduras')} className="flex cursor-pointer flex-col gap-1.5 rounded-[22px] bg-cielo-noche p-6 text-left text-white">
          <span className="text-[13px] font-semibold text-blue-200">CADA LUNES</span>
          <span className="font-display text-2xl font-bold">Lunes de plaza</span>
          <span className="text-[15px] leading-relaxed">Frutas y verduras de fruver y campesinos con rebaja extra.</span>
        </button>
        <button type="button" onClick={() => onSelectCategory('panaderia')} className="flex cursor-pointer flex-col gap-1.5 rounded-[22px] bg-celeste p-6 text-left">
          <span className="text-[13px] font-semibold text-cielo">CADA VIERNES</span>
          <span className="font-display text-2xl font-bold text-cielo-noche">Viernes del pan</span>
          <span className="text-[15px] leading-relaxed text-tinta">Lo que hornearon las panaderías del barrio, al final de la tarde.</span>
        </button>
        <div className="flex flex-col gap-1.5 rounded-[22px] border border-borde bg-white p-6">
          <span className="text-[13px] font-semibold text-cielo">TODOS LOS DÍAS</span>
          <span className="font-display text-2xl font-bold text-cielo-noche">Hora SADYA</span>
          <span className="text-[15px] leading-relaxed text-tinta">De 6:00 a 8:00 p. m., lo que vence ese día baja todavía más.</span>
        </div>
      </div>
    </section>
  );
}

export function ImpactBand() {
  const items = [
    { v: '$3,2 M', t: 'ahorrados por las familias' },
    { v: '1.480 kg', t: 'de comida que no fue a la basura' },
    { v: 'Pronto', t: 'mercados donados a familias' },
  ];
  return (
    <section aria-label="Lo que logramos juntos" className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 rounded-[28px] bg-gradient-to-br from-cielo to-cielo-noche p-8 text-white sm:p-10">
        <div className="flex flex-col gap-1.5">
          <h2 className="font-display text-3xl font-bold">Primero ahorras tú. Después alcanza para otros.</h2>
          <p className="text-base text-blue-100">Lo que ha logrado la comunidad SADYA este mes.</p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {items.map((i) => (
            <div key={i.t} className="flex flex-col gap-1 rounded-[20px] border border-white/25 bg-white/10 p-5">
              <span className="font-display text-4xl font-bold">{i.v}</span>
              <span className="text-[15px]">{i.t}</span>
            </div>
          ))}
        </div>
        <span className="text-[13px] text-blue-100">Cifras de ejemplo mientras se conectan los datos reales de ventas.</span>
      </div>
    </section>
  );
}

export function HowItWorks() {
  const steps = [
    { n: 1, t: 'Eliges', d: 'Busca lo que necesitas y mira cuánto ahorras frente al precio normal.' },
    { n: 2, t: 'Pagas en línea', d: 'Pago seguro desde el celular. La tienda aparta tu pedido.' },
    { n: 3, t: 'Recoges cerca', d: 'Pasas por la tienda de tu barrio antes de que cierre.' },
  ];
  return (
    <section id="como-funciona" className="mx-auto mt-16 max-w-7xl scroll-mt-6 px-4 sm:px-6 lg:px-8">
      <h2 className="font-display text-3xl font-bold text-cielo-noche">Comprar es así de fácil</h2>
      <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
        {steps.map((s) => (
          <div key={s.n} className="flex flex-col gap-2.5 rounded-[22px] border border-borde bg-white p-6">
            <span className="font-display flex h-11 w-11 items-center justify-center rounded-full bg-cielo text-xl font-bold text-white">{s.n}</span>
            <span className="font-display text-xl font-semibold text-tinta">{s.t}</span>
            <span className="text-[15px] leading-relaxed text-tinta-suave">{s.d}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function SellInvite({ onStore, onFarmer }) {
  return (
    <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center gap-7 rounded-[28px] bg-celeste p-8 sm:p-10">
        <img src={tenderoImg} alt="Tendero en su negocio" loading="lazy" className="h-56 min-w-0 flex-[0_1_320px] rounded-[20px] object-cover" />
        <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-3">
          <h2 className="font-display text-[28px] font-bold leading-tight text-cielo-noche">
            ¿Tienes una tienda o una finca? Recupera lo que se te iba a perder.
          </h2>
          <p className="text-base leading-relaxed text-tinta">
            Publica con una foto. SADYA cobra un 4% solo cuando vendes: si vendes $10.000, recibes $9.600. Con esa comisión se sostiene la plataforma y, más adelante, el transporte de donaciones.
          </p>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={onStore} className="cursor-pointer rounded-full bg-cielo px-6 py-3.5 font-semibold text-white hover:bg-cielo-noche">
              Vender como comercio
            </button>
            <button type="button" onClick={onFarmer} className="cursor-pointer rounded-full border-[1.5px] border-cielo px-6 py-3.5 font-semibold text-cielo hover:bg-white">
              Vender mi cosecha
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SkyFooter() {
  return (
    <footer className="mt-20 bg-cielo-noche text-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-7 px-4 pt-12 pb-8 sm:px-6 lg:px-8">
        <p className="font-display text-center text-2xl font-semibold sm:text-3xl">Bajo el mismo cielo, nadie sin comida.</p>
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-[15px]">
          <a href="#como-funciona" className="hover:underline">Cómo funciona</a>
          <a href="/registro/tienda" className="hover:underline">Vender en SADYA</a>
          <a href="mailto:contacto@sadya.co" className="hover:underline">contacto@sadya.co</a>
        </div>
        <p className="text-center text-[13px] text-blue-200">
          Fundación SADYA (en constitución) · Bogotá, Colombia · © {new Date().getFullYear()}
        </p>
      </div>
    </footer>
  );
}
