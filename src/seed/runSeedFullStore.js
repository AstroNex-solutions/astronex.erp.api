require('dotenv').config();
const { sequelize } = require('../models');
const { seedCatalog } = require('./seedCatalog');
const { seedFullStore } = require('./seedFullStore');

(async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
    await seedCatalog();
    const res = await seedFullStore();
    if (res.alreadySeeded) {
      console.log(`ℹ️ Full test store already seeded: ${res.brandName}`);
    } else {
      console.log(`✅ Full test store seeded successfully: ${res.brandName}`);
      console.log('   Counts:', res.counts);
    }
    console.log(`📧 Owner Email: ${res.email}`);
    console.log(`🔑 Password:    ${res.password}`);
    console.log(`🔌 Store API Key (x-api-key): ${res.apiKey}`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Full store seed failed:', err);
    process.exit(1);
  }
})();
