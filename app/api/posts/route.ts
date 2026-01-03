import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { requireRole, apiResponse, apiError, authenticateRequest } from '@/lib/api-middleware'

// Validation schema for creating a post
const createPostSchema = z.object({
  titleEn: z.string().min(3).optional(),
  titleFr: z.string().min(3).optional(),
  contentEn: z.string().optional(),
  contentFr: z.string().optional(),
  slug: z.string().min(3).regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens'),
  tags: z.array(z.string()).default([]),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).default('DRAFT'),
  language: z.enum(['EN', 'FR']).default('EN'),
}).refine(
  (data) => data.titleEn || data.titleFr,
  { message: 'At least one title (EN or FR) is required' }
)

// GET /api/posts - List posts with filtering
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get('status')
    const tag = searchParams.get('tag')
    const search = searchParams.get('search')
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    // Check if user is authenticated to see drafts
    const user = await authenticateRequest(request)
    const canSeeAll = user && ['ADMIN', 'EDITOR'].includes(user.role)

    // Build where clause
    const where: any = {}

    // Non-admin users can only see published posts
    if (!canSeeAll) {
      where.status = 'PUBLISHED'
    } else if (status) {
      where.status = status
    }

    // Filter by tag
    if (tag) {
      where.tags = { has: tag }
    }

    // Search in titles and content
    if (search) {
      where.OR = [
        { titleEn: { contains: search, mode: 'insensitive' } },
        { titleFr: { contains: search, mode: 'insensitive' } },
        { contentEn: { contains: search, mode: 'insensitive' } },
        { contentFr: { contains: search, mode: 'insensitive' } },
      ]
    }

    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where,
        include: {
          author: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: { updatedAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.post.count({ where }),
    ])

    return apiResponse({
      posts,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    })
  } catch (error) {
    console.error('Get posts error:', error)
    return apiError('Internal server error', 500)
  }
}

// POST /api/posts - Create a new post
export async function POST(request: NextRequest) {
  return requireRole(request, ['ADMIN', 'EDITOR'], async (req, user) => {
    try {
      const body = await request.json()
      const data = createPostSchema.parse(body)

      // Check if slug already exists
      const existingPost = await prisma.post.findUnique({
        where: { slug: data.slug },
      })

      if (existingPost) {
        return apiError('Slug already exists', 400)
      }

      // Create the post
      const post = await prisma.post.create({
        data: {
          ...data,
          authorId: user.id,
          publishedAt: data.status === 'PUBLISHED' ? new Date() : null,
        },
        include: {
          author: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      })

      return apiResponse({ post }, 201)
    } catch (error) {
      if (error instanceof z.ZodError) {
        return apiError(error.errors[0].message, 400)
      }
      console.error('Create post error:', error)
      return apiError('Internal server error', 500)
    }
  })
}
