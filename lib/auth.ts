import { compare, hash } from 'bcrypt';
import { prisma } from './prisma';
import { Role } from '@/shared/types';
import crypto from 'crypto';

// Re-export session functions from session.ts (avoid bcrypt in middleware)
export { createSession, getSessionUser, deleteSession, cleanupExpiredSessions } from './session';

const SALT_ROUNDS = 12;

export async function hashPassword(password: string): Promise<string> {
  return hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return compare(password, hashedPassword);
}

export async function generateResetToken(email: string): Promise<string | null> {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return null;

  const resetToken = crypto.randomBytes(32).toString('hex');
  const resetExpires = new Date();
  resetExpires.setHours(resetExpires.getHours() + 1); // 1 hour

  await prisma.user.update({
    where: { id: user.id },
    data: { resetToken, resetExpires },
  });

  return resetToken;
}

export async function resetPassword(token: string, newPassword: string): Promise<boolean> {
  const user = await prisma.user.findFirst({
    where: {
      resetToken: token,
      resetExpires: {
        gt: new Date(),
      },
    },
  });

  if (!user) return false;

  const hashedPassword = await hashPassword(newPassword);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      password: hashedPassword,
      resetToken: null,
      resetExpires: null,
    },
  });

  // Invalidate all sessions for this user
  await prisma.session.deleteMany({
    where: { userId: user.id },
  });

  return true;
}

export function hasPermission(role: Role, permission: string): boolean {
  const permissions: Record<Role, string[]> = {
    ADMIN: ['*'], // All permissions
    EDITOR: ['edit_posts', 'create_posts', 'manage_publications', 'manage_literature'],
    CONTRIBUTOR: ['create_posts', 'edit_own_posts', 'create_notes'],
    VIEWER: ['view_published'],
  };

  if (permissions[role].includes('*')) return true;
  return permissions[role].includes(permission);
}

export function canAccessResource(userRole: Role, resourceOwnerId: string, userId: string): boolean {
  // Admin can access everything
  if (userRole === 'ADMIN') return true;

  // User can access their own resources
  if (resourceOwnerId === userId) return true;

  return false;
}
