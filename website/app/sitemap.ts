import type { MetadataRoute } from 'next';

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://formfit-coral.vercel.app';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: `${siteUrl}/`, lastModified, priority: 1 },
    { url: `${siteUrl}/feedback`, lastModified, priority: 0.5 },
    { url: `${siteUrl}/uninstall`, lastModified, priority: 0.3 },
    { url: `${siteUrl}/privacy`, lastModified, priority: 0.3 },
    { url: `${siteUrl}/signin`, lastModified, priority: 0.4 },
  ];
}
