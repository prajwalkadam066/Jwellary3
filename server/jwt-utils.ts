import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || process.env.SESSION_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET or SESSION_SECRET environment variable is required');
}

// Ensure JWT_SECRET is typed as string (not undefined)
const SECRET: string = JWT_SECRET;

export interface JWTPayload {
  user_id: number;
  email: string;
  iat?: number;
  exp?: number;
}

export interface AuthUser {
  id: number;
  email: string;
}

/**
 * Generate a signed JWT token for a user
 */
export function generateToken(payload: { user_id: number; email: string }): string {
  return jwt.sign(
    {
      user_id: payload.user_id,
      email: payload.email,
    },
    SECRET,
    {
      expiresIn: JWT_EXPIRES_IN,
      issuer: 'jewellery-app',
      audience: 'jewellery-app-users',
    } as jwt.SignOptions
  );
}

/**
 * Verify and decode a JWT token
 * @param token JWT token string
 * @returns Decoded payload or null if invalid
 */
export function verifyToken(token: string): JWTPayload | null {
  try {
    const decoded = jwt.verify(token, SECRET, {
      issuer: 'jewellery-app',
      audience: 'jewellery-app-users',
    }) as jwt.JwtPayload;
    
    // Type-safe casting to our custom payload type
    const payload: JWTPayload = {
      user_id: decoded.user_id as number,
      email: decoded.email as string,
      iat: decoded.iat,
      exp: decoded.exp,
    };
    
    return payload;
  } catch (error: unknown) {
    // Log verification failures for security monitoring
    if (error instanceof jwt.JsonWebTokenError) {
      console.warn('JWT verification failed:', error.message);
    } else if (error instanceof jwt.TokenExpiredError) {
      console.warn('JWT token expired:', error.message);
    } else if (error instanceof jwt.NotBeforeError) {
      console.warn('JWT token not active yet:', error.message);
    } else {
      console.error('JWT verification error:', error);
    }
    return null;
  }
}

/**
 * Extract token from Authorization header
 */
export function extractTokenFromHeader(authHeader: string | undefined): string | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  
  const token = authHeader.substring(7);
  if (!token || token === 'undefined' || token === 'null') {
    return null;
  }
  
  return token;
}

/**
 * Convert JWT payload to AuthUser object for request context
 */
export function payloadToUser(payload: JWTPayload): AuthUser {
  return {
    id: payload.user_id,
    email: payload.email,
  };
}

/**
 * Secure middleware function to require JWT authentication
 */
export function createAuthMiddleware() {
  return (req: any, res: any, next: any) => {
    try {
      // Extract token from Authorization header
      const token = extractTokenFromHeader(req.headers.authorization);
      
      if (!token) {
        return res.status(401).json({ 
          success: false, 
          message: "Authorization token required" 
        });
      }

      // Verify and decode token
      const payload = verifyToken(token);
      
      if (!payload) {
        return res.status(401).json({ 
          success: false, 
          message: "Invalid or expired token" 
        });
      }

      // Attach user info to request object
      req.user = payloadToUser(payload);
      
      next();
    } catch (error) {
      console.error('Authentication middleware error:', error);
      return res.status(500).json({ 
        success: false, 
        message: "Authentication error" 
      });
    }
  };
}