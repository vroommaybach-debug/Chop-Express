import type { MetadataRoute } from 'next';
import { SITE_CONFIG } from '@/src/config/site';

export const dynamic = 'force-dynamic';

const SEARCH_AND_AI_BOTS = [
  'Googlebot',
  'Google-Extended',
  'Bingbot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'PerplexityBot',
  'ClaudeBot',
  'Claude-Web',
  'Anthropic-ai',
  'Applebot',
  'Applebot-Extended',
  'DuckDuckBot',
  'Meta-ExternalAgent',
  '*',
];

export default function robots(): MetadataRoute.Robots {
  const baseUrl = SITE_CONFIG.siteUrl.replace(/\/+$/, '');
  return {
    rules: SEARCH_AND_AI_BOTS.map((userAgent) => ({
      userAgent,
      allow: [
        '/',
        '/catering',
        '/catering/',
        '/partners',
        '/llms.txt',
        '/llms-full.txt',
        '/sitemap.xml',
        '/opensearch.xml',
      ],
      disallow: ['/api/', '/admin', '/admin/', '/.admin', '/.admin/'],
    })),
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
