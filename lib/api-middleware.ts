import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from './auth';
import { User, Role } from '@/shared/types';

export interface AuthenticatedRequest extends NextRequest {
  user?: User;
}

export async function authenticateRequest(request: NextRequest): Promise<User | null> {
  const token = request.cookies.get('session-token')?.value;
  if (!token) return null;

  return await getSessionUser(token);
}

export async function requireAuth(
  request: NextRequest,
  handler: (req: NextRequest, user: User) => Promise<NextResponse>
): Promise<NextResponse> {
  const user = await authenticateRequest(request);

  if (!user) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized' },
      { status: 401 }
    );
  }

  return handler(request, user);
}

export async function requireRole(
  request: NextRequest,
  allowedRoles: Role[],
  handler: (req: NextRequest, user: User) => Promise<NextResponse>
): Promise<NextResponse> {
  const user = await authenticateRequest(request);

  if (!user) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized' },
      { status: 401 }
    );
  }

  if (!allowedRoles.includes(user.role)) {
    return NextResponse.json(
      { success: false, error: 'Forbidden - insufficient permissions' },
      { status: 403 }
    );
  }

  return handler(request, user);
}

export function apiResponse<T>(data: T, status: number = 200): NextResponse {
  return NextResponse.json({ success: true, data }, { status });
}

export function apiError(error: string, status: number = 400): NextResponse {
  return NextResponse.json({ success: false, error }, { status });
}

// Rate limiting helper (simple in-memory implementation)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(identifier: string, maxRequests: number = 5, windowMs: number = 60000): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(identifier);

  if (!record || record.resetAt < now) {
    rateLimitMap.set(identifier, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (record.count >= maxRequests) {
    return false;
  }

  record.count++;
  return true;
}

// Clean up expired rate limit records periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of rateLimitMap.entries()) {
    if (value.resetAt < now) {
      rateLimitMap.delete(key);
    }
  }
}, 60000); // Clean up every minute
