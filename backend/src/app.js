// server.js
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');

const { errorHandler } = require('./middlewares/errorHandler');
const logger = require('./utils/logger');

// Routes
const indexRoutes = require('./routes/index');
const userRoutes = require('./routes/userRoutes');
const productRoutes = require('./routes/productRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const customerRoutes = require('./routes/customerRoutes');
const kolTierRoutes = require('./routes/kolTierRoutes');
const kolRoutes = require('./routes/kolRoutes');
const orderRoutes = require('./routes/orderRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const cartRoutes = require('./routes/cartRoutes');
const kolPayoutRoutes = require('./routes/kolPayoutRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const commissionRoutes = require('./routes/KolRoutes/commissionRoutes');
const trackingRoutes = require('./routes/trackingRoutes');
const kolStatsRoutes = require('./routes/KolRoutes/kolStatsRoutes');
const kolReportRoutes = require('./routes/KolRoutes/kolReportRoutes');

const app = express();
const { sequelize } = require('./models/mysql');
console.log('[DB]', sequelize.config.host, sequelize.config.database);

// ---------- Core middlewares ----------
app.use(cookieParser());
app.use(helmet());

// CORS (cho phép gửi Authorization/token & đầy đủ methods)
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

// ---------- Health check ----------
app.get('/api/health', (req, res) =>
  res.json({ ok: true, uptime: process.uptime() })
);

// ---------- Rate limit (login endpoints) ----------
const loginLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 phút
  max: 100,                  // tối đa 100 request/10'
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/users/login', loginLimiter);
app.use('/api/users/admin', loginLimiter);

// ---------- API Routes ----------
app.use('/api', indexRoutes);
app.use('/api/users', userRoutes);
// Đổi sang số nhiều để đồng bộ REST + FE
app.use('/api/products', productRoutes);
// Gắn đúng 1 lần cho categories (xoá mount trùng)
app.use('/api/categories', categoryRoutes);

app.use('/api/customers', customerRoutes);
app.use('/api/kol-tiers', kolTierRoutes);
app.use('/api/kols', kolRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/kol-payouts', kolPayoutRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/track', trackingRoutes);
app.use('/api/commission', commissionRoutes);
app.use('/api/kol-stats', kolStatsRoutes);
app.use('/api/kol-report', kolReportRoutes);
app.use('/api/cart', cartRoutes);

// ---------- 404 (sau tất cả routes) ----------
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// ---------- Error handler (luôn để CUỐI CÙNG) ----------
app.use(errorHandler);

module.exports = app;
