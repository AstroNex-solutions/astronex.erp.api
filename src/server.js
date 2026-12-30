require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { sequelize } = require('./models');
const { seedCatalog } = require('./seed/seedCatalog');
const catalogRoutes = require('./routes/catalog');
const authRoutes = require('./routes/auth');
const tenantRoutes = require('./routes/tenant');
const erpRoutes = require('./routes/erp');
const integrationsRoutes = require('./routes/integrations');
const storeV1Routes = require('./routes/storeV1');
const branchesRoutes = require('./routes/branches');
const rolesRoutes = require('./routes/roles');
const notificationsRoutes = require('./routes/notifications');
const categoriesRoutes = require('./routes/categories');
const adminRoutes = require('./routes/admin');
const analyticsRoutes = require('./routes/analytics');
const cosmeticsRoutes = require('./routes/cosmetics');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));

// Health check
app.get('/api/health', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    res.status(503).json({ status: 'error', database: 'disconnected', message: err.message });
  }
});

// API Routes
app.use('/api/catalog', catalogRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/tenant', tenantRoutes);
app.use('/api/erp', erpRoutes);
app.use('/api/integrations', integrationsRoutes);
app.use('/api/v1/store', storeV1Routes);
app.use('/api/branches', branchesRoutes);
app.use('/api/roles', rolesRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/cosmetics', cosmeticsRoutes);

// 404 for unknown API routes
app.use('/api', (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use(errorHandler);

async function startServer() {
  try {
    await sequelize.authenticate();
    console.log('✅ Connected to MySQL via Sequelize.');
    await sequelize.sync({ alter: process.env.NODE_ENV === 'development' });
    await seedCatalog();
    console.log('✅ Industry modules (7) and business activities (20) synced.');
  } catch (err) {
    console.error('⚠️ MySQL connection failed on startup:', err.message);
    console.error('   Check server/.env and ensure MySQL is running and the database exists.');
  }

  app.listen(PORT, () => {
    console.log(`🚀 Astronex ERP API running on http://localhost:${PORT}`);
  });
}

startServer();
