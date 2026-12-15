import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/site-url';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const base = siteUrl();
  return [
    { url: `${base}/`, lastModified, priority: 1 },
    { url: `${base}/feedback`, lastModified, priority: 0.5 },
    { url: `${base}/uninstall`, lastModified, priority: 0.3 },
    { url: `${base}/privacy`, lastModified, priority: 0.3 },
    { url: `${base}/signin`, lastModified, priority: 0.4 },
  ];
}
