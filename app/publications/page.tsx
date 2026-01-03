import { prisma } from '@/lib/prisma';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function PublicPublicationsPage() {
  const publications = await prisma.publication.findMany({
    orderBy: [{ year: 'desc' }, { importedAt: 'desc' }],
  });

  // Group by year
  const publicationsByYear: Record<number, typeof publications> = {};
  publications.forEach((pub) => {
    if (!publicationsByYear[pub.year]) {
      publicationsByYear[pub.year] = [];
    }
    publicationsByYear[pub.year].push(pub);
  });

  const years = Object.keys(publicationsByYear)
    .map(Number)
    .sort((a, b) => b - a);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header Navigation */}
      <nav className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <Link href="/profile" className="text-xl font-bold text-gray-900">
              Scholar Hub
            </Link>
            <div className="flex gap-6 text-sm">
              <Link href="/profile" className="text-gray-700 hover:text-gray-900">
                About
              </Link>
              <Link href="/publications" className="text-gray-900 font-semibold">
                Publications
              </Link>
              <Link href="/blog" className="text-gray-700 hover:text-gray-900">
                Blog
              </Link>
              <Link href="/highlights" className="text-gray-700 hover:text-gray-900">
                Highlights
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Publications</h1>
          <p className="text-lg text-gray-600">
            Research papers and contributions ({publications.length} total)
          </p>
        </div>

        {publications.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center text-gray-500">
            No publications available yet.
          </div>
        ) : (
          <div className="space-y-12">
            {years.map((year) => (
              <div key={year}>
                <h2 className="text-2xl font-bold text-gray-900 mb-6 border-b pb-2">
                  {year}
                </h2>
                <div className="space-y-6">
                  {publicationsByYear[year].map((pub) => (
                    <div
                      key={pub.id}
                      className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-6"
                    >
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">
                        {pub.title}
                      </h3>
                      <p className="text-gray-600 text-sm mb-3">
                        {pub.authors.join(', ')}
                      </p>
                      <p className="text-gray-700 mb-2">
                        <span className="font-medium text-gray-900">{pub.venue}</span>
                        {pub.citationCount && (
                          <span className="ml-2 text-sm text-gray-600">
                            • {pub.citationCount} citations
                          </span>
                        )}
                      </p>
                      <p className="text-gray-700 text-sm mb-4">{pub.abstract}</p>
                      <div className="flex items-center gap-4">
                        {pub.doi && (
                          <a
                            href={`https://doi.org/${pub.doi}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline text-sm font-medium"
                          >
                            DOI: {pub.doi}
                          </a>
                        )}
                        {pub.pdfUrl && (
                          <a
                            href={pub.pdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline text-sm font-medium"
                          >
                            PDF
                          </a>
                        )}
                      </div>
                      {pub.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-4">
                          {pub.tags.map((tag) => (
                            <span
                              key={tag}
                              className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center text-gray-600 text-sm">
          <p>&copy; {new Date().getFullYear()} NeuroEngineering Scholar Hub</p>
        </div>
      </footer>
    </div>
  );
}
