// Firma las subidas al banco de imágenes (Cloudinary).
// El secreto se queda en el servidor; el navegador sube la foto directo a Cloudinary
// y solo la URL resultante se guarda en la base de datos.
import { Router } from 'express';
import crypto from 'node:crypto';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const FOLDERS = ['productos', 'perfiles', 'documentos'];

router.post('/signature', requireAuth, (req, res) => {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    return res.status(503).json({ status: 'error', message: 'El banco de imágenes aún no está configurado.' });
  }
  const sub = FOLDERS.includes(req.body?.folder) ? req.body.folder : 'productos';
  const folder = `sadya/${sub}`;
  const timestamp = Math.floor(Date.now() / 1000);
  // Cloudinary firma los parámetros en orden alfabético, seguidos del secreto
  const toSign = `folder=${folder}&timestamp=${timestamp}${CLOUDINARY_API_SECRET}`;
  const signature = crypto.createHash('sha1').update(toSign).digest('hex');
  res.json({ status: 'ok', data: { apiKey: CLOUDINARY_API_KEY, timestamp, signature, folder } });
});

export default router;
