'use client'

import { useState, useEffect, useCallback } from 'react'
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
import { generateSlug } from '@/lib/post-utils'
import { ArrowLeft, Save, Send } from 'lucide-react'
import Link from 'next/link'

export default function NewPostPage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState('en')
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  // Form state
  const [titleEn, setTitleEn] = useState('')
  const [titleFr, setTitleFr] = useState('')
  const [contentEn, setContentEn] = useState('')
  const [contentFr, setContentFr] = useState('')
  const [slug, setSlug] = useState('')
  const [tags, setTags] = useState('')
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED' | 'ARCHIVED'>('DRAFT')
  const [language, setLanguage] = useState<'EN' | 'FR'>('EN')

  // Auto-generate slug from title
  useEffect(() => {
    const timer = setTimeout(() => {
      const sourceTitle = titleEn || titleFr
      if (sourceTitle && !slug) {
        setSlug(generateSlug(sourceTitle))
      }
    }, 500)

    return () => clearTimeout(timer)
  }, [titleEn, titleFr, slug])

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

      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          titleEn: titleEn || undefined,
          titleFr: titleFr || undefined,
          contentEn: contentEn || undefined,
          contentFr: contentFr || undefined,
          slug,
          tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
          status: publish ? 'PUBLISHED' : 'DRAFT',
          language,
        }),
      })

      const result = await response.json()

      if (response.ok) {
        setMessage(`Post ${publish ? 'published' : 'saved'} successfully!`)
        setTimeout(() => {
          router.push('/admin/posts')
        }, 1000)
      } else {
        setMessage(result.error || `Failed to ${publish ? 'publish' : 'save'} post`)
      }
    } catch (error) {
      setMessage('An error occurred while saving post')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/admin/posts">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Create New Post</h1>
          <p className="text-gray-600">Write a new blog post in English and/or French</p>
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
              Auto-generated from title. Only lowercase letters, numbers, and hyphens.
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
          {saving ? 'Saving...' : 'Save Draft'}
        </Button>
        <Button onClick={() => handleSave(true)} disabled={saving}>
          <Send className="h-4 w-4 mr-2" />
          {saving ? 'Publishing...' : 'Publish'}
        </Button>
      </div>
    </div>
  )
}
