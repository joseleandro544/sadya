import { apiFetch } from '../api';
import EditProductModal from './seller/EditProductModal';
import { unitOf } from './seller/sellerData';
import { useState, useEffect } from 'react';
import { 
  ArrowLeft, ShoppingBag, PlusCircle, CheckCircle, ShieldAlert, 
  Archive, HeartHandshake, Home
} from 'lucide-react';

export default function SellerProductsPage({ user, onBack, onPublish }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editing, setEditing] = useState(null);
  

  // Restrict access to farmer and store roles
  const isSeller = user && (
    user.rol === 'Campesino' || 
    user.rol === 'Productor' || 
    user.rol === 'Tienda' || 
    user.rol === 'Tendero'
  );

  const isFarmer = user && (user.rol === 'Campesino' || user.rol === 'Productor');

  useEffect(() => {
    if (isSeller) {
      fetchProducts();
    }
  }, [user]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`/api/products/seller/${user.id}`);
      const data = await res.json();
      if (res.ok) {
        setProducts(data.data);
      } else {
        setError(data.message || 'Error al cargar tu inventario.');
      }
    } catch (err) {
      setError('No se pudo conectar con el servidor.');
    } finally {
      setLoading(false);
    }
  };

  const handleDonate = async (productId, quantity) => {
    if (!window.confirm('¿Confirmas que deseas donar el excedente completo de este producto vencido a las fundaciones asociadas de SADYA?')) return;
    
    setError('');
    setSuccess('');
    try {
      const res = await apiFetch('/api/products/donate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_producto: productId,
          id_usuario: user.id,
          cantidad: quantity
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Error al registrar la donación.');
      } else {
        setSuccess('¡El producto vencido ha sido donado con éxito! Recibirás tu certificado social pronto.');
        fetchProducts();
      }
    } catch (err) {
      setError('No se pudo conectar con el servidor para la donación.');
    }
  };

  const handleRemove = async (product) => {
    if (!window.confirm(`¿Quitar "${product.nombre_producto}" de la venta? Dejará de verse en SADYA.`)) return;
    setError('');
    setSuccess('');
    try {
      const res = await apiFetch(`/api/products/${product.id_producto}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || 'No se pudo quitar el producto.');
      } else {
        setSuccess('Producto quitado de la venta.');
        fetchProducts();
      }
    } catch {
      setError('No se pudo conectar con el servidor.');
    }
  };

  const handleDiscard = async (productId) => {
    if (!window.confirm('¿Confirmas que deseas descartar y dar de baja este producto vencido del inventario?')) return;
    
    setError('');
    setSuccess('');
    try {
      const res = await apiFetch('/api/products/discard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_producto: productId,
          id_usuario: user.id
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Error al descartar el producto.');
      } else {
        setSuccess('¡El producto vencido ha sido retirado con éxito!');
        fetchProducts();
      }
    } catch (err) {
      setError('No se pudo conectar con el servidor para descartar el producto.');
    }
  };

  const getExpirationStatus = (expiryDateStr) => {
    const expiryDate = new Date(expiryDateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    expiryDate.setHours(0, 0, 0, 0);
    
    const diffTime = expiryDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) {
      return { 
        color: 'red', 
        label: 'Producto Vencido', 
        badgeClass: 'text-red-600 bg-red-50 border-red-100', 
        borderClass: 'border-red-200 focus-within:ring-red-100'
      };
    } else if (diffDays <= 4) {
      return { 
        color: 'orange', 
        label: `Vence en ${diffDays} día(s)`, 
        badgeClass: 'text-amber-700 bg-amber-50 border-amber-100', 
        borderClass: 'border-amber-200 focus-within:ring-amber-100'
      };
    } else {
      return { 
        color: 'green', 
        label: `Vence en ${diffDays} días`, 
        badgeClass: 'text-green-700 bg-green-50 border-green-100', 
        borderClass: 'border-green-200 focus-within:ring-green-100'
      };
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(val || 0);
  };


  // Gatekeeper: only Campesinos and Tenderos allowed
  if (!isSeller) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-center font-sans">
        <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-slate-100 shadow-xl">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500 mx-auto mb-4 border border-red-100 shadow-sm">
            <ShieldAlert className="h-8 w-8" />
          </div>
          <span className="inline-block rounded-full bg-red-100/70 text-red-700 px-3 py-1 text-[10px] font-black uppercase tracking-wider mb-2">
            Acceso Exclusivo
          </span>
          <h2 className="text-2xl font-black text-slate-900 mb-2">Sección Restringida</h2>
          <p className="text-sm text-slate-500 mb-6 leading-relaxed">
            Este formulario de registro de productos está configurado únicamente para los perfiles de <strong>Campesino / Productor</strong> y <strong>Tendero / Tienda</strong>.
          </p>
          <button
            onClick={onBack}
            className="w-full rounded-2xl bg-slate-900 hover:bg-slate-800 text-white py-3.5 px-6 text-xs font-black tracking-wider uppercase shadow-lg transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
          >
            <Home className="h-4 w-4" />
            Volver a la Pantalla de Inicio
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans pb-16">
      
      {/* ── NAVEGADOR EN LA PARTE SUPERIOR (SUPERIOR NAVIGATION BAR) ── */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 py-3 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          
          {/* Left: Brand & Profile Badge */}
          <div className="flex items-center justify-between md:justify-start gap-3">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white font-black text-base shadow-md shadow-blue-200">
                S
              </div>
              <div className="leading-tight">
                <span className="font-black text-slate-900 text-base">SAD<span className="text-blue-600">YA</span></span>
                <span className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                  Módulo de Productos
                </span>
              </div>
            </div>

            {/* Profile Badge */}
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/70 text-blue-700 text-xs font-bold shadow-xs">
              <span>{isFarmer ? '🌾' : '🏪'}</span>
              <span>{isFarmer ? 'Perfil: Campesino' : 'Perfil: Tendero'}</span>
              <span className="hidden sm:inline text-[10px] opacity-75">({user?.nombres})</span>
            </div>
          </div>

          {/* Center: Navigation Controls (Inicio vs Registro de Productos vs Inventario) */}
          <nav className="flex items-center justify-center gap-1.5 bg-slate-100 p-1 rounded-2xl border border-slate-200 self-center">
            
            {/* 1. Botón: Pantalla de Inicio */}
            <button
              onClick={onBack}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 hover:text-blue-600 hover:bg-white transition-all shadow-none hover:shadow-xs cursor-pointer"
              title="Regresar a la pantalla de inicio (Marketplace)"
            >
              <Home className="h-4 w-4 text-slate-500" />
              <span>Pantalla de Inicio</span>
            </button>

            <div className="h-4 w-px bg-slate-200" />

            {/* 2. Botón: Publicar producto (formulario en 3 pasos) */}
            <button
              onClick={onPublish}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer bg-blue-600 text-white shadow-sm"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Publicar producto</span>
            </button>

            {/* 3. Mi Inventario */}
            <span className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold bg-white text-blue-600 shadow-xs">
              <Archive className="h-4 w-4" />
              <span>Mi Inventario</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-black bg-slate-200 text-slate-700">{products.length}</span>
            </span>
          </nav>

          {/* Right: Quick actions */}
          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 text-xs font-bold transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Salir al Inicio</span>
            </button>
          </div>

        </div>
      </header>

      {/* ── CONTENIDO PRINCIPAL SEGÚN PESTAÑA ACTIVA ── */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Notificaciones globales */}
        {error && (
          <div className="mb-6 flex items-center justify-between gap-3 bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 text-xs font-semibold shadow-xs">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="h-5 w-5 shrink-0 text-red-500" />
              <span>{error}</span>
            </div>
            <button onClick={() => setError('')} className="text-red-400 hover:text-red-700 font-bold">✕</button>
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-center justify-between gap-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl p-4 text-xs font-semibold shadow-xs">
            <div className="flex items-center gap-2.5">
              <CheckCircle className="h-5 w-5 shrink-0 text-emerald-600" />
              <span>{success}</span>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setSuccess('')} 
                className="bg-emerald-600 text-white px-3 py-1 rounded-xl text-[11px] font-bold hover:bg-emerald-700 transition-colors cursor-pointer"
              >
                Entendido
              </button>
              <button onClick={() => setSuccess('')} className="text-emerald-500 hover:text-emerald-800 font-bold ml-1">✕</button>
            </div>
          </div>
        )}

        <div className="grid gap-8 items-start max-w-3xl mx-auto grid-cols-1">

          {/* ================= SECCIÓN: MI INVENTARIO DE PRODUCTOS ================= */}
          {(
            <div className="w-full flex flex-col gap-6">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black text-slate-900">Mis Productos Publicados</h2>
              <p className="text-xs text-slate-400 mt-1">
                Visualiza el estado de tus excedentes y dónalos a fundaciones en caso de vencimiento.
              </p>
            </div>
            
            <div className="flex gap-2 self-start">
              <button
                onClick={onPublish}
                className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 text-xs font-bold transition-colors cursor-pointer"
              >
                + Publicar producto
              </button>
              <button
                onClick={fetchProducts}
                className="rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 px-4 py-2 text-xs font-bold transition-colors cursor-pointer"
              >
                🔄 Actualizar
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20 bg-white rounded-3xl border border-slate-100 shadow">
              <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full"></div>
            </div>
          ) : products.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {products.map((product) => {
                const expiryInfo = getExpirationStatus(product.fecha_vencimiento);
                const isDonated = product.id_estado === 3 || product.nombre_estado === 'Donado';
                const formattedDate = new Date(product.fecha_vencimiento).toLocaleDateString('es-CO', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric'
                });
                
                // Fallback default image depending on category
                const defaultImages = {
                  Verduras: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&fit=crop&q=80',
                  Frutas: 'https://images.unsplash.com/photo-1619546813926-a78fa6372cd2?w=400&fit=crop&q=80',
                  Granos: 'https://images.unsplash.com/photo-1574316071802-0d684efa7bf5?w=400&fit=crop&q=80',
                  Carnes: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400&fit=crop&q=80',
                  Lácteos: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&fit=crop&q=80',
                  Panadería: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&fit=crop&q=80'
                };
                const displayImage = product.imagen_url || defaultImages[product.categoria] || 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=400&fit=crop&q=80';

                return (
                  <div
                    key={product.id_producto}
                    className={`rounded-2xl border-2 bg-white shadow-sm overflow-hidden flex flex-col group hover:shadow-md transition-all ${
                      isDonated ? 'opacity-85 border-slate-100 bg-slate-50/50' : expiryInfo.borderClass
                    }`}
                  >
                    
                    {/* Visual header image and badge */}
                    <div className="h-32 w-full relative bg-slate-100">
                      <img 
                        src={displayImage} 
                        alt={product.nombre_producto}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 items-center">
                        <span className="bg-slate-900/70 backdrop-blur-sm text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-md">
                          {product.categoria}
                        </span>
                        
                        {isDonated ? (
                          <span className="bg-green-600 text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-md flex items-center gap-1 shadow-sm">
                            <CheckCircle className="h-2.5 w-2.5" /> Donado
                          </span>
                        ) : (
                          <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md border shadow-sm ${expiryInfo.badgeClass}`}>
                            {expiryInfo.label}
                          </span>
                        )}
                      </div>

                      {/* Stock overlay badge */}
                      <div className="absolute bottom-3 right-3 bg-slate-900/80 backdrop-blur-sm text-white px-2.5 py-1 rounded-xl text-xs font-bold">
                        Stock: {product.cantidad_disponible} {unitOf({ descripcion: product.descripcion })}
                      </div>
                    </div>

                    {/* Card Content info */}
                    <div className="p-4 flex-grow flex flex-col justify-between">
                      <div>
                        <h4 className="text-sm font-extrabold text-slate-900 line-clamp-1">
                          {product.nombre_producto}
                        </h4>
                        
                        {product.descripcion && (
                          <p className="text-[11px] text-slate-400 mt-1 leading-relaxed line-clamp-2">
                            {product.descripcion}
                          </p>
                        )}
                        
                        <div className="mt-3 flex items-baseline gap-2">
                          {product.costo_con_descuento ? (
                            <>
                              <span className="text-sm font-black text-blue-600">
                                {formatCurrency(product.costo_con_descuento)}
                              </span>
                              <span className="text-[10px] font-bold text-slate-400 line-through">
                                {formatCurrency(product.costo_original)}
                              </span>
                              <span className="text-[9px] font-black text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                                -{Math.round(((product.costo_original - product.costo_con_descuento) / product.costo_original) * 100)}%
                              </span>
                            </>
                          ) : (
                            <span className="text-sm font-black text-slate-800">
                              {formatCurrency(product.costo_original)}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-semibold gap-2">
                        <span>Vence: <strong className="text-slate-700">{formattedDate}</strong></span>

                        {/* Expiry Action Buttons (Donate / Discard) */}
                        {expiryInfo.color !== 'red' && !isDonated && [1, 4, 6].includes(product.id_estado) && (
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditing(product)}
                              className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-2.5 py-1 font-bold transition-all cursor-pointer text-[10px]"
                              title="Cambiar precio, promoción, cantidad o fecha"
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemove(product)}
                              className="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-lg px-2.5 py-1 font-bold transition-all cursor-pointer text-[10px]"
                              title="Quitar de la venta"
                            >
                              Quitar
                            </button>
                          </div>
                        )}

                        {expiryInfo.color === 'red' && !isDonated && product.cantidad_disponible > 0 && (
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleDonate(product.id_producto, product.cantidad_disponible)}
                              className="bg-red-500 hover:bg-red-600 text-white rounded-lg px-2 py-1 font-bold transition-all hover:scale-105 active:scale-95 flex items-center gap-0.5 cursor-pointer text-[10px]"
                              title="Donar este excedente a fundaciones"
                            >
                              <HeartHandshake className="h-3 w-3" /> Donar
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDiscard(product.id_producto)}
                              className="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-lg px-2 py-1 font-bold transition-all hover:scale-105 active:scale-95 flex items-center gap-0.5 cursor-pointer text-[10px]"
                              title="Descartar y dar de baja del catálogo"
                            >
                              <Archive className="h-3 w-3" /> Descartar
                            </button>
                          </div>
                        )}

                        {isDonated && (
                          <span className="text-green-600 font-bold flex items-center gap-1 select-none">
                            <CheckCircle className="h-3 w-3 shrink-0" /> Alimento Rescatado
                          </span>
                        )}
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm">
              <ShoppingBag className="h-12 w-12 text-slate-200 mx-auto mb-3" />
              <h4 className="text-base font-bold text-slate-800">Tu catálogo está vacío</h4>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                No has publicado ningún excedente alimenticio todavía. Usa el formulario de la izquierda para comenzar a publicar en el catálogo real.
              </p>
            </div>
          )}

        </div>
      )}

        </div>

      </main>

      {editing && (
        <EditProductModal
          product={editing}
          onClose={() => setEditing(null)}
          onSaved={(msg) => { setEditing(null); setSuccess(msg); fetchProducts(); }}
        />
      )}
    </div>
  );
}
