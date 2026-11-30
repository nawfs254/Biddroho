import { MetadataRoute } from 'next';
import { getReleases, getEvents, getNews } from '@/lib/dataService';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.biddroho.com';

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/music`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/band`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/events`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/news`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/media`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/book`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
  ];

  try {
    const [releases, events, news] = await Promise.all([
      getReleases(),
      getEvents(),
      getNews(),
    ]);

    const releaseRoutes: MetadataRoute.Sitemap = (releases || [])
      .filter((r) => Boolean(r.slug))
      .map((r) => ({
        url: `${baseUrl}/music/${r.slug}`,
        lastModified: r.releaseDate ? new Date(r.releaseDate) : new Date(),
        changeFrequency: 'monthly',
        priority: 0.8,
      }));

    const eventRoutes: MetadataRoute.Sitemap = (events || [])
      .filter((e) => Boolean(e.slug))
      .map((e) => ({
        url: `${baseUrl}/events/${e.slug}`,
        lastModified: e.date ? new Date(e.date) : new Date(),
        changeFrequency: 'weekly',
        priority: 0.7,
      }));

    const newsRoutes: MetadataRoute.Sitemap = (news || [])
      .filter((n) => Boolean(n.slug))
      .map((n) => ({
        url: `${baseUrl}/news/${n.slug}`,
        lastModified: n.date ? new Date(n.date) : new Date(),
        changeFrequency: 'weekly',
        priority: 0.7,
      }));

    return [...staticRoutes, ...releaseRoutes, ...eventRoutes, ...newsRoutes];
  } catch (err) {
    console.error('Error generating dynamic sitemap routes:', err);
    return staticRoutes;
  }
}
