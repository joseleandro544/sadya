// Carga los productos reales del vendedor desde el servidor.
import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../../api';
import { normalizeProduct } from './sellerData';

export default function useSellerProducts(userId) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    if (!userId) return;
    try {
      const res = await apiFetch(`/api/products/seller/${userId}`);
      const body = await res.json();
      if (!res.ok) throw new Error(body.message || 'No se pudieron cargar tus productos.');
      setProducts(body.data.map(normalizeProduct));
      setError('');
    } catch (e) {
      setError(e.message || 'No se pudo conectar con el servidor.');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => { reload(); }, [reload]);

  // Edita un producto. Lanza un error con el mensaje del servidor si algo falla.
  const update = useCallback(async (id, changes) => {
    const res = await apiFetch(`/api/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(changes),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.message || 'No se pudo guardar el cambio.');
    await reload();
    return body.data;
  }, [reload]);

  const remove = useCallback(async (id) => {
    const res = await apiFetch(`/api/products/${id}`, { method: 'DELETE' });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.message || 'No se pudo quitar el producto.');
    await reload();
  }, [reload]);

  return { products, loading, error, reload, update, remove };
}
