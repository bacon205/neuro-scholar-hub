import { NextRequest } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/auth';
import { requireRole, apiResponse, apiError } from '@/lib/api-middleware';
import { validateEmail, validatePassword } from '@/lib/utils';

const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2),
  role: z.enum(['ADMIN', 'EDITOR', 'CONTRIBUTOR', 'VIEWER']).optional(),
});

// GET /api/users - List all users (Admin only)
export async function GET(request: NextRequest) {
  return requireRole(request, ['ADMIN'], async (req, user) => {
    try {
      const users = await prisma.user.findMany({
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          createdAt: true,
          updatedAt: true,
          emailVerified: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      return apiResponse({ users });
    } catch (error) {
      console.error('Get users error:', error);
      return apiError('Internal server error', 500);
    }
  });
}

// POST /api/users - Create/invite user (Admin only)
export async function POST(request: NextRequest) {
  return requireRole(request, ['ADMIN'], async (req, user) => {
    try {
      const body = await request.json();
      const { email, password, name, role } = createUserSchema.parse(body);

      // Validate email
      if (!validateEmail(email)) {
        return apiError('Invalid email address', 400);
      }

      // Validate password
      const passwordValidation = validatePassword(password);
      if (!passwordValidation.valid) {
        return apiError(passwordValidation.message!, 400);
      }

      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: email.toLowerCase() },
      });

      if (existingUser) {
        return apiError('User with this email already exists', 400);
      }

      // Hash password
      const hashedPassword = await hashPassword(password);

      // Create user
      const newUser = await prisma.user.create({
        data: {
          email: email.toLowerCase(),
          password: hashedPassword,
          name,
          role: role || 'VIEWER',
        },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          createdAt: true,
        },
      });

      // TODO: Send welcome email with login credentials

      return apiResponse({ user: newUser }, 201);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return apiError(error.errors[0].message, 400);
      }
      console.error('Create user error:', error);
      return apiError('Internal server error', 500);
    }
  });
}
