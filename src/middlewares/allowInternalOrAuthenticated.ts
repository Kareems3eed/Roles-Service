import { Request, Response, NextFunction } from 'express';

interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    email: string;
    role: string;
  };
}
import { env } from '../config/env';
import { verifyAccessToken } from '../utils/jwt';

/**
 * @description Middleware to allow access via EITHER a valid internal secret OR a valid JWT token
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 * @param {NextFunction} next - Express next function
 */
export const allowInternalOrAuthenticated = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  // 1. Check internal secret first (service-to-service calls)
  const secret = req.headers['x-internal-secret'];
  if (secret && secret === env.INTERNAL_SECRET) {
    return next();
  }

  // 2. Fall back to JWT auth (user-facing calls)
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const payload = verifyAccessToken(token);
      req.user = { userId: payload.sub, email: payload.email, role: payload.role };
      return next();
    } catch (error) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
  }

  return res.status(401).json({ error: 'Authentication required' });
};
