import { NextRequest } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireRole, apiResponse, apiError } from '@/lib/api-middleware';

const updatePublicationSchema = z.object({
  title: z.string().min(3).optional(),
  authors: z.array(z.string()).optional(),
  year: z.number().int().min(1900).max(2100).optional(),
  venue: z.string().optional(),
  abstract: z.string().optional(),
  doi: z.string().optional(),
  citationCount: z.number().int().optional(),
  scholarId: z.string().optional(),
  bibtex: z.string().optional(),
  pdfUrl: z.string().url().optional().nullable(),
  tags: z.array(z.string()).optional(),
});

// GET /api/publications/[id] - Get single publication
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const publication = await prisma.publication.findUnique({
      where: { id },
      include: {
        summaries: true,
      },
    });

    if (!publication) {
      return apiError('Publication not found', 404);
    }

    return apiResponse({ publication });
  } catch (error) {
    console.error('Get publication error:', error);
    return apiError('Internal server error', 500);
  }
}

// PUT /api/publications/[id] - Update publication (Admin/Editor)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return requireRole(request, ['ADMIN', 'EDITOR'], async (req, user) => {
    try {
      const { id } = await params;
      const body = await request.json();
      const data = updatePublicationSchema.parse(body);

      const publication = await prisma.publication.update({
        where: { id },
        data,
      });

      return apiResponse({ publication });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return apiError(error.errors[0].message, 400);
      }
      console.error('Update publication error:', error);
      return apiError('Internal server error', 500);
    }
  });
}

// DELETE /api/publications/[id] - Delete publication (Admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return requireRole(request, ['ADMIN'], async (req, user) => {
    try {
      const { id } = await params;

      await prisma.publication.delete({
        where: { id },
      });

      return apiResponse({ message: 'Publication deleted successfully' });
    } catch (error) {
      console.error('Delete publication error:', error);
      return apiError('Internal server error', 500);
    }
  });
}
