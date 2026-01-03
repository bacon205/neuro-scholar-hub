import { prisma } from '@/lib/prisma';
import { Github, Linkedin, Twitter, GraduationCap, Globe, Mail } from 'lucide-react';
import Link from 'next/link';

const iconMap: Record<string, any> = {
  Github,
  Linkedin,
  Twitter,
  GraduationCap,
  Globe,
  Mail,
};

export const dynamic = 'force-dynamic';

export default async function PublicProfilePage() {
  // Get admin user profile
  const adminUser = await prisma.user.findFirst({
    where: { role: 'ADMIN' },
    include: { profile: true },
  });

  if (!adminUser || !adminUser.profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Profile Not Found</h1>
          <p className="text-gray-600 mt-2">Please set up your profile in the admin panel</p>
        </div>
      </div>
    );
  }

  const profile = adminUser.profile;
  const bio = profile.bio as { en: string; fr: string };
  const socialLinks = profile.socialLinks as Array<{
    platform: string;
    url: string;
    icon?: string;
  }>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header Navigation */}
      <nav className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <Link href="/" className="text-xl font-bold text-gray-900">
              {adminUser.name}
            </Link>
            <div className="flex gap-6 text-sm">
              <Link href="/profile" className="text-gray-700 hover:text-gray-900">
                About
              </Link>
              <Link href="/publications" className="text-gray-700 hover:text-gray-900">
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

      {/* Hero Section */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          {profile.avatarUrl && (
            <img
              src={profile.avatarUrl}
              alt={adminUser.name}
              className="w-32 h-32 rounded-full mx-auto mb-6 object-cover border-4 border-white shadow-lg"
            />
          )}
          <h1 className="text-5xl font-bold text-gray-900 mb-4">{adminUser.name}</h1>
          <p className="text-xl text-gray-600 mb-6">{profile.occupation}</p>

          {/* Social Links */}
          <div className="flex justify-center gap-4 mb-8">
            {socialLinks.map((link) => {
              const Icon = iconMap[link.icon || 'Globe'] || Globe;
              return (
                <a
                  key={link.platform}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 bg-white rounded-full shadow-md hover:shadow-lg transition-shadow text-gray-700 hover:text-primary"
                >
                  <Icon className="w-5 h-5" />
                </a>
              );
            })}
          </div>
        </div>

        {/* Bio Section */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">About</h2>
          <div className="prose prose-lg max-w-none">
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{bio.en}</p>
          </div>
        </div>

        {/* Skills Section */}
        {profile.skills.length > 0 && (
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Skills & Expertise</h2>
            <div className="flex flex-wrap gap-3">
              {profile.skills.map((skill) => (
                <span
                  key={skill}
                  className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-full text-sm font-medium shadow-md"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Quick Links */}
        <div className="grid md:grid-cols-3 gap-6">
          <Link
            href="/publications"
            className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Publications
            </h3>
            <p className="text-gray-600 text-sm">
              View my research papers and citations
            </p>
          </Link>

          <Link
            href="/blog"
            className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Blog</h3>
            <p className="text-gray-600 text-sm">
              Read my latest insights and tutorials
            </p>
          </Link>

          <Link
            href="/highlights"
            className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Research Highlights
            </h3>
            <p className="text-gray-600 text-sm">
              Selected notes from my research notebook
            </p>
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center text-gray-600 text-sm">
          <p>&copy; {new Date().getFullYear()} {adminUser.name}. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
