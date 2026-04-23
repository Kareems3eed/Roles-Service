import { Request, Response, NextFunction } from 'express';
import { rolesService } from '../services/roles.service';

/**
 * @description Controller class for role-related HTTP handlers
 */
export class RolesController {
  /**
   * @description Handles GET / request to fetch all roles
   */
  async getAllRoles(req: Request, res: Response, next: NextFunction) {
    try {
      const roles = await rolesService.getAllRoles();
      res.status(200).json(roles);
    } catch (error) {
      next(error);
    }
  }

  /**
   * @description Handles GET /:name request to fetch a role by its name
   */
  async getRoleByName(req: Request, res: Response, next: NextFunction) {
    try {
      const name = String(req.params.name);
      const role = await rolesService.getRoleByName(name);
      
      if (!role) {
        return res.status(404).json({ error: 'Role not found' });
      }

      res.status(200).json(role);
    } catch (error) {
      next(error);
    }
  }

  /**
   * @description Handles POST / request to create a new role
   */
  async createRole(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, description } = req.body;
      const role = await rolesService.createRole(name, description);
      res.status(201).json(role);
    } catch (error) {
      next(error);
    }
  }
}

export const rolesController = new RolesController();
