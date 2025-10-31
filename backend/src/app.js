// app.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');

const { errorHandler } = require('./middlewares/errorHandler');
const logger = require('./utils/logger');
const { sequelize } = require('./models/mysql');
const { auth, optionalAuth } = require('./middlewares/auth'); // ⬅️ dùng thêm optionalAuth

const app = express();
console.log('[DB]', sequelize.config.host, sequelize.config.database);

// ===== Allowed origins =====
const allowedOrigins = (process.env.FRONTEND_ORIGINS || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

if (allowedOrigins.length === 0) {
  allowedOrigins.push(
    'http://localhost:5000',
    'http://127.0.0.1:5000',
    'http://localhost:5173',
    'http://127.0.0.1:5173'
  );
}

// ---------- Core middlewares ----------
app.use(cookieParser());

// CORS cho API
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true); // Postman/curl
      if (allowedOrigins.includes(origin)) return cb(null, true);
      return cb(new Error('Not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'token'],
  })
);
app.options('*', cors());

// HELMET: đổi CORP để ảnh cross-origin không bị chặn
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: process.env.NODE_ENV === 'production' ? undefined : false,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  morgan('dev', {
    stream: { write: (msg) => logger.info(msg.trim()) },
  })
);

// ------- Static files (/uploads) -------
const uploadsDir = path.resolve(process.cwd(), 'uploads');
app.use(
  '/uploads',
  express.static(uploadsDir, {
    fallthrough: true,
    setHeaders: (res) => {
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      res.setHeader('Access-Control-Allow-Origin', '*');
    },
  })
);

// (tuỳ chọn) no-cache cho vài endpoint động
app.use(['/api/cart', '/api/orders', '/api/recommend', '/api/events'], (req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  next();
});

// ---------- Health check ----------
app.get('/api/health', (req, res) => res.json({ ok: true, uptime: process.uptime() }));

// ---------- Debug: xem user từ token/cookie ----------
app.get('/api/debug/whoami', auth, (req, res) => {
  res.json({ user: req.user || null });
});

// ---------- Rate limit (login endpoints) ----------
const loginLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/users/login', loginLimiter);
app.use('/api/users/admin', loginLimiter);

// ---------- API Routes ----------
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/customers', require('./routes/customerRoutes'));
app.use('/api/kol-tiers', require('./routes/kolTierRoutes'));
app.use('/api/kols', require('./routes/kolRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/kol-payouts', require('./routes/kolPayoutRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));
app.use('/api/track', require('./routes/trackingRoutes'));
app.use('/api/commission', require('./routes/KolRoutes/commissionRoutes'));
app.use('/api/kol-stats', require('./routes/KolRoutes/kolStatsRoutes'));
app.use('/api/kol-report', require('./routes/KolRoutes/kolReportRoutes'));
app.use('/api/cart', require('./routes/cartRoutes'));
app.use('/api/recommend', require('./routes/recommend'));

// ❗ Quan trọng: cho phép ẩn danh ở /api/events (không 401)
app.use('/api/events', optionalAuth, require('./routes/eventRoutes'));

app.use('/api/order1', require('./routes/order1Routes'));
app.use('/api', require('./routes/index'));

// ---------- 404 ----------
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// ---------- Error handler ----------
app.use(errorHandler);

module.exports = app;

// Nếu chạy trực tiếp:
// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => console.log(`Server started on ${PORT}`));
