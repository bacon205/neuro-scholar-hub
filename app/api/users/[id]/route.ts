import { NextRequest } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireRole, apiResponse, apiError } from '@/lib/api-middleware';

const updateUserSchema = z.object({
  role: z.enum(['ADMIN', 'EDITOR', 'CONTRIBUTOR', 'VIEWER']).optional(),
  name: z.string().min(2).optional(),
});

// PUT /api/users/[id] - Update user role/name (Admin only)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return requireRole(request, ['ADMIN'], async (req, user) => {
    try {
      const { id } = await params;
      const body = await request.json();
      const updates = updateUserSchema.parse(body);

      // Prevent admin from changing their own role
      if (id === user.id && updates.role && updates.role !== user.role) {
        return apiError('Cannot change your own role', 400);
      }

      const updatedUser = await prisma.user.update({
        where: { id },
        data: updates,
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          updatedAt: true,
        },
      });

      return apiResponse({ user: updatedUser });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return apiError(error.errors[0].message, 400);
      }
      console.error('Update user error:', error);
      return apiError('Internal server error', 500);
    }
  });
}

// DELETE /api/users/[id] - Delete user (Admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return requireRole(request, ['ADMIN'], async (req, user) => {
    try {
      const { id } = await params;

      // Prevent admin from deleting themselves
      if (id === user.id) {
        return apiError('Cannot delete your own account', 400);
      }

      await prisma.user.delete({
        where: { id },
      });

      return apiResponse({ message: 'User deleted successfully' });
    } catch (error) {
      console.error('Delete user error:', error);
      return apiError('Internal server error', 500);
    }
  });
}
