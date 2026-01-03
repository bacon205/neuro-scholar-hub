'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Publication {
  id: string;
  title: string;
  authors: string[];
  year: number;
  venue: string;
  abstract: string;
  doi?: string;
  citationCount?: number;
  tags: string[];
}

export default function AdminPublicationsPage() {
  const [publications, setPublications] = useState<Publication[]>([]);
  const [loading, setLoading] = useState(true);
  const [showImportForm, setShowImportForm] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [bibtex, setBibtex] = useState('');
  const [message, setMessage] = useState('');

  // Form fields for manual creation
  const [title, setTitle] = useState('');
  const [authors, setAuthors] = useState('');
  const [year, setYear] = useState(new Date().getFullYear());
  const [venue, setVenue] = useState('');
  const [abstract, setAbstract] = useState('');
  const [doi, setDoi] = useState('');
  const [tags, setTags] = useState('');

  useEffect(() => {
    fetchPublications();
  }, []);

  const fetchPublications = async () => {
    try {
      const response = await fetch('/api/publications');
      if (response.ok) {
        const { data } = await response.json();
        setPublications(data.publications);
      }
    } catch (error) {
      console.error('Failed to fetch publications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async () => {
    setMessage('');

    try {
      const response = await fetch('/api/publications/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bibtex }),
      });

      const result = await response.json();

      if (response.ok) {
        setMessage(result.data.message);
        setBibtex('');
        setShowImportForm(false);
        fetchPublications();
      } else {
        setMessage(result.error || 'Failed to import publications');
      }
    } catch (error) {
      setMessage('An error occurred during import');
    }
  };

  const handleCreate = async () => {
    setMessage('');

    try {
      const response = await fetch('/api/publications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          authors: authors.split(',').map((a) => a.trim()),
          year,
          venue,
          abstract,
          doi: doi || undefined,
          tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
        }),
      });

      const result = await response.json();

      if (response.ok) {
        setMessage('Publication created successfully!');
        setShowCreateForm(false);
        resetCreateForm();
        fetchPublications();
      } else {
        setMessage(result.error || 'Failed to create publication');
      }
    } catch (error) {
      setMessage('An error occurred while creating publication');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this publication?')) return;

    try {
      const response = await fetch(`/api/publications/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setMessage('Publication deleted successfully');
        fetchPublications();
      } else {
        setMessage('Failed to delete publication');
      }
    } catch (error) {
      setMessage('An error occurred');
    }
  };

  const resetCreateForm = () => {
    setTitle('');
    setAuthors('');
    setYear(new Date().getFullYear());
    setVenue('');
    setAbstract('');
    setDoi('');
    setTags('');
  };

  if (loading) {
    return <div className="text-center py-12">Loading publications...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Publications</h1>
          <p className="text-gray-600 mt-2">Manage your research publications</p>
        </div>
        <div className="space-x-2">
          <Button onClick={() => setShowImportForm(!showImportForm)}>
            Import BibTeX
          </Button>
          <Button onClick={() => setShowCreateForm(!showCreateForm)}>
            Add Manually
          </Button>
        </div>
      </div>

      {message && (
        <div
          className={`p-4 rounded-md ${
            message.includes('success') || message.includes('Successfully')
              ? 'bg-green-50 text-green-800'
              : 'bg-red-50 text-red-800'
          }`}
        >
          {message}
        </div>
      )}

      {/* Import Form */}
      {showImportForm && (
        <Card>
          <CardHeader>
            <CardTitle>Import from BibTeX</CardTitle>
            <CardDescription>
              Paste your BibTeX entries below (supports multiple entries)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="bibtex">BibTeX</Label>
              <textarea
                id="bibtex"
                value={bibtex}
                onChange={(e) => setBibtex(e.target.value)}
                className="w-full min-h-[200px] font-mono text-sm rounded-md border border-input bg-background px-3 py-2"
                placeholder="@article{...}"
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleImport}>Import</Button>
              <Button variant="outline" onClick={() => setShowImportForm(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Create Form */}
      {showCreateForm && (
        <Card>
          <CardHeader>
            <CardTitle>Add Publication Manually</CardTitle>
            <CardDescription>Fill in the publication details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="authors">Authors * (comma-separated)</Label>
              <Input
                id="authors"
                value={authors}
                onChange={(e) => setAuthors(e.target.value)}
                placeholder="John Doe, Jane Smith"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="year">Year *</Label>
                <Input
                  id="year"
                  type="number"
                  value={year}
                  onChange={(e) => setYear(parseInt(e.target.value))}
                />
              </div>
              <div>
                <Label htmlFor="doi">DOI</Label>
                <Input
                  id="doi"
                  value={doi}
                  onChange={(e) => setDoi(e.target.value)}
                  placeholder="10.1088/example"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="venue">Venue *</Label>
              <Input
                id="venue"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder="Journal or Conference Name"
              />
            </div>
            <div>
              <Label htmlFor="abstract">Abstract *</Label>
              <textarea
                id="abstract"
                value={abstract}
                onChange={(e) => setAbstract(e.target.value)}
                className="w-full min-h-[120px] rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
            </div>
            <div>
              <Label htmlFor="tags">Tags (comma-separated)</Label>
              <Input
                id="tags"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="machine-learning, neuroscience"
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleCreate}>Create</Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowCreateForm(false);
                  resetCreateForm();
                }}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Publications List */}
      <div className="space-y-4">
        {publications.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-gray-500">
              No publications yet. Import from BibTeX or add manually to get started.
            </CardContent>
          </Card>
        ) : (
          publications.map((pub) => (
            <Card key={pub.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <CardTitle className="text-xl">{pub.title}</CardTitle>
                    <CardDescription className="mt-2">
                      {pub.authors.join(', ')} • {pub.venue} • {pub.year}
                      {pub.citationCount && ` • ${pub.citationCount} citations`}
                    </CardDescription>
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(pub.id)}
                  >
                    Delete
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-700 mb-3">{pub.abstract}</p>
                {pub.doi && (
                  <p className="text-sm text-gray-600">
                    DOI:{' '}
                    <a
                      href={`https://doi.org/${pub.doi}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      {pub.doi}
                    </a>
                  </p>
                )}
                {pub.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {pub.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
