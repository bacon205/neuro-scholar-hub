# Deployment Guide

Deploy your NeuroEngineering Scholar Hub to production using Vercel and Supabase (free tiers available).

## Prerequisites

- GitHub account
- [Vercel](https://vercel.com) account (free tier available)
- [Supabase](https://supabase.com) account (free tier available)

## Step 1: Prepare Your Repository

1. Push your code to GitHub:

\`\`\`bash
git add .
git commit -m "Initial commit"
git push origin master
\`\`\`

## Step 2: Set Up Database (Supabase)

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click "New Project"
3. Fill in project details:
   - Name: neuro-scholar-hub
   - Database Password: (save this securely)
   - Region: Choose closest to your target audience
4. Wait for project to initialize (~2 minutes)
5. Go to Project Settings > Database
6. Copy the "Connection String" (URI mode)
7. Replace `[YOUR-PASSWORD]` with your actual database password

## Step 3: Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "Add New Project"
3. Import your GitHub repository
4. Configure project:
   - Framework Preset: Next.js
   - Root Directory: ./
   - Build Command: `npm run build`
   - Output Directory: .next

5. Add Environment Variables (click "Environment Variables"):

\`\`\`
DATABASE_URL=<your-supabase-connection-string>
NEXTAUTH_SECRET=<generate-with-openssl-rand-base64-32>
NEXTAUTH_URL=https://your-app.vercel.app
APP_URL=https://your-app.vercel.app
ADMIN_EMAIL=your-email@example.com
ADMIN_PASSWORD=<your-secure-password>
\`\`\`

To generate NEXTAUTH_SECRET:
\`\`\`bash
openssl rand -base64 32
\`\`\`

6. Click "Deploy"

## Step 4: Initialize Production Database

After deployment, you need to set up the database schema and seed data.

### Option A: Use Vercel CLI (Recommended)

1. Install Vercel CLI:
\`\`\`bash
npm i -g vercel
\`\`\`

2. Link to your project:
\`\`\`bash
vercel link
\`\`\`

3. Push database schema:
\`\`\`bash
vercel env pull .env.production
npx prisma generate
npx prisma db push
\`\`\`

4. Seed the database:
\`\`\`bash
npx tsx prisma/seed.ts
\`\`\`

### Option B: Manual via Supabase SQL Editor

1. Go to your Supabase project > SQL Editor
2. Run the schema manually (generate SQL from Prisma):
\`\`\`bash
npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script
\`\`\`
3. Copy the output and run in Supabase SQL Editor

## Step 5: Configure Custom Domain (Optional)

1. In Vercel, go to your project > Settings > Domains
2. Add your custom domain
3. Update DNS records as instructed by Vercel
4. Update environment variables:
   - Change NEXTAUTH_URL to your custom domain
   - Change APP_URL to your custom domain
5. Redeploy

## Step 6: Verify Deployment

1. Visit your deployed app: `https://your-app.vercel.app`
2. Go to `/login` and sign in with your admin credentials
3. Test creating content:
   - Add profile information
   - Import publications
   - Create blog posts

## Ongoing Maintenance

### Updating Your App

1. Push changes to GitHub:
\`\`\`bash
git add .
git commit -m "Update: description"
git push
\`\`\`

2. Vercel will automatically deploy the changes

### Database Migrations

When you modify the Prisma schema:

1. Create migration locally:
\`\`\`bash
npx prisma migrate dev --name your_migration_name
\`\`\`

2. Commit the migration files
3. Push to GitHub
4. In Vercel, the migration will run automatically on next build

Alternatively, run manually via Vercel CLI:
\`\`\`bash
vercel env pull .env.production
npx prisma migrate deploy
\`\`\`

### Backups

#### Automated Backups (Supabase)

Supabase Pro plan includes daily automated backups. Free tier does not.

#### Manual Backup (All Plans)

1. Install Supabase CLI:
\`\`\`bash
npm install -g supabase
\`\`\`

2. Login and link project:
\`\`\`bash
supabase login
supabase link --project-ref <your-project-ref>
\`\`\`

3. Create backup:
\`\`\`bash
supabase db dump -f backup-$(date +%Y%m%d).sql
\`\`\`

#### Alternative: Export via API

Create an API route in your app (admin-only) to export data as JSON:

\`\`\`typescript
// Already included at /api/backup/export
\`\`\`

Visit `/api/backup/export` to download a JSON backup.

### Restore from Backup

\`\`\`bash
# From SQL dump
supabase db reset --db-url <your-db-url>
psql <your-db-url> < backup-20240101.sql

# From JSON export
# Use the /api/backup/restore endpoint (to be implemented)
\`\`\`

## Security Considerations

### Environment Variables

Never commit .env files to GitHub. Always use Vercel's environment variables dashboard.

### Database Security

1. Use Supabase's Row Level Security (RLS) for additional protection
2. Rotate database password periodically
3. Use connection pooling for better performance

### Rate Limiting

The app includes basic rate limiting on auth endpoints. For production, consider:
- Cloudflare (free tier includes DDoS protection)
- Vercel Pro (includes DDoS mitigation)

## Monitoring

### Vercel Analytics

Enable Vercel Analytics in your project settings for:
- Page views
- Performance metrics
- Core Web Vitals

### Error Tracking

Consider integrating:
- [Sentry](https://sentry.io) for error tracking
- [LogRocket](https://logrocket.com) for session replay

## Cost Estimates

### Free Tier (Hobby Projects)

- **Vercel**: Free for personal projects
- **Supabase**: 500MB database, 2GB bandwidth
- **Total**: $0/month

### Light Production Use

- **Vercel Pro**: $20/month (includes better performance, analytics)
- **Supabase Pro**: $25/month (includes 8GB database, 100GB bandwidth, daily backups)
- **Total**: ~$45/month

## Troubleshooting

### Build Failures

Check build logs in Vercel dashboard. Common issues:
- Missing environment variables
- TypeScript errors
- Prisma client not generated

Solution:
\`\`\`bash
# Add to package.json scripts if needed
"postinstall": "prisma generate"
\`\`\`

### Database Connection Errors

- Verify DATABASE_URL is correct (use pooled connection string from Supabase)
- Check Supabase project is not paused (free tier pauses after 7 days inactivity)
- Ensure database password is correct

### Authentication Issues

- Verify NEXTAUTH_SECRET is set
- Check NEXTAUTH_URL matches your deployed domain
- Clear cookies and try again

## Support

For issues:
1. Check Vercel deployment logs
2. Check Supabase logs (Logs > Database)
3. Review application logs in Vercel > Deployments > [deployment] > Functions

## Next Steps

After successful deployment:

1. Set up automatic backups (via cron job or Supabase Pro)
2. Configure custom email service for password resets
3. Add analytics and monitoring
4. Implement remaining features (blog, literature mining, notebook)
5. Customize branding and content
