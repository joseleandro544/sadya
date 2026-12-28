// Correo diario de aviso de vencimiento para campesinos y tenderos.
// Un solo correo por vendedor con todos sus productos por vencer.

const money = (v) => `$${Math.round(Number(v)).toLocaleString('es-CO')}`;
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const when = (d) => (d < 0 ? 'Ya venció' : d === 0 ? 'Vence hoy' : d === 1 ? 'Vence mañana' : `Vence en ${d} días`);
const color = (d) => (d <= 1 ? { bg: '#FDECEC', fg: '#B42318' } : { bg: '#FFF4D6', fg: '#8A5A00' });

// items: [{ nombre, cantidad, unidad, precio, dias, promo }]
export function buildExpiryEmail({ nombre, items, siteUrl = 'https://sadya.co' }) {
  const count = items.length;
  const subject = count === 1
    ? `${items[0].nombre}: ${when(items[0].dias).toLowerCase()}`
    : `Tienes ${count} productos por vencer`;

  const rows = items.map((p) => {
    const c = color(p.dias);
    return `
      <tr><td style="padding:14px 0;border-bottom:1px solid #DCE4EE;">
        <table width="100%" cellpadding="0" cellspacing="0"><tr>
          <td style="font-size:16px;color:#2B3A4A;">
            <b>${esc(p.nombre)}</b><br>
            <span style="font-size:14px;color:#5B6B7C;">${esc(p.cantidad)} ${esc(p.unidad)} · ${money(p.precio)} por ${esc(p.unidad)}${p.promo ? ` · en promoción a <b>${money(p.promo)}</b>` : ''}</span>
          </td>
          <td align="right" style="white-space:nowrap;">
            <span style="display:inline-block;padding:6px 12px;border-radius:999px;background:${c.bg};color:${c.fg};font-size:13px;font-weight:bold;">${when(p.dias)}</span>
          </td>
        </tr></table>
      </td></tr>`;
  }).join('');

  const html = `<!doctype html><html lang="es"><body style="margin:0;background:#F5F9FD;font-family:Arial,Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px;">
    <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#ffffff;border-radius:20px;overflow:hidden;border:1px solid #DCE4EE;">
      <tr><td style="background:#1B5FAA;padding:22px 28px;color:#ffffff;">
        <span style="font-size:22px;font-weight:bold;letter-spacing:1px;">SADYA</span><br>
        <span style="font-size:14px;opacity:.9;">Bajo el mismo cielo, nadie sin comida</span>
      </td></tr>
      <tr><td style="padding:28px;">
        <h1 style="margin:0 0 8px;font-size:22px;color:#0E3F7A;">Hola, ${esc(nombre)}</h1>
        <p style="margin:0 0 16px;font-size:16px;color:#2B3A4A;">${count === 1 ? 'Tienes 1 producto que vence pronto.' : `Tienes ${count} productos que vencen pronto.`} Considera un descuento, para tener mayor publicidad.</p>
        <table width="100%" cellpadding="0" cellspacing="0">${rows}</table>
        <p style="text-align:center;margin:26px 0 6px;">
          <a href="${siteUrl}/mi-inicio" style="display:inline-block;background:#1B5FAA;color:#ffffff;text-decoration:none;font-weight:bold;font-size:16px;padding:14px 28px;border-radius:999px;">Ajustar descuento</a>
        </p>
      </td></tr>
      <tr><td style="padding:18px 28px;background:#F5F9FD;font-size:12px;color:#5B6B7C;">
        Recibes este correo porque activaste los avisos en SADYA. Para dejar de recibirlos, entra a <a href="${siteUrl}/mi-inicio" style="color:#1B5FAA;">Mi inicio</a> y apaga "Avisos por correo". ¿Dudas? Responde este correo.
      </td></tr>
    </table>
  </td></tr></table></body></html>`;
  return { subject, html };
}
