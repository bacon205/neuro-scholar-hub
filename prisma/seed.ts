import { PrismaClient } from '@prisma/client';
import { hash } from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user (Frank)
  const adminPassword = await hash(process.env.ADMIN_PASSWORD || 'Admin123!', 12);

  const admin = await prisma.user.upsert({
    where: { email: process.env.ADMIN_EMAIL || 'frank@example.com' },
    update: {},
    create: {
      email: process.env.ADMIN_EMAIL || 'frank@example.com',
      password: adminPassword,
      name: 'Frank',
      role: 'ADMIN',
      emailVerified: new Date(),
    },
  });

  console.log('✅ Created admin user:', admin.email);

  // Create admin profile
  const profile = await prisma.profile.upsert({
    where: { userId: admin.id },
    update: {},
    create: {
      userId: admin.id,
      occupation: 'NeuroEngineering Researcher & Pattern Recognition Specialist',
      bio: {
        en: 'Researcher specializing in neural signal processing, machine learning, and brain-computer interfaces. Passionate about advancing our understanding of neural systems through computational methods.',
        fr: 'Chercheur spécialisé en traitement du signal neural, apprentissage automatique et interfaces cerveau-ordinateur. Passionné par l\'avancement de notre compréhension des systèmes neuronaux grâce aux méthodes computationnelles.',
      },
      skills: [
        'Pattern Recognition',
        'Signal Processing',
        'Machine Learning',
        'Brain-Computer Interfaces',
        'Neural Data Analysis',
        'Python/MATLAB Programming',
        'Deep Learning',
      ],
      socialLinks: [
        {
          platform: 'github',
          url: 'https://github.com/bacon205',
          icon: 'Github',
        },
        {
          platform: 'scholar',
          url: 'https://scholar.google.com/citations?user=EXAMPLE',
          icon: 'GraduationCap',
        },
        {
          platform: 'linkedin',
          url: 'linkedin.com/in/eric-jacob-bacon-phd-792719170',
          icon: 'Linkedin',
        },
      ],
    },
  });

  console.log('✅ Created profile for admin');

  // Create sample publication
  const publication = await prisma.publication.create({
    data: {
      title: 'Deep Learning Approaches for Neural Signal Decoding',
      authors: ['Frank Researcher', 'Jane Collaborator'],
      year: 2024,
      venue: 'Journal of Neural Engineering',
      abstract: 'This paper presents novel deep learning architectures for decoding neural signals in real-time brain-computer interface applications. We demonstrate improved accuracy and reduced latency compared to traditional methods.',
      doi: '10.1088/example-doi',
      citationCount: 15,
      tags: ['deep-learning', 'neural-decoding', 'BCI'],
    },
  });

  console.log('✅ Created sample publication');

  // Create sample blog post
  const post = await prisma.post.create({
    data: {
      slug: 'welcome-to-my-research-hub',
      titleEn: 'Welcome to My Research Hub',
      titleFr: 'Bienvenue sur mon Hub de Recherche',
      contentEn: `# Welcome!

This is my personal research hub where I share my work in neuroengineering, publications, and thoughts on the latest developments in neural signal processing.

## What You'll Find Here

- **Publications**: My latest research papers and citations
- **Blog**: Insights, tutorials, and commentary on neuroengineering
- **Literature Mining**: Structured summaries of important papers in the field
- **Signal Notebook**: My research notes and experiments (selected highlights)

Stay tuned for more content!`,
      contentFr: `# Bienvenue !

Ceci est mon hub de recherche personnel où je partage mes travaux en neuroingénierie, publications et réflexions sur les derniers développements en traitement du signal neural.

## Ce que vous trouverez ici

- **Publications** : Mes derniers articles de recherche et citations
- **Blog** : Aperçus, tutoriels et commentaires sur la neuroingénierie
- **Exploration littéraire** : Résumés structurés d'articles importants dans le domaine
- **Carnet de signaux** : Mes notes et expériences de recherche (extraits sélectionnés)

Restez à l'écoute pour plus de contenu !`,
      language: 'EN',
      status: 'PUBLISHED',
      authorId: admin.id,
      publishedAt: new Date(),
      tags: ['announcement', 'welcome'],
    },
  });

  console.log('✅ Created sample blog post');

  // Create sample literature summary
  const summary = await prisma.literatureSummary.create({
    data: {
      publicationId: publication.id,
      doi: publication.doi!,
      title: publication.title,
      abstract: publication.abstract,
      summary: 'This work introduces a novel CNN-LSTM architecture for real-time neural signal decoding, achieving 95% accuracy with 50ms latency.',
      keyPoints: [
        'Novel hybrid CNN-LSTM architecture',
        '95% decoding accuracy achieved',
        '50ms latency for real-time BCI',
        'Outperforms traditional Kalman filter methods',
      ],
      methods: ['Convolutional Neural Networks', 'LSTM', 'Cross-validation'],
      datasets: ['Motor Cortex Recording Dataset', 'BCI Competition IV'],
      metrics: ['Accuracy: 95%', 'Latency: 50ms', 'F1-Score: 0.93'],
      limitations: [
        'Limited to motor cortex signals',
        'Requires substantial training data',
        'Not yet tested in online BCI scenarios',
      ],
      relatedLinks: [],
      tags: ['neural-decoding', 'deep-learning', 'BCI'],
    },
  });

  console.log('✅ Created sample literature summary');

  // Create sample note (public highlight)
  const note = await prisma.note.create({
    data: {
      title: 'Initial Thoughts on Multi-Channel Signal Processing',
      content: `## Observation

When processing multi-channel neural recordings, dimensionality reduction before classification significantly improves real-time performance.

\`\`\`python
# Quick experiment
from sklearn.decomposition import PCA
pca = PCA(n_components=20)
reduced_signals = pca.fit_transform(raw_signals)
\`\`\`

**Next steps**: Test with different numbers of principal components.`,
      tags: ['signal-processing', 'dimensionality-reduction', 'experiment'],
      visibility: 'PUBLIC_HIGHLIGHT',
      userId: admin.id,
      attachments: [],
      linkedPublications: {
        connect: [{ id: publication.id }],
      },
    },
  });

  console.log('✅ Created sample note');

  // Initialize stats
  const stats = await prisma.siteStats.create({
    data: {
      date: new Date(),
      totalViews: 0,
      uniqueVisitors: 0,
      postViews: {},
    },
  });

  console.log('✅ Initialized site stats');

  console.log('\n🎉 Seeding completed successfully!');
  console.log('\n📧 Admin credentials:');
  console.log(`   Email: ${admin.email}`);
  console.log(`   Password: ${process.env.ADMIN_PASSWORD || 'Admin123!'}`);
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
