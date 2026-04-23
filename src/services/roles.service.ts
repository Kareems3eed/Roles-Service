import { Role, IRole } from '../models/Role';
import { ConflictError } from '../middlewares/errorHandler';

/**
 * @description Service class for role-related business logic
 */
export class RolesService {
  /**
   * @description Fetches all roles from the database
   * @returns {Promise<IRole[]>} Array of role documents
   */
  async getAllRoles(): Promise<IRole[]> {
    return Role.find().sort({ createdAt: -1 });
  }

  /**
   * @description Fetches a single role by its name
   * @param {string} name - The role name (case-insensitive)
   * @returns {Promise<IRole | null>} Role document or null if not found
   */
  async getRoleByName(name: string): Promise<IRole | null> {
    return Role.findOne({ name: name.toLowerCase() });
  }

  /**
   * @description Creates a new role in the system
   * @param {string} name - The unique role name
   * @param {string} description - Human-readable description
   * @returns {Promise<IRole>} The created role document
   * @throws {ConflictError} If a role with the same name already exists
   */
  async createRole(name: string, description: string): Promise<IRole> {
    const existingRole = await this.getRoleByName(name);
    
    if (existingRole) {
      throw new ConflictError(`Role with name "${name}" already exists`);
    }

    const role = new Role({
      name: name.toLowerCase(),
      description,
    });

    return role.save();
  }
}

export const rolesService = new RolesService();
