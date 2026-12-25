const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { environment } = require('./config/environment');
const healthRoutes = require('./routes/health');
const authRoutes = require('./modules/auth/routes');
const checkoutRoutes = require('./modules/checkout/routes');
const catalogueRoutes = require('./modules/catalogue/routes');
const customerRoutes = require('./modules/customers/routes');
const inventoryRoutes = require('./modules/inventory/routes');
const cartRoutes = require('./modules/cart/routes');
const wishlistRoutes = require('./modules/wishlist/routes');
const orderRoutes = require('./modules/orders/routes');
const adminRoutes = require('./modules/admin/routes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const { randomUUID } = require('node:crypto');

const app = express();

app.use((req, res, next) => {
  const incoming = req.get('x-correlation-id');
  req.requestId = typeof incoming === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(incoming)
    ? incoming
    : randomUUID();
  res.setHeader('X-Correlation-ID', req.requestId);
  next();
});

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({
  origin: environment.corsOrigin === '*' ? '*' : environment.corsOrigin.split(',').map(value => value.trim()),
  credentials: true
}));
app.use(express.json({
  limit: '1mb',
  verify: (req, _res, buffer) => { req.rawBody = Buffer.from(buffer); }
}));
app.use(express.urlencoded({ extended: true }));

app.get('/', (_req, res) => {
  res.json({ name: 'AtoZTechstore API', status: 'operating' });
});
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/checkout', checkoutRoutes);
app.use('/api', catalogueRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
