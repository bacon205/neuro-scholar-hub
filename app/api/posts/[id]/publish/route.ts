import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole, apiResponse, apiError } from '@/lib/api-middleware'

// PATCH /api/posts/[id]/publish - Publish a draft post
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return requireRole(request, ['ADMIN', 'EDITOR'], async (req, user) => {
    try {
      const { id } = await params

      // Check if post exists
      const existingPost = await prisma.post.findUnique({
        where: { id },
      })

      if (!existingPost) {
        return apiError('Post not found', 404)
      }

      // Validate that post has at least one title and content
      if (!existingPost.titleEn && !existingPost.titleFr) {
        return apiError('Cannot publish: Post must have at least one title', 400)
      }

      if (!existingPost.contentEn && !existingPost.contentFr) {
        return apiError('Cannot publish: Post must have at least one content', 400)
      }

      // Update status to PUBLISHED and set publishedAt
      const post = await prisma.post.update({
        where: { id },
        data: {
          status: 'PUBLISHED',
          publishedAt: existingPost.publishedAt || new Date(),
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

      return apiResponse({ post })
    } catch (error) {
      console.error('Publish post error:', error)
      return apiError('Internal server error', 500)
    }
  })
}
