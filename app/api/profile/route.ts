import { NextRequest } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireRole, apiResponse, apiError } from '@/lib/api-middleware';

const socialLinkSchema = z.object({
  platform: z.string(),
  url: z.string().url(),
  icon: z.string().optional(),
});

const updateProfileSchema = z.object({
  occupation: z.string().min(2).optional(),
  bioEn: z.string().optional(),
  bioFr: z.string().optional(),
  skills: z.array(z.string()).optional(),
  socialLinks: z.array(socialLinkSchema).optional(),
  avatarUrl: z.string().url().optional().nullable(),
});

// GET /api/profile - Get main profile (public)
export async function GET(request: NextRequest) {
  try {
    // Get the admin/main user's profile
    const adminUser = await prisma.user.findFirst({
      where: { role: 'ADMIN' },
      include: { profile: true },
    });

    if (!adminUser || !adminUser.profile) {
      return apiError('Profile not found', 404);
    }

    return apiResponse({ profile: adminUser.profile });
  } catch (error) {
    console.error('Get profile error:', error);
    return apiError('Internal server error', 500);
  }
}

// PUT /api/profile - Update profile (Admin only)
export async function PUT(request: NextRequest) {
  return requireRole(request, ['ADMIN'], async (req, user) => {
    try {
      const body = await request.json();
      const data = updateProfileSchema.parse(body);

      // Find existing profile
      let profile = await prisma.profile.findUnique({
        where: { userId: user.id },
      });

      // Construct bio object
      const bio: any = {};
      if (profile) {
        const existingBio = profile.bio as any;
        bio.en = data.bioEn !== undefined ? data.bioEn : existingBio.en;
        bio.fr = data.bioFr !== undefined ? data.bioFr : existingBio.fr;
      } else {
        bio.en = data.bioEn || '';
        bio.fr = data.bioFr || '';
      }

      // Update or create profile
      if (profile) {
        profile = await prisma.profile.update({
          where: { userId: user.id },
          data: {
            occupation: data.occupation ?? profile.occupation,
            bio,
            skills: data.skills ?? profile.skills,
            socialLinks: (data.socialLinks ?? profile.socialLinks) as any,
            avatarUrl: data.avatarUrl !== undefined ? data.avatarUrl : profile.avatarUrl,
          },
        });
      } else {
        profile = await prisma.profile.create({
          data: {
            userId: user.id,
            occupation: data.occupation || '',
            bio,
            skills: data.skills || [],
            socialLinks: data.socialLinks || [],
            avatarUrl: data.avatarUrl || null,
          },
        });
      }

      return apiResponse({ profile });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return apiError(error.errors[0].message, 400);
      }
      console.error('Update profile error:', error);
      return apiError('Internal server error', 500);
    }
  });
}
