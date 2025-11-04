import { NextRequest } from 'next/server';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

export interface DecodedToken {
  userId: string;
  email: string;
  isAdmin?: boolean;
}

export function verifyToken(request: NextRequest): DecodedToken | null {
  try {
    const token = request.cookies.get('token')?.value;

    if (!token) {
      return null;
    }

    const decoded = jwt.verify(token, JWT_SECRET) as DecodedToken;
    return decoded;
  } catch (error) {
    return null;
  }
}

export function requireAuth(request: NextRequest): DecodedToken {
  const decoded = verifyToken(request);
  if (!decoded) {
    throw new Error('Not authenticated');
  }
  return decoded;
}

export function requireAdmin(request: NextRequest): DecodedToken {
  const decoded = requireAuth(request);
  if (!decoded.isAdmin) {
    throw new Error('Unauthorized - Admin access required');
  }
  return decoded;
}

