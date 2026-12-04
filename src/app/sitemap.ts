import type { MetadataRoute } from 'next';
import { siteConfig } from '@/lib/config/site';
import { getAllComponents } from '@/lib/registry';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = siteConfig.url;
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/explore`,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/community`,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/docs`,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contribute`,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
  ];

  const componentRoutes: MetadataRoute.Sitemap = getAllComponents().map((item) => ({
    url: `${baseUrl}/components/${item.slug}`,
    lastModified: item.publishedAt ? new Date(item.publishedAt) : undefined,
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  return [...staticRoutes, ...componentRoutes];
}
