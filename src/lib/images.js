// Banco de imágenes de SADYA.
// Las fotos no se guardan en la base de datos: se reducen en el navegador a WebP,
// se suben a Cloudinary y en la base de datos solo queda la URL.
import { apiFetch } from '../api';

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || '';

export const imageBankReady = () => Boolean(CLOUD_NAME);

// Reduce la foto antes de subirla: máximo `maxSize` px por lado, formato WebP.
// Una foto de celular de 4 MB queda en unos 100 a 250 KB.
export async function optimizeImage(file, { maxSize = 1280, quality = 0.8 } = {}) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d').drawImage(bitmap, 0, 0, width, height);
  bitmap.close?.();
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', quality));
  return blob || file;
}

const blobToDataUrl = (blob) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = reject;
  reader.readAsDataURL(blob);
});

// Sube una foto al banco y devuelve su URL.
// folder: 'productos' | 'perfiles' | 'documentos'
// Si el banco aún no está configurado, devuelve la foto ya reducida en texto (respaldo temporal).
export async function uploadImage(file, folder = 'productos', options) {
  const optimized = await optimizeImage(file, options);
  if (!CLOUD_NAME) return blobToDataUrl(optimized);

  const signRes = await apiFetch('/api/images/signature', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ folder }),
  });
  const sign = await signRes.json();
  if (!signRes.ok) throw new Error(sign?.message || 'No se pudo preparar la subida de la foto.');

  const form = new FormData();
  form.append('file', optimized, 'foto.webp');
  form.append('api_key', sign.data.apiKey);
  form.append('timestamp', sign.data.timestamp);
  form.append('signature', sign.data.signature);
  form.append('folder', sign.data.folder);
  const upRes = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, { method: 'POST', body: form });
  const up = await upRes.json();
  if (!upRes.ok) throw new Error(up?.error?.message || 'No se pudo subir la foto.');
  return up.secure_url;
}

// Pide a Cloudinary la foto del tamaño justo y en el mejor formato para cada navegador.
// Con URLs de otros sitios no hace nada.
export function sizedImage(url, width) {
  if (!url || !url.includes('res.cloudinary.com') || !url.includes('/upload/')) return url;
  return url.replace('/upload/', `/upload/f_auto,q_auto,c_limit,w_${width}/`);
}
