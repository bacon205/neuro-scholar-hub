import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { requireRole, apiResponse, apiError } from '@/lib/api-middleware'

// Validation schema for updating a post
const updatePostSchema = z.object({
  titleEn: z.string().min(3).optional(),
  titleFr: z.string().min(3).optional(),
  contentEn: z.string().optional(),
  contentFr: z.string().optional(),
  slug: z.string().min(3).regex(/^[a-z0-9-]+$/).optional(),
  tags: z.array(z.string()).optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional(),
  language: z.enum(['EN', 'FR']).optional(),
})

// GET /api/posts/[id] - Get single post
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const post = await prisma.post.findUnique({
      where: { id },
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

    if (!post) {
      return apiError('Post not found', 404)
    }

    return apiResponse({ post })
  } catch (error) {
    console.error('Get post error:', error)
    return apiError('Internal server error', 500)
  }
}

// PUT /api/posts/[id] - Update post
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return requireRole(request, ['ADMIN', 'EDITOR'], async (req, user) => {
    try {
      const { id } = await params
      const body = await request.json()
      const data = updatePostSchema.parse(body)

      // Check if post exists
      const existingPost = await prisma.post.findUnique({
        where: { id },
      })

      if (!existingPost) {
        return apiError('Post not found', 404)
      }

      // Check if slug is being changed and if new slug already exists
      if (data.slug && data.slug !== existingPost.slug) {
        const slugExists = await prisma.post.findUnique({
          where: { slug: data.slug },
        })

        if (slugExists) {
          return apiError('Slug already exists', 400)
        }
      }

      // Update publishedAt if status changes to PUBLISHED
      const updateData: any = { ...data }
      if (data.status === 'PUBLISHED' && existingPost.status !== 'PUBLISHED') {
        updateData.publishedAt = new Date()
      }

      const post = await prisma.post.update({
        where: { id },
        data: updateData,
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

      return apiResponse({ post })
    } catch (error) {
      if (error instanceof z.ZodError) {
        return apiError(error.errors[0].message, 400)
      }
      console.error('Update post error:', error)
      return apiError('Internal server error', 500)
    }
  })
}

// DELETE /api/posts/[id] - Delete post
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return requireRole(request, ['ADMIN'], async (req, user) => {
    try {
      const { id } = await params

      // Check if post exists
      const existingPost = await prisma.post.findUnique({
        where: { id },
      })

      if (!existingPost) {
        return apiError('Post not found', 404)
      }

      await prisma.post.delete({
        where: { id },
      })

      return apiResponse({ message: 'Post deleted successfully' })
    } catch (error) {
      console.error('Delete post error:', error)
      return apiError('Internal server error', 500)
    }
  })
}
