import { NextRequest } from 'next/server';
import { z } from 'zod';
import { generateResetToken } from '@/lib/auth';
import { apiResponse, apiError, rateLimit } from '@/lib/api-middleware';

const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const ip = request.headers.get('x-forwarded-for') || 'unknown';
    if (!rateLimit(`forgot-password:${ip}`, 3, 300000)) {
      return apiError('Too many password reset attempts. Please try again later.', 429);
    }

    const body = await request.json();
    const { email } = forgotPasswordSchema.parse(body);

    const resetToken = await generateResetToken(email.toLowerCase());

    // Always return success to prevent email enumeration
    // In production, send email with reset link here
    const resetUrl = `${process.env.APP_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;

    console.log('Password reset requested for:', email);
    console.log('Reset URL:', resetUrl);
    // TODO: Send email with resetUrl

    return apiResponse({
      message: 'If an account exists with that email, a password reset link has been sent.',
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return apiError(error.errors[0].message, 400);
    }
    console.error('Forgot password error:', error);
    return apiError('Internal server error', 500);
  }
}
