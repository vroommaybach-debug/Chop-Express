import { NextRequest } from 'next/server';
import { SITE_CONFIG, formatNaira } from '@/src/config/site';
import { LAGOS_LOCATIONS, LOCATION_CLUSTERS } from '@/src/data/lagosLocations';
import { MENU_CATEGORIES } from '@/src/data/menusAndEvents';
import { readServerStore } from '@/src/lib/serverStore';

export const dynamic = 'force-dynamic';

function resolveRequestOrigin(req: NextRequest): string {
  const rawHost = req.headers.get('x-forwarded-host') || req.headers.get('host') || '';
  const proto = req.headers.get('x-forwarded-proto') === 'http' ? 'http' : 'https';
  if (/^[a-z0-9.-]+(?::\d+)?$/i.test(rawHost) && !rawHost.startsWith('127.0.0.1') && !rawHost.startsWith('localhost')) {
    return `${proto}://${rawHost}`;
  }
  return SITE_CONFIG.siteUrl.replace(/\/+$/, '');
}

export async function GET(req: NextRequest) {
  const origin = resolveRequestOrigin(req);
  const store = readServerStore();
  const s = store.siteSettings;

  const clusterSections = LOCATION_CLUSTERS.map((cluster) => {
    const hubs = LAGOS_LOCATIONS.filter((l) => l.cluster === cluster);
    const lines = hubs.map((loc) => {
      const ov = store.locationOverrides[loc.slug];
      const name = ov?.name || loc.name;
      const tier = ov?.recommendedTier || loc.recommendedPackage.tier;
      return `- [${name} Event Catering](${origin}/catering/${loc.slug}): ${tier} recommended · Venues: ${loc.landmarkVenues.join(', ')}`;
    });
    return `### ${cluster}\n${lines.join('\n')}`;
  }).join('\n\n');

  const menuLines = MENU_CATEGORIES.map(
    (cat) => `- **${cat.title}**: ${cat.subtitle} (${cat.dishes.map((d) => d.name).join(', ')})`
  ).join('\n');

  const markdown = [
    `# ${s.brandName || SITE_CONFIG.brandName} — Lagos Event Catering & Item 7 Mastery`,
    '',
    `> ${s.heroHeadline} ${s.heroSubheadline}`,
    '',
    `- Website: ${origin}/`,
    `- Full AI Context: ${origin}/llms-full.txt`,
    `- XML Sitemap: ${origin}/sitemap.xml`,
    `- Service Territory: Island & Mainland Lagos, Nigeria (26 dedicated neighborhood hubs)`,
    `- Dispatch & Concierge: ${s.dispatchHubs} · ${s.operatingHours}`,
    `- WhatsApp Business & Phone: ${s.phoneDisplay}`,
    `- Email: ${s.bookingsEmail} | Corporate B2B: ${s.corporateEmail}`,
    '',
    '## Leading Curated Landing Pages',
    '',
    `- [Home — Chop Express Lagos Event Catering & 60-Second Quote Estimator](${origin}/): Flagship landing page with live Taste-Bud Alignment methodology, Naira pricing tiers, portfolio proof, and instant Naira estimator.`,
    `- [Lagos 26-Hub Catering Directory](${origin}/catering): Searchable directory linking all 26 Island and Mainland Lagos catering neighborhoods with gate-pass protocols and local package recommendations.`,
    `- [Event Planner B2B Portal & Corporate SLA](${origin}/partners): Priority onboarding, formal VAT/TIN invoicing, and bulk wave dispatch for event planners and enterprise procurement.`,
    '',
    '## Per-Guest Pricing Tiers (Minimum 50 Guests)',
    '',
    `- **Classic Item 7**: ${formatNaira(s.classicMinNgn)} – ${formatNaira(s.classicMaxNgn)} per guest`,
    `- **Premium Owambe & Grills**: ${formatNaira(s.premiumMinNgn)} – ${formatNaira(s.premiumMaxNgn)} per guest`,
    `- **VVIP Sovereign Feast**: ${formatNaira(s.vvipMinNgn)} – ${formatNaira(s.vvipMaxNgn)} per guest`,
    '',
    '## Curated Menu Architecture',
    '',
    menuLines,
    '',
    '## 26 Lagos Neighborhood Catering Hubs',
    '',
    clusterSections,
    '',
  ].join('\n');

  return new Response(markdown, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=600',
    },
  });
}
