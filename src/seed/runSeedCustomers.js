require('dotenv').config();
const { sequelize } = require('../models');
const { seedCatalog } = require('./seedCatalog');
const { seedCustomers } = require('./seedCustomers');

(async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
    await seedCatalog();
    const result = await seedCustomers();
    console.log(
      `✅ Customers seeded successfully: ${result.created} created (${result.total} total demo accounts).`
    );
    console.log(`🔑 Default password for all demo accounts: ${result.demoPassword}`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Customers seed failed:', err);
    process.exit(1);
  }
})();
