import { Router } from 'express';
import { rolesController } from '../controllers/roles.controller';
import { authenticate } from '../middlewares/authenticate';
import { requireRole } from '../middlewares/requireRole';
import { allowInternalOrAuthenticated } from '../middlewares/allowInternalOrAuthenticated';
import { validate } from '../middlewares/validate';
import { createRoleSchema } from '../schemas/role.schemas';

const router = Router();

/**
 * @description Role Management Routes
 */

/**
 * @openapi
 * /api/roles:
 *   get:
 *     summary: List all roles
 *     description: Returns a list of all defined roles in the system.
 *     tags: [Roles]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Array of roles
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/RoleResponse'
 *       401:
 *         description: Unauthorized
 */
router.get('/', authenticate, rolesController.getAllRoles);

/**
 * @openapi
 * /api/roles:
 *   post:
 *     summary: Create a new role
 *     description: Registers a new role in the system. Required admin privileges.
 *     tags: [Roles]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateRoleRequest'
 *     responses:
 *       201:
 *         description: Role created
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (Not admin)
 *       409:
 *         description: Role already exists
 */
router.post(
  '/',
  authenticate,
  requireRole('admin'),
  validate(createRoleSchema),
  rolesController.createRole
);

/**
 * @openapi
 * /api/roles/{name}:
 *   get:
 *     summary: Fetch role by name
 *     description: Fetches a single role by its name. Accepts either Bearer JWT or x-internal-secret header.
 *     tags: [Roles]
 *     parameters:
 *       - in: path
 *         name: name
 *         required: true
 *         schema:
 *           type: string
 *     security:
 *       - bearerAuth: []
 *       - internalSecret: []
 *     responses:
 *       200:
 *         description: Role document
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RoleResponse'
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Role not found
 */
router.get('/:name', allowInternalOrAuthenticated, rolesController.getRoleByName);

export { router as rolesRouter };
