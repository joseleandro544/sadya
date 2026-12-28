// ═══════════════════════════════════════════════════════════
// routes/alerts.js — Avisos de vencimiento por correo
// ═══════════════════════════════════════════════════════════
import { Router } from 'express';
import crypto from 'node:crypto';
import { query } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { sendEmail } from '../services/mailer.js';
import { buildExpiryEmail } from '../services/expiryEmail.js';

const router = Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DAYS_AHEAD = 3;

// Productos a la venta de un vendedor que vencen hoy o en los próximos 3 días (hora de Colombia)
async function expiringItems(userId) {
  const { rows } = await query(
    `SELECT nombre_producto, cantidad_disponible, costo_original, costo_con_descuento, descripcion,
            (fecha_vencimiento::date - (now() AT TIME ZONE 'America/Bogota')::date) AS dias
       FROM t_productos
      WHERE id_usuario = $1 AND id_estado IN (1, 4, 6) AND cantidad_disponible > 0
        AND (fecha_vencimiento::date - (now() AT TIME ZONE 'America/Bogota')::date) BETWEEN 0 AND $2
      ORDER BY fecha_vencimiento ASC`,
    [userId, DAYS_AHEAD]
  );
  return rows.map((p) => ({
    nombre: p.nombre_producto,
    cantidad: p.cantidad_disponible,
    unidad: /^Vendido por (.+)$/i.exec(p.descripcion || '')?.[1] || 'unidad',
    precio: Number(p.costo_original),
    promo: p.costo_con_descuento ? Number(p.costo_con_descuento) : null,
    dias: Number(p.dias),
  }));
}

// ── GET /api/alerts/email — estado actual de los avisos del usuario
router.get('/alerts/email', requireAuth, async (req, res) => {
  try {
    const { rows } = await query('SELECT avisos_correo, email_avisos, email FROM t_usuarios WHERE id_usuario = $1', [req.userId]);
    const u = rows[0];
    if (!u) return res.status(404).json({ status: 'error', message: 'Usuario no encontrado.' });
    res.json({ status: 'ok', data: { enabled: !!u.avisos_correo, email: u.email_avisos || u.email || '' } });
  } catch (err) {
    console.error('❌ Error al leer avisos:', err.message);
    res.status(500).json({ status: 'error', message: 'No se pudo cargar tus avisos.' });
  }
});

// ── PUT /api/alerts/email — activar o apagar y guardar el correo
router.put('/alerts/email', requireAuth, async (req, res) => {
  try {
    const enabled = !!req.body.enabled;
    const email = String(req.body.email || '').trim().toLowerCase();
    if (enabled && !EMAIL_RE.test(email)) {
      return res.status(400).json({ status: 'error', message: 'Escribe un correo válido.' });
    }
    if (email && (!EMAIL_RE.test(email) || email.length > 100)) {
      return res.status(400).json({ status: 'error', message: 'Escribe un correo válido.' });
    }
    await query('UPDATE t_usuarios SET avisos_correo = $1, email_avisos = $2 WHERE id_usuario = $3', [enabled, email || null, req.userId]);
    res.json({ status: 'ok', data: { enabled, email } });
  } catch (err) {
    console.error('❌ Error al guardar avisos:', err.message);
    res.status(500).json({ status: 'error', message: 'No se pudo guardar. Intenta de nuevo.' });
  }
});

// ── POST /api/alerts/email/test — correo de prueba para el propio usuario
router.post('/alerts/email/test', requireAuth, async (req, res) => {
  try {
    const { rows } = await query('SELECT nombres, email_avisos, email FROM t_usuarios WHERE id_usuario = $1', [req.userId]);
    const u = rows[0];
    const to = u?.email_avisos || u?.email;
    if (!to) return res.status(400).json({ status: 'error', message: 'Primero guarda tu correo.' });
    let items = await expiringItems(req.userId);
    if (items.length === 0) {
      items = [{ nombre: 'Producto de ejemplo', cantidad: 10, unidad: 'kg', precio: 3000, promo: null, dias: 2 }];
    }
    const { subject, html } = buildExpiryEmail({ nombre: (u.nombres || '').split(' ')[0] || 'vecino', items });
    const out = await sendEmail({ to, subject: `[Prueba] ${subject}`, html });
    if (!out.sent) {
      const msg = out.reason === 'sin_clave' ? 'El envío de correos aún no está activado en el servidor.' : 'No se pudo enviar el correo de prueba.';
      return res.status(503).json({ status: 'error', message: msg });
    }
    res.json({ status: 'ok', message: `Te enviamos un correo de prueba a ${to}.` });
  } catch (err) {
    console.error('❌ Error en correo de prueba:', err.message);
    res.status(500).json({ status: 'error', message: 'No se pudo enviar el correo de prueba.' });
  }
});

// ── POST /api/cron/expiry-alerts — lo llama el reloj diario (GitHub Actions)
// Protegido con CRON_SECRET en el encabezado x-cron-secret. Un correo por vendedor, máximo uno al día.
router.post('/cron/expiry-alerts', async (req, res) => {
  const secret = process.env.CRON_SECRET;
  const given = String(req.headers['x-cron-secret'] || '');
  const ok = secret && given.length === secret.length && crypto.timingSafeEqual(Buffer.from(given), Buffer.from(secret));
  if (!ok) return res.status(401).json({ status: 'error', message: 'No autorizado.' });

  try {
    const { rows: users } = await query(
      `SELECT id_usuario, nombres, COALESCE(email_avisos, email) AS correo
         FROM t_usuarios
        WHERE avisos_correo = true AND COALESCE(email_avisos, email) IS NOT NULL
          AND (ultimo_aviso_correo IS NULL OR ultimo_aviso_correo < (now() AT TIME ZONE 'America/Bogota')::date)`
    );
    let sent = 0, skipped = 0, failed = 0;
    for (const u of users) {
      const items = await expiringItems(u.id_usuario);
      if (items.length === 0) { skipped++; continue; }
      const { subject, html } = buildExpiryEmail({ nombre: (u.nombres || '').split(' ')[0] || 'vecino', items });
      const out = await sendEmail({ to: u.correo, subject, html });
      if (out.sent) {
        sent++;
        await query("UPDATE t_usuarios SET ultimo_aviso_correo = (now() AT TIME ZONE 'America/Bogota')::date WHERE id_usuario = $1", [u.id_usuario]);
      } else {
        failed++;
        if (out.reason === 'sin_clave') break; // sin clave no tiene sentido seguir
      }
    }
    res.json({ status: 'ok', data: { revisados: users.length, enviados: sent, sin_productos: skipped, fallidos: failed } });
  } catch (err) {
    console.error('❌ Error en aviso diario:', err.message);
    res.status(500).json({ status: 'error', message: 'Error en el aviso diario.' });
  }
});

export default router;
