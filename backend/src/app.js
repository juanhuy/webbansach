// server.js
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

const app = express();
console.log('[DB]', sequelize.config.host, sequelize.config.database);

// ---------- Core middlewares ----------
app.use(cookieParser());
app.use(helmet());
app.use(
  cors({
    origin: true, // hoặc ['http://localhost:5173']
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'token'],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  morgan('dev', {
    stream: { write: (msg) => logger.info(msg.trim()) },
  })
);

// Static files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// (tuỳ chọn) no-cache cho vài endpoint động dễ bị 304 khi dev
app.use(['/api/cart', '/api/orders', '/api/recommend', '/api/events'], (req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  next();
});

// ---------- Health check ----------
app.get('/api/health', (req, res) =>
  res.json({ ok: true, uptime: process.uptime() })
);

// ---------- Rate limit (login endpoints) ----------
const loginLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/users/login', loginLimiter);
app.use('/api/users/admin', loginLimiter); // nếu đây KHÔNG phải login, hãy bỏ limiter

// ---------- API Routes ----------
// ⚠️ ĐẶT CÁC ROUTER CHUYÊN BIỆT TRƯỚC
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/customers', require('./routes/customerRoutes'));
app.use('/api/kol-tiers', require('./routes/kolTierRoutes'));
app.use('/api/kols', require('./routes/kolRoutes'));
app.use('/api/orders', require('./routes/orderRoutes')); // <-- /api/orders/place ở đây
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/kol-payouts', require('./routes/kolPayoutRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));
app.use('/api/track', require('./routes/trackingRoutes'));
app.use('/api/commission', require('./routes/KolRoutes/commissionRoutes'));
app.use('/api/kol-stats', require('./routes/KolRoutes/kolStatsRoutes'));
app.use('/api/kol-report', require('./routes/KolRoutes/kolReportRoutes'));
app.use('/api/cart', require('./routes/cartRoutes'));
app.use('/api/recommend', require('./routes/recommend'));
app.use('/api/events', require('./routes/eventRoutes'));


app.use('/api/order1', require('./routes/order1Routes'));


app.use('/api', require('./routes/index'));

// ---------- 404 ----------
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// ---------- Error handler (CUỐI CÙNG) ----------
app.use(errorHandler);

module.exports = app;

// Nếu chạy trực tiếp:
// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => console.log(`Server started on ${PORT}`));
