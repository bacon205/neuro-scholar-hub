'use client'

import { useState, useEffect, use } from 'react'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import LanguageToggle from '@/components/blog/LanguageToggle'
import { getPostTitle, getPostContent, calculateReadingTime } from '@/lib/post-utils'
import { format } from 'date-fns'
import { ArrowLeft, Calendar, Eye, Clock, User } from 'lucide-react'
import 'katex/dist/katex.min.css'

interface Post {
  id: string
  slug: string
  titleEn?: string
  titleFr?: string
  contentEn?: string
  contentFr?: string
  publishedAt?: string
  views: number
  tags: string[]
  author: {
    name: string
    email: string
  }
}

export default function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params)
  const [post, setPost] = useState<Post | null>(null)
  const [loading, setLoading] = useState(true)
  const [language, setLanguage] = useState<'EN' | 'FR'>('EN')
  const [error, setError] = useState('')

  useEffect(() => {
    fetchPost()
  }, [slug])

  const fetchPost = async () => {
    try {
      const response = await fetch(`/api/posts/slug/${slug}`)
      if (response.ok) {
        const { data } = await response.json()
        setPost(data.post)
      } else {
        setError('Post not found')
      }
    } catch (error) {
      console.error('Failed to fetch post:', error)
      setError('Failed to load post')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-4xl mx-auto">
          <p className="text-gray-500">Loading post...</p>
        </div>
      </div>
    )
  }

  if (error || !post) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center py-12">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Post Not Found</h1>
            <p className="text-gray-600 mb-6">{error || 'The post you are looking for does not exist.'}</p>
            <Link href="/blog">
              <Button>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Blog
              </Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const title = getPostTitle(post, language)
  const content = getPostContent(post, language)
  const readingTime = calculateReadingTime(content)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto p-6">
          <div className="flex justify-between items-center mb-6">
            <Link href="/blog">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Blog
              </Button>
            </Link>
            <LanguageToggle value={language} onChange={setLanguage} />
          </div>

          <h1 className="text-4xl font-bold mb-4">{title}</h1>

          {/* Metadata */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-4">
            <div className="flex items-center gap-1">
              <User className="h-4 w-4" />
              <span>{post.author.name}</span>
            </div>
            {post.publishedAt && (
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                <span>{format(new Date(post.publishedAt), 'MMMM d, yyyy')}</span>
              </div>
            )}
            <div className="flex items-center gap-1">
              <Eye className="h-4 w-4" />
              <span>{post.views} views</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>{readingTime} min read</span>
            </div>
          </div>

          {/* Tags */}
          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto p-6">
        <article className="bg-white rounded-lg shadow-sm p-8">
          {content ? (
            <div
              className="prose prose-lg max-w-none"
              dangerouslySetInnerHTML={{ __html: content }}
            />
          ) : (
            <div className="text-center py-12 text-gray-500">
              <p>
                No content available in {language === 'EN' ? 'English' : 'French'}.
                {language === 'EN' && post.contentFr && ' Try switching to French.'}
                {language === 'FR' && post.contentEn && ' Try switching to English.'}
              </p>
            </div>
          )}
        </article>

        {/* Back to Blog */}
        <div className="mt-8 text-center">
          <Link href="/blog">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to All Posts
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
