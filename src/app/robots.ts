import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

/**
 * robots.txt — open to Google, Bing and the AI assistants (ChatGPT, Claude, Perplexity, Gemini,
 * Copilot, Meta AI …) so the shop can show up in search results and AI answers.
 * The dashboard, sign-in, API, cart, checkout and personal pages are closed to every crawler.
 * No secrets live in the site's pages: keys stay in server environment variables.
 */

const PRIVATE = ['/admin', '/admin/', '/api/', '/auth/', '/cart', '/checkout', '/order-success', '/wishlist'];

// Named so the rules stay clear even if a crawler ignores the '*' group.
const SEARCH_AND_AI_CRAWLERS = [
  'Googlebot',
  'Googlebot-Image',
  'Google-Extended', // Gemini and Google AI answers
  'Bingbot', // Bing and Microsoft Copilot
  'DuckDuckBot',
  'YandexBot',
  'Applebot',
  'Applebot-Extended', // Apple Intelligence
  'GPTBot', // OpenAI
  'OAI-SearchBot', // ChatGPT search
  'ChatGPT-User',
  'ClaudeBot', // Anthropic Claude
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Meta-ExternalAgent', // Meta AI
  'Amazonbot', // Alexa
  'DuckAssistBot',
  'MistralAI-User',
  'CCBot', // Common Crawl, used by many AI tools
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: SEARCH_AND_AI_CRAWLERS, allow: ['/', '/llms.txt'], disallow: PRIVATE },
      { userAgent: '*', allow: '/', disallow: PRIVATE },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
