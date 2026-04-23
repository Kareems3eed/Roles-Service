import { z } from 'zod';

/**
 * @description Validation schema for creating a new role
 */
export const createRoleSchema = z.object({
  name: z
    .string()
    .min(2, 'Role name must be at least 2 characters')
    .regex(/^[a-z]+$/, 'Role name must contain only lowercase letters'),
  description: z
    .string()
    .min(1, 'Description is required')
    .trim(),
});

/**
 * @description Type definition for the create role request body
 */
export type TCreateRoleRequest = z.infer<typeof createRoleSchema>;
