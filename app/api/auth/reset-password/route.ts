import { NextRequest } from 'next/server';
import { z } from 'zod';
import { resetPassword } from '@/lib/auth';
import { validatePassword } from '@/lib/utils';
import { apiResponse, apiError } from '@/lib/api-middleware';

const resetPasswordSchema = z.object({
  token: z.string(),
  password: z.string().min(8),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token, password } = resetPasswordSchema.parse(body);

    // Validate password strength
    const validation = validatePassword(password);
    if (!validation.valid) {
      return apiError(validation.message!, 400);
    }

    const success = await resetPassword(token, password);

    if (!success) {
      return apiError('Invalid or expired reset token', 400);
    }

    return apiResponse({ message: 'Password reset successful. Please log in.' });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return apiError(error.errors[0].message, 400);
    }
    console.error('Reset password error:', error);
    return apiError('Internal server error', 500);
  }
}
