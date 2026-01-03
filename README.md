# NeuroEngineering Scholar Hub

A comprehensive full-stack web application for managing your personal academic profile, publications, blog, literature mining, and research notes.

## Features

- **Personal Profile**: Scholar bio, skills, occupation, social links
- **Publications Management**: Import from Google Scholar/BibTeX, manual editing, citation metrics
- **Bilingual Blog**: Rich text editor with code blocks, math support (EN/FR)
- **Literature Mining**: Structured summaries of research papers
- **Signal Notebook**: Private research notes with optional public highlights
- **Role-Based Access**: Admin, Editor, Contributor, Viewer roles
- **Public Stats Dashboard**: View counts, site statistics

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: Custom session-based auth with bcrypt
- **Rich Text**: Tiptap editor with KaTeX math support
- **Internationalization**: EN/FR (extensible)

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- PostgreSQL database (local or cloud like Supabase/Neon)

### Installation

1. Clone the repository:
\`\`\`bash
git clone <repository-url>
cd neuro-scholar-hub
\`\`\`

2. Install dependencies:
\`\`\`bash
npm install
\`\`\`

3. Set up environment variables:
\`\`\`bash
cp .env.example .env
\`\`\`

Edit `.env` and configure your database URL and admin credentials:
\`\`\`
DATABASE_URL="postgresql://user:password@localhost:5432/neuro_scholar_hub"
NEXTAUTH_SECRET="your-secret-key-here"
ADMIN_EMAIL="frank@example.com"
ADMIN_PASSWORD="Admin123!"
\`\`\`

4. Generate Prisma client and run migrations:
\`\`\`bash
npx prisma generate
npx prisma db push
\`\`\`

5. Seed the database with initial data:
\`\`\`bash
npm run db:seed
\`\`\`

6. Start the development server:
\`\`\`bash
npm run dev
\`\`\`

7. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Default Admin Credentials

- **Email**: frank@example.com (or value from .env)
- **Password**: Admin123! (or value from .env)

## Project Structure

\`\`\`
neuro-scholar-hub/
├── app/                    # Next.js App Router
│   ├── api/               # API routes (auth, publications, posts, etc.)
│   ├── admin/             # Admin panel pages
│   └── [public pages]     # Public-facing pages
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── admin/            # Admin-specific components
│   └── public/           # Public-facing components
├── lib/                   # Utilities and helpers
│   ├── prisma.ts         # Prisma client
│   ├── auth.ts           # Authentication helpers
│   └── utils.ts          # Utility functions
├── prisma/
│   ├── schema.prisma     # Database schema
│   └── seed.ts           # Seed data
├── shared/               # Shared TypeScript types
└── public/               # Static assets
\`\`\`

## Database Schema

Key models:
- **User**: Authentication and role management
- **Profile**: Scholar profile information
- **Publication**: Research publications with metadata
- **Post**: Bilingual blog posts (EN/FR)
- **LiteratureSummary**: Structured paper summaries
- **Note**: Signal notebook entries
- **SiteStats**: Public statistics

## API Routes

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/session` - Get session
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password

### Users (Admin only)
- `GET /api/users` - List users
- `POST /api/users` - Create user
- `PUT /api/users/[id]` - Update user role
- `DELETE /api/users/[id]` - Delete user

### Publications
- `GET /api/publications` - List publications
- `POST /api/publications` - Create publication
- `POST /api/publications/import` - Import from BibTeX

### Blog Posts
- `GET /api/posts` - List posts
- `POST /api/posts` - Create post
- `PUT /api/posts/[id]` - Update post
- `PATCH /api/posts/[id]/publish` - Publish draft

### Literature & Notes
- `GET /api/literature` - List summaries
- `POST /api/literature` - Create summary
- `GET /api/notes` - List notes
- `POST /api/notes` - Create note

## Development Commands

\`\`\`bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint

npm run db:push      # Push schema changes to database
npm run db:migrate   # Create and apply migration
npm run db:studio    # Open Prisma Studio
npm run db:seed      # Seed database with sample data
\`\`\`

## Deployment

### Vercel + Supabase/Neon (Free Tier)

1. Push your code to GitHub
2. Create a PostgreSQL database on [Supabase](https://supabase.com) or [Neon](https://neon.tech)
3. Deploy to [Vercel](https://vercel.com):
   - Connect your GitHub repository
   - Add environment variables (DATABASE_URL, NEXTAUTH_SECRET, etc.)
   - Deploy

### Environment Variables for Production

\`\`\`
DATABASE_URL=<your-postgres-connection-string>
NEXTAUTH_URL=https://your-domain.com
NEXTAUTH_SECRET=<generate-with-openssl-rand-base64-32>
ADMIN_EMAIL=your-email@example.com
ADMIN_PASSWORD=<secure-password>
\`\`\`

## Backup & Export

- **Export**: Use `/api/backup/export` (Admin only) to download database as JSON
- **Restore**: Document restore procedure in deployment guide
- **Pro DB**: Configure separate backup DB connection string in environment

## Roadmap

- [x] Milestone 1: Project setup + DB + Auth + Roles
- [ ] Milestone 2: Public profile page + social links
- [ ] Milestone 3: Google Scholar import + publications UI
- [ ] Milestone 4: Blog editor + bilingual content
- [ ] Milestone 5: Public stats dashboard
- [ ] Milestone 6: Literature mining module
- [ ] Milestone 7: Signal notebook + public highlights
- [ ] Milestone 8: Deployment + backup tooling

## License

MIT

## Support

For issues and questions, please open an issue on GitHub.
