'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import TiptapEditor from '@/components/editor/TiptapEditor'
import { ArrowLeft, Save, Send, Trash2 } from 'lucide-react'
import Link from 'next/link'

interface Post {
  id: string
  slug: string
  titleEn?: string
  titleFr?: string
  contentEn?: string
  contentFr?: string
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
  tags: string[]
  language: 'EN' | 'FR'
}

export default function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [activeTab, setActiveTab] = useState('en')
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [autoSaveStatus, setAutoSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle')

  // Form state
  const [titleEn, setTitleEn] = useState('')
  const [titleFr, setTitleFr] = useState('')
  const [contentEn, setContentEn] = useState('')
  const [contentFr, setContentFr] = useState('')
  const [slug, setSlug] = useState('')
  const [tags, setTags] = useState('')
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED' | 'ARCHIVED'>('DRAFT')
  const [language, setLanguage] = useState<'EN' | 'FR'>('EN')

  // Fetch post data
  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await fetch(`/api/posts/${id}`)
        if (response.ok) {
          const { data } = await response.json()
          const post: Post = data.post
          setTitleEn(post.titleEn || '')
          setTitleFr(post.titleFr || '')
          setContentEn(post.contentEn || '')
          setContentFr(post.contentFr || '')
          setSlug(post.slug)
          setTags(post.tags.join(', '))
          setStatus(post.status)
          setLanguage(post.language)
        } else {
          setMessage('Failed to load post')
        }
      } catch (error) {
        setMessage('An error occurred while loading post')
      } finally {
        setLoading(false)
      }
    }

    fetchPost()
  }, [id])

  // Auto-save functionality (every 30 seconds)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!loading && (titleEn || titleFr)) {
        handleAutoSave()
      }
    }, 30000)

    return () => clearTimeout(timer)
  }, [titleEn, titleFr, contentEn, contentFr, slug, tags, status, language, loading])

  const handleAutoSave = async () => {
    setAutoSaveStatus('saving')

    try {
      const response = await fetch(`/api/posts/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          titleEn: titleEn || undefined,
          titleFr: titleFr || undefined,
          contentEn: contentEn || undefined,
          contentFr: contentFr || undefined,
          slug,
          tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
          status,
          language,
        }),
      })

      if (response.ok) {
        setAutoSaveStatus('saved')
        setTimeout(() => setAutoSaveStatus('idle'), 2000)
      }
    } catch (error) {
      setAutoSaveStatus('idle')
    }
  }

  const handleSave = async (publish = false) => {
    setMessage('')
    setSaving(true)

    try {
      // Validate
      if (!titleEn && !titleFr) {
        setMessage('At least one title (EN or FR) is required')
        setSaving(false)
        return
      }

      if (!slug) {
        setMessage('Slug is required')
        setSaving(false)
        return
      }

      const response = await fetch(`/api/posts/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          titleEn: titleEn || undefined,
          titleFr: titleFr || undefined,
          contentEn: contentEn || undefined,
          contentFr: contentFr || undefined,
          slug,
          tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
          status: publish ? 'PUBLISHED' : status,
          language,
        }),
      })

      const result = await response.json()

      if (response.ok) {
        setMessage(`Post ${publish ? 'published' : 'updated'} successfully!`)
        setTimeout(() => {
          router.push('/admin/posts')
        }, 1000)
      } else {
        setMessage(result.error || `Failed to ${publish ? 'publish' : 'update'} post`)
      }
    } catch (error) {
      setMessage('An error occurred while saving post')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this post? This action cannot be undone.'))
      return

    try {
      const response = await fetch(`/api/posts/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setMessage('Post deleted successfully')
        setTimeout(() => {
          router.push('/admin/posts')
        }, 1000)
      } else {
        const { error } = await response.json()
        setMessage(error || 'Failed to delete post')
      }
    } catch (error) {
      setMessage('An error occurred while deleting post')
    }
  }

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <p className="text-gray-500">Loading post...</p>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/admin/posts">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold">Edit Post</h1>
            <p className="text-gray-600">Update your blog post</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {autoSaveStatus === 'saving' && (
            <span className="text-sm text-gray-500">Saving...</span>
          )}
          {autoSaveStatus === 'saved' && (
            <span className="text-sm text-green-600">Saved</span>
          )}
          <Button variant="destructive" onClick={handleDelete} size="sm">
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </Button>
        </div>
      </div>

      {/* Message */}
      {message && (
        <div
          className={`p-4 rounded-md ${
            message.includes('success')
              ? 'bg-green-50 text-green-800'
              : 'bg-red-50 text-red-800'
          }`}
        >
          {message}
        </div>
      )}

      {/* Content Tabs */}
      <Card>
        <CardHeader>
          <CardTitle>Content</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="en">English</TabsTrigger>
              <TabsTrigger value="fr">Français</TabsTrigger>
            </TabsList>

            <TabsContent value="en" className="space-y-4">
              <div>
                <Label htmlFor="titleEn">Title (EN)</Label>
                <Input
                  id="titleEn"
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  placeholder="Enter English title..."
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Content (EN)</Label>
                <div className="mt-1">
                  <TiptapEditor
                    content={contentEn}
                    onChange={setContentEn}
                    placeholder="Write your post content in English..."
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="fr" className="space-y-4">
              <div>
                <Label htmlFor="titleFr">Title (FR)</Label>
                <Input
                  id="titleFr"
                  value={titleFr}
                  onChange={(e) => setTitleFr(e.target.value)}
                  placeholder="Entrez le titre en français..."
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Content (FR)</Label>
                <div className="mt-1">
                  <TiptapEditor
                    content={contentFr}
                    onChange={setContentFr}
                    placeholder="Écrivez votre contenu en français..."
                  />
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Metadata */}
      <Card>
        <CardHeader>
          <CardTitle>Metadata</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="slug">Slug (URL)</Label>
            <Input
              id="slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="post-slug-here"
              className="mt-1"
            />
            <p className="text-sm text-gray-500 mt-1">
              Only lowercase letters, numbers, and hyphens.
            </p>
          </div>

          <div>
            <Label htmlFor="tags">Tags (comma-separated)</Label>
            <Input
              id="tags"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="research, machine-learning, tutorial"
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="status">Status</Label>
            <Select value={status} onValueChange={(v) => setStatus(v as typeof status)}>
              <SelectTrigger id="status" className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="DRAFT">Draft</SelectItem>
                <SelectItem value="PUBLISHED">Published</SelectItem>
                <SelectItem value="ARCHIVED">Archived</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="language">Primary Language</Label>
            <Select value={language} onValueChange={(v) => setLanguage(v as 'EN' | 'FR')}>
              <SelectTrigger id="language" className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="EN">English</SelectItem>
                <SelectItem value="FR">Français</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex gap-4 justify-end">
        <Button variant="outline" onClick={() => router.push('/admin/posts')}>
          Cancel
        </Button>
        <Button
          variant="outline"
          onClick={() => handleSave(false)}
          disabled={saving}
        >
          <Save className="h-4 w-4 mr-2" />
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
        {status !== 'PUBLISHED' && (
          <Button onClick={() => handleSave(true)} disabled={saving}>
            <Send className="h-4 w-4 mr-2" />
            {saving ? 'Publishing...' : 'Publish'}
          </Button>
        )}
      </div>
    </div>
  )
}
