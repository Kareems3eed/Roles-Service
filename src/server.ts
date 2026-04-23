import { connectDB } from './config/database';
import { seedRoles } from './seeders/roles.seeder';
import app from './app';
import { env } from './config/env';

/**
 * @description Starts the Roles Service
 */
const start = async () => {
  // 1. Connect to MongoDB
  await connectDB();
  
  // 2. Run role seeder (seed user/admin roles)
  await seedRoles();
  
  // 3. Start Express server
  app.listen(env.PORT, () => {
    console.log(`[Roles Service] Running on port ${env.PORT}`);
  });
};

start().catch((err) => {
  console.error('[Roles Service] Startup failed:', err);
  process.exit(1);
});
