// ═══════════════════════════════════════════════════════════
// db.js — Pool de Conexiones a PostgreSQL
// ═══════════════════════════════════════════════════════════
// Usa un Pool (NO conexiones individuales) para manejar
// múltiples usuarios concurrentes sin colapsar la BD.
// ═══════════════════════════════════════════════════════════

import pg from 'pg';
const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,

  // Máximo de conexiones simultáneas en el pool
  max: 20,

  // Tiempo máximo que una conexión puede estar inactiva antes de cerrarse (ms)
  idleTimeoutMillis: 30_000,

  // Tiempo máximo de espera para obtener una conexión del pool (ms)
  connectionTimeoutMillis: 5_000,
});

// ── Manejo de errores en clientes idle ──────────────────
// Si un cliente del pool emite un error inesperado mientras
// está inactivo, lo capturamos aquí para evitar crashes.
pool.on('error', (err) => {
  console.error('⚠️  Error inesperado en cliente idle del pool PostgreSQL:', err.message);
});

// ── Log de conexión exitosa (solo en desarrollo) ────────
pool.on('connect', () => {
  if (process.env.NODE_ENV === 'development') {
    console.log('🟢 Nueva conexión establecida con PostgreSQL');
  }
});

// ── Helper para ejecutar queries ────────────────────────
// Uso: const { rows } = await query('SELECT * FROM tabla WHERE id = $1', [id]);
export const query = (text, params) => pool.query(text, params);

// ── Migración de Esquema Auto-ejecutable ──────────────────
(async () => {
  try {
    await pool.query(`
      ALTER TABLE t_productos 
      ADD COLUMN IF NOT EXISTS descripcion text,
      ADD COLUMN IF NOT EXISTS imagen_url varchar;
    `);
    console.log('🟢 Columnas de base de datos validadas/actualizadas en t_productos');
  } catch (err) {
    console.error('⚠️  Error al verificar/actualizar columnas en t_productos:', err.message);
  }
})();

(async () => {
  try {
    await pool.query(`
      ALTER TABLE t_usuarios
      ADD COLUMN IF NOT EXISTS avisos_correo boolean DEFAULT false,
      ADD COLUMN IF NOT EXISTS email_avisos varchar(100),
      ADD COLUMN IF NOT EXISTS ultimo_aviso_correo date;
    `);
    console.log('🟢 Columnas de avisos por correo validadas/actualizadas en t_usuarios');
  } catch (err) {
    console.error('⚠️  Error al verificar/actualizar columnas de avisos en t_usuarios:', err.message);
  }
})();

// Exportar el pool por si se necesita acceso directo (transacciones, etc.)
export default pool;
