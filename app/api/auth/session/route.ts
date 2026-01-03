import { NextRequest } from 'next/server';
import { authenticateRequest } from '@/lib/api-middleware';
import { apiResponse, apiError } from '@/lib/api-middleware';

export async function GET(request: NextRequest) {
  try {
    const user = await authenticateRequest(request);

    if (!user) {
      return apiError('Not authenticated', 401);
    }

    return apiResponse({ user });
  } catch (error) {
    console.error('Session error:', error);
    return apiError('Internal server error', 500);
  }
}
