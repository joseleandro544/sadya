// Envío de correos con Resend (por internet; Render gratis bloquea SMTP).
// Variables de entorno: RESEND_API_KEY (obligatoria para enviar) y MAIL_FROM (opcional).

const FROM = process.env.MAIL_FROM || 'SADYA <avisos@sadya.co>';
const REPLY_TO = process.env.MAIL_REPLY_TO || 'sadya@sadya.co';

export async function sendEmail({ to, subject, html }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.warn('⚠️ RESEND_API_KEY no está configurada: no se envía el correo.');
    return { sent: false, reason: 'sin_clave' };
  }
  try {
    const res = await fetch(process.env.RESEND_API_URL || 'https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM, to: [to], reply_to: REPLY_TO, subject, html }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.error('❌ Resend rechazó el correo:', res.status, body.message || '');
      return { sent: false, reason: 'rechazado', detail: body.message };
    }
    return { sent: true, id: body.id };
  } catch (err) {
    console.error('❌ Error al enviar correo:', err.message);
    return { sent: false, reason: 'error_red' };
  }
}
