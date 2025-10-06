import { auth } from 'express-oauth2-jwt-bearer';
import type { Request, Response, NextFunction } from 'express';

// Auth0 JWT validation middleware
export const checkJwt = auth({
  audience: process.env.AUTH0_AUDIENCE,
  issuerBaseURL: process.env.AUTH0_ISSUER_BASE_URL,
  tokenSigningAlg: 'RS256'
});

// Optional auth middleware (doesn't require authentication)
export const optionalAuth = (req: Request, res: Response, next: NextFunction) => {
  // Try to authenticate, but don't fail if no token
  if (req.headers.authorization) {
    return checkJwt(req, res, next);
  } else {
    next();
  }
};

// Extract user info from Auth0 token
export const getUserFromToken = (req: any) => {
  if (req.auth && req.auth.payload) {
    return {
      id: req.auth.payload.sub,
      email: req.auth.payload.email || req.auth.payload['https://myapp.com/email'],
      name: req.auth.payload.name || req.auth.payload['https://myapp.com/name'],
      picture: req.auth.payload.picture || req.auth.payload['https://myapp.com/picture'],
    };
  }
  return null;
};

// Middleware to add user info to request
export const addUserToRequest = (req: any, res: Response, next: NextFunction) => {
  req.user = getUserFromToken(req);
  next();
};