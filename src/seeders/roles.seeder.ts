import { Role } from '../models/Role';

const DEFAULT_ROLES = [
  {
    name: 'user',
    description: 'Standard authenticated user with access to their own profile.',
  },
  {
    name: 'admin',
    description: 'Administrator with full access to user management endpoints.',
  },
];

/**
 * @description Seeds the default roles into the database.
 * ! Alert: This function is idempotent and safe to run on every startup.
 * @returns {Promise<void>}
 */
export const seedRoles = async (): Promise<void> => {
  try {
    for (const roleData of DEFAULT_ROLES) {
      await Role.updateOne(
        { name: roleData.name },
        { $setOnInsert: roleData },
        { upsert: true }
      );
    }
    console.log('[Seeder] Default roles seeded successfully.');
  } catch (error) {
    console.error('[Seeder] Seeding roles failed:', error);
    process.exit(1);
  }
};
