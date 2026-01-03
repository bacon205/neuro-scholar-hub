import { NextRequest } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireRole, apiResponse, apiError } from '@/lib/api-middleware';

const createPublicationSchema = z.object({
  title: z.string().min(3),
  authors: z.array(z.string()),
  year: z.number().int().min(1900).max(2100),
  venue: z.string(),
  abstract: z.string(),
  doi: z.string().optional(),
  citationCount: z.number().int().optional(),
  scholarId: z.string().optional(),
  bibtex: z.string().optional(),
  pdfUrl: z.string().url().optional(),
  tags: z.array(z.string()).optional(),
});

// GET /api/publications - List publications (public)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const year = searchParams.get('year');
    const tag = searchParams.get('tag');
    const search = searchParams.get('search');

    const where: any = {};

    if (year) {
      where.year = parseInt(year);
    }

    if (tag) {
      where.tags = { has: tag };
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { abstract: { contains: search, mode: 'insensitive' } },
        { venue: { contains: search, mode: 'insensitive' } },
      ];
    }

    const publications = await prisma.publication.findMany({
      where,
      orderBy: [{ year: 'desc' }, { importedAt: 'desc' }],
    });

    return apiResponse({ publications });
  } catch (error) {
    console.error('Get publications error:', error);
    return apiError('Internal server error', 500);
  }
}

// POST /api/publications - Create publication (Admin/Editor)
export async function POST(request: NextRequest) {
  return requireRole(request, ['ADMIN', 'EDITOR'], async (req, user) => {
    try {
      const body = await request.json();
      const data = createPublicationSchema.parse(body);

      const publication = await prisma.publication.create({
        data: {
          ...data,
          tags: data.tags || [],
        },
      });

      return apiResponse({ publication }, 201);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return apiError(error.errors[0].message, 400);
      }
      console.error('Create publication error:', error);
      return apiError('Internal server error', 500);
    }
  });
}
