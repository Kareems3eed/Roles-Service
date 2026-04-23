import jwt from 'jsonwebtoken';
import { env } from '../config/env';

/**
 * @description Interface representing the JWT payload
 */
export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

/**
 * @description Verifies an access token and returns the decoded payload
 * ! Alert: This service only verifies tokens, it never signs them.
 * @param {string} token - The JWT token to verify
 * @returns {JwtPayload} The decoded payload
 */
export const verifyAccessToken = (token: string): JwtPayload => {
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtPayload;
};
