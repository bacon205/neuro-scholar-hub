import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Eye, Calendar } from 'lucide-react'
import { format } from 'date-fns'
import { extractExcerpt, getPostTitle, getPostContent } from '@/lib/post-utils'

interface PostCardProps {
  post: {
    slug: string
    titleEn?: string
    titleFr?: string
    contentEn?: string
    contentFr?: string
    publishedAt?: string
    views: number
    tags: string[]
    author?: {
      name: string
    }
  }
  language: 'EN' | 'FR'
}

export default function PostCard({ post, language }: PostCardProps) {
  const title = getPostTitle(post, language)
  const content = getPostContent(post, language)
  const excerpt = extractExcerpt(content, 150)

  return (
    <Link href={`/blog/${post.slug}`}>
      <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer">
        <CardHeader>
          <div className="space-y-2">
            <CardTitle className="text-xl hover:text-blue-600 transition-colors">
              {title}
            </CardTitle>
            <CardDescription>
              <div className="flex items-center gap-4 text-sm text-gray-600">
                {post.publishedAt && (
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    <span>{format(new Date(post.publishedAt), 'MMM d, yyyy')}</span>
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <Eye className="h-3 w-3" />
                  <span>{post.views} views</span>
                </div>
                {post.author && <span>By {post.author.name}</span>}
              </div>
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700 mb-4">{excerpt}</p>
          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  )
}
