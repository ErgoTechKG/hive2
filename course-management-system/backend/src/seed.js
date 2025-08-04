import { seedDatabase } from './utils/seedData.js';
import { sequelize } from './models/index.js';

const runSeed = async () => {
  try {
    console.log('🚀 Connecting to database...');
    await sequelize.authenticate();
    console.log('✅ Database connection established');

    console.log('🔄 Syncing database tables...');
    await sequelize.sync({ force: true, alter: false }); // This will drop and recreate tables
    console.log('✅ Database tables synchronized');

    console.log('🌱 Seeding database with demo data...');
    await seedDatabase();
    console.log('✅ Database seeding completed');

    console.log('🎉 Setup complete! You can now start the server.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during database setup:', error);
    process.exit(1);
  }
};

runSeed();