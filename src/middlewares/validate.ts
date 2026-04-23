import { Request, Response, NextFunction } from 'express';
import { ZodType, ZodError } from 'zod';

/**
 * @description Generic middleware to validate request body against a Zod schema
 * @param {AnyZodObject} schema - The Zod schema to validate against
 * @returns {Function} Middleware function
 */
export const validate = (schema: ZodType<any>) => 
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = await schema.safeParseAsync(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'Validation failed',
          details: parsed.error.format(),
        });
      }
      req.body = parsed.data;
      next();
    } catch (error) {
      next(error);
    }
  };
