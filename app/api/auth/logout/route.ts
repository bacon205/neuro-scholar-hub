import { NextRequest, NextResponse } from 'next/server';
import { deleteSession } from '@/lib/auth';
import { apiResponse } from '@/lib/api-middleware';

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('session-token')?.value;

    if (token) {
      await deleteSession(token);
    }

    const response = apiResponse({ message: 'Logged out successfully' });
    response.cookies.delete('session-token');

    return response;
  } catch (error) {
    console.error('Logout error:', error);
    return apiResponse({ message: 'Logged out' });
  }
}
