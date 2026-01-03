export const APP_NAME = 'NeuroEngineering Scholar Hub';
export const APP_DESCRIPTION = 'Personal scholar profile, publications, blog, and research notebook';

export const SUPPORTED_LANGUAGES = ['en', 'fr'] as const;
export type SupportedLanguage = typeof SUPPORTED_LANGUAGES[number];

export const DEFAULT_LANGUAGE: SupportedLanguage = 'en';

export const ROLE_PERMISSIONS = {
  ADMIN: {
    canManageUsers: true,
    canEditAllPosts: true,
    canDeletePosts: true,
    canManagePublications: true,
    canAccessAllNotes: true,
    canExportData: true,
  },
  EDITOR: {
    canManageUsers: false,
    canEditAllPosts: true,
    canDeletePosts: false,
    canManagePublications: true,
    canAccessAllNotes: false,
    canExportData: false,
  },
  CONTRIBUTOR: {
    canManageUsers: false,
    canEditAllPosts: false,
    canDeletePosts: false,
    canManagePublications: false,
    canAccessAllNotes: false,
    canExportData: false,
  },
  VIEWER: {
    canManageUsers: false,
    canEditAllPosts: false,
    canDeletePosts: false,
    canManagePublications: false,
    canAccessAllNotes: false,
    canExportData: false,
  },
} as const;

export const SOCIAL_PLATFORMS = [
  { value: 'github', label: 'GitHub', icon: 'Github' },
  { value: 'linkedin', label: 'LinkedIn', icon: 'Linkedin' },
  { value: 'twitter', label: 'Twitter/X', icon: 'Twitter' },
  { value: 'scholar', label: 'Google Scholar', icon: 'GraduationCap' },
  { value: 'orcid', label: 'ORCID', icon: 'BookOpen' },
  { value: 'website', label: 'Website', icon: 'Globe' },
  { value: 'email', label: 'Email', icon: 'Mail' },
] as const;

export const POST_TAGS = [
  'machine-learning',
  'neuroscience',
  'signal-processing',
  'research',
  'tutorial',
  'announcement',
  'review',
] as const;

export const ITEMS_PER_PAGE = 10;
