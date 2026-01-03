import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-');
}

export function excerpt(text: string, maxLength: number = 160): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
}

export function parseBibtex(bibtex: string): Partial<{
  title: string;
  authors: string[];
  year: number;
  venue: string;
  doi: string;
  abstract: string;
}> {
  // Simple BibTeX parser - can be enhanced with a library
  const result: any = {};

  const titleMatch = bibtex.match(/title\s*=\s*{([^}]+)}/i);
  if (titleMatch) result.title = titleMatch[1];

  const authorMatch = bibtex.match(/author\s*=\s*{([^}]+)}/i);
  if (authorMatch) {
    result.authors = authorMatch[1].split(' and ').map(a => a.trim());
  }

  const yearMatch = bibtex.match(/year\s*=\s*{?(\d{4})}?/i);
  if (yearMatch) result.year = parseInt(yearMatch[1]);

  const venueMatch = bibtex.match(/(?:journal|booktitle)\s*=\s*{([^}]+)}/i);
  if (venueMatch) result.venue = venueMatch[1];

  const doiMatch = bibtex.match(/doi\s*=\s*{([^}]+)}/i);
  if (doiMatch) result.doi = doiMatch[1];

  return result;
}

export function validateEmail(email: string): boolean {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

export function validatePassword(password: string): { valid: boolean; message?: string } {
  if (password.length < 8) {
    return { valid: false, message: 'Password must be at least 8 characters' };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one uppercase letter' };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one lowercase letter' };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one number' };
  }
  return { valid: true };
}
