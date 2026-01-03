import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-2">Welcome to the NeuroEngineering Scholar Hub administration panel</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Publications</CardTitle>
            <CardDescription>Manage your research publications</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">0</div>
            <p className="text-sm text-muted-foreground">Total publications</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Blog Posts</CardTitle>
            <CardDescription>Create and manage blog content</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">0</div>
            <p className="text-sm text-muted-foreground">Published posts</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Literature Summaries</CardTitle>
            <CardDescription>Research paper summaries</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">0</div>
            <p className="text-sm text-muted-foreground">Total summaries</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Notebook Entries</CardTitle>
            <CardDescription>Signal notebook items</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">0</div>
            <p className="text-sm text-muted-foreground">Total notes</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common tasks to get started</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <a href="/admin/profile" className="block p-3 rounded-lg border hover:bg-accent transition">
            <h3 className="font-semibold">Set up your profile</h3>
            <p className="text-sm text-muted-foreground">Add your bio, occupation, and social links</p>
          </a>
          <a href="/admin/publications" className="block p-3 rounded-lg border hover:bg-accent transition">
            <h3 className="font-semibold">Import publications</h3>
            <p className="text-sm text-muted-foreground">Upload BibTeX or import from Google Scholar</p>
          </a>
          <a href="/admin/posts" className="block p-3 rounded-lg border hover:bg-accent transition">
            <h3 className="font-semibold">Write your first blog post</h3>
            <p className="text-sm text-muted-foreground">Share insights and research updates</p>
          </a>
        </CardContent>
      </Card>
    </div>
  );
}
