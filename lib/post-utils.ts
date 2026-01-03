import { slugify } from './utils'

/**
 * Generate a URL-friendly slug from a title
 * @param title - The post title
 * @returns URL-safe slug (lowercase, hyphens, alphanumeric)
 */
export function generateSlug(title: string): string {
  if (!title) return ''
  return slugify(title)
}

/**
 * Ensure slug is unique by appending a number if needed
 * @param baseSlug - The desired slug
 * @param existingSlugs - Array of already used slugs
 * @returns Unique slug
 */
export function ensureUniqueSlug(
  baseSlug: string,
  existingSlugs: string[]
): string {
  let slug = baseSlug
  let counter = 1

  while (existingSlugs.includes(slug)) {
    slug = `${baseSlug}-${counter}`
    counter++
  }

  return slug
}

/**
 * Extract plain text excerpt from HTML content
 * @param html - HTML content from Tiptap editor
 * @param maxLength - Maximum length of excerpt (default: 200)
 * @returns Plain text excerpt
 */
export function extractExcerpt(html: string, maxLength: number = 200): string {
  if (!html) return ''

  // Remove HTML tags
  const text = html.replace(/<[^>]*>/g, '')

  // Decode HTML entities
  const decodedText = text
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')

  // Trim and truncate
  const trimmed = decodedText.trim()
  if (trimmed.length <= maxLength) return trimmed

  // Truncate at word boundary
  const truncated = trimmed.substring(0, maxLength)
  const lastSpace = truncated.lastIndexOf(' ')

  return lastSpace > 0
    ? truncated.substring(0, lastSpace) + '...'
    : truncated + '...'
}

/**
 * Calculate estimated reading time
 * @param html - HTML content from Tiptap editor
 * @returns Reading time in minutes
 */
export function calculateReadingTime(html: string): number {
  if (!html) return 0

  const text = html.replace(/<[^>]*>/g, '')
  const words = text.trim().split(/\s+/).length
  const wordsPerMinute = 200

  return Math.ceil(words / wordsPerMinute)
}

/**
 * Validate post data before saving
 * @param data - Post data object
 * @returns Object with isValid flag and error message
 */
export function validatePostData(data: {
  titleEn?: string
  titleFr?: string
  contentEn?: string
  contentFr?: string
  slug: string
}): { isValid: boolean; error?: string } {
  // At least one title required
  if (!data.titleEn && !data.titleFr) {
    return { isValid: false, error: 'At least one title (EN or FR) is required' }
  }

  // At least one content required
  if (!data.contentEn && !data.contentFr) {
    return {
      isValid: false,
      error: 'At least one content (EN or FR) is required',
    }
  }

  // Slug required
  if (!data.slug || data.slug.trim().length === 0) {
    return { isValid: false, error: 'Slug is required' }
  }

  // Slug format validation
  if (!/^[a-z0-9-]+$/.test(data.slug)) {
    return {
      isValid: false,
      error: 'Slug can only contain lowercase letters, numbers, and hyphens',
    }
  }

  return { isValid: true }
}

/**
 * Format post tags for display
 * @param tags - Array of tag strings
 * @returns Formatted tags
 */
export function formatTags(tags: string[]): string[] {
  return tags
    .map((tag) => tag.trim().toLowerCase())
    .filter((tag) => tag.length > 0)
}

/**
 * Get post title in preferred language with fallback
 * @param post - Post object with titleEn and titleFr
 * @param preferredLanguage - Preferred language ('EN' or 'FR')
 * @returns Title in preferred language or fallback
 */
export function getPostTitle(
  post: { titleEn?: string; titleFr?: string },
  preferredLanguage: 'EN' | 'FR'
): string {
  if (preferredLanguage === 'EN') {
    return post.titleEn || post.titleFr || 'Untitled'
  } else {
    return post.titleFr || post.titleEn || 'Sans titre'
  }
}

/**
 * Get post content in preferred language with fallback
 * @param post - Post object with contentEn and contentFr
 * @param preferredLanguage - Preferred language ('EN' or 'FR')
 * @returns Content in preferred language or fallback
 */
export function getPostContent(
  post: { contentEn?: string; contentFr?: string },
  preferredLanguage: 'EN' | 'FR'
): string {
  if (preferredLanguage === 'EN') {
    return post.contentEn || post.contentFr || ''
  } else {
    return post.contentFr || post.contentEn || ''
  }
}
