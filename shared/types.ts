// Shared TypeScript types across frontend and backend

export type Role = 'ADMIN' | 'EDITOR' | 'CONTRIBUTOR' | 'VIEWER';
export type Language = 'EN' | 'FR';
export type PostStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type Visibility = 'PRIVATE' | 'PUBLIC_HIGHLIGHT';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  createdAt: Date;
  updatedAt: Date;
}

export interface Profile {
  id: string;
  userId: string;
  occupation: string;
  bio: {
    en: string;
    fr: string;
  };
  skills: string[];
  socialLinks: SocialLink[];
  avatarUrl?: string;
}

export interface SocialLink {
  platform: string;
  url: string;
  icon?: string;
}

export interface Publication {
  id: string;
  title: string;
  authors: string[];
  year: number;
  venue: string;
  abstract: string;
  doi?: string;
  citationCount?: number;
  scholarId?: string;
  bibtex?: string;
  pdfUrl?: string;
  tags: string[];
  importedAt: Date;
  updatedAt: Date;
}

export interface Post {
  id: string;
  slug: string;
  titleEn?: string;
  titleFr?: string;
  contentEn?: string;
  contentFr?: string;
  language: Language;
  status: PostStatus;
  authorId: string;
  author?: User;
  tags: string[];
  views: number;
  createdAt: Date;
  publishedAt?: Date;
  updatedAt: Date;
}

export interface LiteratureSummary {
  id: string;
  publicationId?: string;
  doi?: string;
  title: string;
  abstract: string;
  summary: string;
  keyPoints: string[];
  methods: string[];
  datasets: string[];
  metrics: string[];
  limitations: string[];
  relatedLinks: RelatedLink[];
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface RelatedLink {
  text: string;
  url: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  visibility: Visibility;
  userId: string;
  attachments: Attachment[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Attachment {
  name: string;
  url: string;
  size: number;
  type: string;
}

export interface SiteStats {
  id: string;
  date: Date;
  totalViews: number;
  uniqueVisitors: number;
  postViews: Record<string, number>;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Auth types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
  role?: Role;
}

export interface Session {
  user: User;
  token: string;
  expiresAt: Date;
}

// Permission helpers
export const canEditPost = (user: User, post: Post): boolean => {
  if (user.role === 'ADMIN' || user.role === 'EDITOR') return true;
  if (user.role === 'CONTRIBUTOR' && post.authorId === user.id) return true;
  return false;
};

export const canDeletePost = (user: User, post: Post): boolean => {
  if (user.role === 'ADMIN') return true;
  return false;
};

export const canManageUsers = (user: User): boolean => {
  return user.role === 'ADMIN';
};

export const canAccessNotes = (user: User, note: Note): boolean => {
  if (user.role === 'ADMIN') return true;
  if (note.userId === user.id) return true;
  if (note.visibility === 'PUBLIC_HIGHLIGHT') return true;
  return false;
};
