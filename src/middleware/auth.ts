import type { Request, Response, NextFunction } from 'express';
import { adminAuth } from '../lib/firebase-admin.ts';

export interface VerifiedUser {
  uid: string;
  email: string;
  name?: string;
}

export interface AuthRequest extends Request {
  user?: VerifiedUser;
}

export type TokenVerifier = (token: string) => Promise<VerifiedUser>;

export const defaultTokenVerifier: TokenVerifier = async (token: string) => {
  const decoded = await adminAuth.verifyIdToken(token);
  return {
    uid: decoded.uid,
    email: decoded.email ?? '',
    name: typeof decoded.name === 'string' ? decoded.name : undefined,
  };
};

export function createRequireAuth(verifyToken: TokenVerifier = defaultTokenVerifier) {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized: Missing bearer token' });
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      return res.status(401).json({ error: 'Unauthorized: Empty bearer token' });
    }

    try {
      req.user = await verifyToken(token);
      return next();
    } catch (error) {
      console.error('Error verifying Firebase ID token:', error);
      return res.status(401).json({ error: 'Unauthorized: Invalid token' });
    }
  };
}

export const requireAuth = createRequireAuth();
