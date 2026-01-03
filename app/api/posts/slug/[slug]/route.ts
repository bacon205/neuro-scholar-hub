import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { apiResponse, apiError } from '@/lib/api-middleware'

// GET /api/posts/slug/[slug] - Get post by slug (for public pages)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params

    const post = await prisma.post.findUnique({
      where: { slug },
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

    // Only return published posts for public access
    if (post.status !== 'PUBLISHED') {
      return apiError('Post not found', 404)
    }

    // Increment view count
    await prisma.post.update({
      where: { id: post.id },
      data: { views: { increment: 1 } },
    })

    return apiResponse({ post })
  } catch (error) {
    console.error('Get post by slug error:', error)
    return apiError('Internal server error', 500)
  }
}
