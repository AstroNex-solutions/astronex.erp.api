require('dotenv').config();
const { sequelize } = require('../models');
const { seedCatalog } = require('./seedCatalog');
const { seedCustomers } = require('./seedCustomers');
const { seedErpData } = require('./seedErpData');

(async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
    await seedCatalog();
    const result = await seedCustomers();
    const erpSeeded = await seedErpData();
    console.log('✅ Catalog seeded successfully (7 modules, 20 activities).');
    console.log(
      `✅ Customers seeded successfully: ${result.created} created (${result.total} total demo accounts).`
    );
    console.log(`✅ ERP operational data seeded for ${erpSeeded} tenant(s).`);
    console.log(`🔑 Default password for all demo accounts: ${result.demoPassword}`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  }
})();
