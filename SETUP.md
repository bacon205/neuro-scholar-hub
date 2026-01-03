# Setup Guide

This guide will help you get the NeuroEngineering Scholar Hub up and running on your local machine.

## Quick Start

### 1. Install Dependencies

\`\`\`bash
npm install
\`\`\`

### 2. Set Up Database

You have two options:

#### Option A: Use Supabase (Free Tier, Recommended for Development)

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Create a new project
3. Go to Settings > Database and copy the connection string
4. Update your `.env` file with the connection string

#### Option B: Use Local PostgreSQL

1. Install PostgreSQL locally
2. Create a database: `createdb neuro_scholar_hub`
3. Update `.env` with your local connection string

### 3. Configure Environment Variables

Copy the example environment file:

\`\`\`bash
cp .env.example .env
\`\`\`

Edit `.env` and configure:

\`\`\`
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/neuro_scholar_hub"

# Auth - Generate a secure secret:
# Run: node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
NEXTAUTH_SECRET="your-generated-secret-here"

# App
NEXTAUTH_URL="http://localhost:3000"
APP_URL="http://localhost:3000"

# Admin account (used for seeding)
ADMIN_EMAIL="frank@example.com"
ADMIN_PASSWORD="YourSecurePassword123!"
\`\`\`

### 4. Initialize Database

Generate Prisma client and push schema to database:

\`\`\`bash
npx prisma generate
npx prisma db push
\`\`\`

### 5. Seed Initial Data

Create the admin user and sample data:

\`\`\`bash
npm run db:seed
\`\`\`

This will create:
- Admin user (with email/password from .env)
- Sample profile
- Sample publication
- Sample blog post
- Sample literature summary
- Sample notebook entry

### 6. Start Development Server

\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Default Credentials

After seeding, you can log in at `/login` with:

- **Email**: Value from `ADMIN_EMAIL` in .env (default: frank@example.com)
- **Password**: Value from `ADMIN_PASSWORD` in .env (default: Admin123!)

## Available Pages

### Public Pages
- `/` - Home page
- `/profile` - Public scholar profile
- `/publications` - List of publications
- `/blog` - Blog posts (coming soon)
- `/highlights` - Public notebook highlights (coming soon)

### Admin Pages (requires authentication)
- `/admin` - Admin dashboard
- `/admin/profile` - Edit profile
- `/admin/publications` - Manage publications
- `/admin/posts` - Manage blog posts (coming soon)
- `/admin/literature` - Literature summaries (coming soon)
- `/admin/notes` - Signal notebook (coming soon)
- `/admin/users` - User management

## Development Commands

\`\`\`bash
# Development
npm run dev              # Start dev server
npm run build            # Build for production
npm run start            # Start production server
npm run lint             # Run linter

# Database
npm run db:push          # Push schema changes (development)
npm run db:migrate       # Create migration (production)
npm run db:studio        # Open Prisma Studio (database GUI)
npm run db:seed          # Seed database with initial data
\`\`\`

## Database Management

### View Database

Open Prisma Studio to view and edit your database:

\`\`\`bash
npm run db:studio
\`\`\`

### Reset Database

To completely reset your database:

\`\`\`bash
npx prisma db push --force-reset
npm run db:seed
\`\`\`

### Migrations (Production)

When ready to deploy, create proper migrations:

\`\`\`bash
npx prisma migrate dev --name init
\`\`\`

## Troubleshooting

### "Cannot connect to database"

- Check that PostgreSQL is running
- Verify DATABASE_URL in .env is correct
- For Supabase, ensure you're using the pooled connection string

### "Module not found" errors

\`\`\`bash
rm -rf node_modules package-lock.json
npm install
\`\`\`

### Prisma client errors

\`\`\`bash
npx prisma generate
\`\`\`

### Port 3000 already in use

\`\`\`bash
# Use a different port
PORT=3001 npm run dev
\`\`\`

## Next Steps

1. **Set up your profile**: Go to `/admin/profile` and add your bio, skills, and social links
2. **Import publications**: Use `/admin/publications` to import your BibTeX or add publications manually
3. **Create blog posts**: Visit `/admin/posts` to start writing (coming in next milestone)
4. **Customize**: Edit the colors, fonts, and content to match your personal brand

## Production Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for instructions on deploying to Vercel + Supabase.
