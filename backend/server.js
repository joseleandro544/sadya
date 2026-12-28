// ═══════════════════════════════════════════════════════════
// server.js — Punto de entrada del Backend SADYA
// ═══════════════════════════════════════════════════════════

// 1. Cargar variables de entorno ANTES de cualquier otra cosa
import 'dotenv/config';

import express from 'express';
import cors from 'cors';

// Importar rutas
import healthRoutes from './routes/health.js';
import registerRoutes from './routes/register.js';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import profileRoutes from './routes/profile.js';
import imageRoutes from './routes/images.js';
import alertRoutes from './routes/alerts.js';
import { attachTokenOnSuccess } from './middleware/auth.js';

// ── Inicializar Express ─────────────────────────────────
const app = express();
const PORT = process.env.PORT || 3001;

// ── Middlewares Globales ────────────────────────────────
// Orígenes permitidos: en producción se leen de CORS_ORIGINS (separados por coma)
const allowedOrigins = process.env.NODE_ENV === 'production'
  ? (process.env.CORS_ORIGINS || 'https://sadya.co,https://www.sadya.co,https://lightslategray-dove-282993.hostingersite.com').split(',').map((o) => o.trim())
  : ['http://localhost:5185'];

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
}));

app.use(express.json({ limit: '10mb' }));                 // Parsear body JSON en peticiones POST/PUT (aumentado para base64)
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// ── Sesión: login y registro devuelven un token JWT ────
// (no se aplica a /auth/login-code: ese paso aún no verifica al usuario)
app.use(['/api/auth/login', '/api/auth/verify-otp', '/api/auth/social', '/api/register'], attachTokenOnSuccess);

// ── Registrar Rutas ─────────────────────────────────────
app.use('/api', healthRoutes);           // GET /api/health
app.use('/api', registerRoutes);         // POST /api/register/*
app.use('/api', authRoutes);             // POST /api/auth/*
app.use('/api', productRoutes);          // GET/POST /api/products/*
app.use('/api', profileRoutes);          // GET/PUT /api/profile/*
app.use('/api', alertRoutes);            // GET/PUT/POST /api/alerts/email, POST /api/cron/expiry-alerts
app.use('/api/images', imageRoutes);     // POST /api/images/signature (banco de imágenes)

// ── Ruta raíz informativa ───────────────────────────────
app.get('/', (_req, res) => {
  res.json({
    app: 'SADYA Backend API',
    version: '1.0.0',
    docs: 'Visita /api/health para verificar la conexión con la BD.',
  });
});

// ── Arrancar Servidor ───────────────────────────────────
app.listen(PORT, () => {
  console.log('');
  console.log('═══════════════════════════════════════════════');
  console.log(`🚀  SADYA Backend corriendo en http://localhost:${PORT}`);
  console.log(`📦  Entorno: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🗄️   BD: ${process.env.DATABASE_URL ? 'Configurada' : '⚠️  SIN CONFIGURAR'}`);
  console.log('═══════════════════════════════════════════════');
  console.log('');
});
