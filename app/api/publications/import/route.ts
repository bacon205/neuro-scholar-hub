import { NextRequest } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireRole, apiResponse, apiError } from '@/lib/api-middleware';
import { parseBibtex } from '@/lib/utils';

const importBibtexSchema = z.object({
  bibtex: z.string().min(10),
});

// POST /api/publications/import - Import from BibTeX (Admin/Editor)
export async function POST(request: NextRequest) {
  return requireRole(request, ['ADMIN', 'EDITOR'], async (req, user) => {
    try {
      const body = await request.json();
      const { bibtex } = importBibtexSchema.parse(body);

      // Split multiple BibTeX entries (simple approach: split by @article, @inproceedings, etc.)
      const entries = bibtex.split(/@(?=article|inproceedings|book|phdthesis|mastersthesis|techreport)/gi);
      const publications = [];

      for (const entry of entries) {
        if (!entry.trim()) continue;

        const fullEntry = '@' + entry;
        const parsed = parseBibtex(fullEntry);

        // Skip if missing required fields
        if (!parsed.title || !parsed.authors || !parsed.year || !parsed.venue) {
          console.warn('Skipping entry with missing required fields:', parsed);
          continue;
        }

        // Create publication
        const publication = await prisma.publication.create({
          data: {
            title: parsed.title,
            authors: parsed.authors,
            year: parsed.year,
            venue: parsed.venue,
            abstract: parsed.abstract || 'No abstract available',
            doi: parsed.doi || null,
            bibtex: fullEntry,
            tags: [],
          },
        });

        publications.push(publication);
      }

      return apiResponse({
        message: `Successfully imported ${publications.length} publication(s)`,
        publications,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return apiError(error.errors[0].message, 400);
      }
      console.error('Import publications error:', error);
      return apiError('Failed to import publications. Please check your BibTeX format.', 500);
    }
  });
}
