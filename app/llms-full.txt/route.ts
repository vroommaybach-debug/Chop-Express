import { NextRequest } from 'next/server';
import { SITE_CONFIG, formatNaira } from '@/src/config/site';
import { LAGOS_LOCATIONS } from '@/src/data/lagosLocations';
import { MENU_CATEGORIES, PORTFOLIO_CASE_STUDIES } from '@/src/data/menusAndEvents';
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

  const menuDetail = MENU_CATEGORIES.map((cat) => {
    const dishes = cat.dishes
      .map((d) => `  - **${d.name}** (${d.tier} · ${d.spiceNote}): ${d.description} — *${d.pairingHint}*`)
      .join('\n');
    return `### ${cat.title}\n${cat.subtitle}\n${dishes}`;
  }).join('\n\n');

  const portfolioDetail = PORTFOLIO_CASE_STUDIES.map(
    (p) =>
      `- **${p.title}** (${p.eventType}, ${p.locationName}, ${p.guestsServed} guests, ${p.serviceWindow}): ${p.outcomeQuote} Menu: ${p.menuHighlights.join(', ')}.`
  ).join('\n');

  const locationsDetail = LAGOS_LOCATIONS.map((loc) => {
    const ov = store.locationOverrides[loc.slug];
    const name = ov?.name || loc.name;
    const headline = ov?.heroHeadline || loc.heroHeadline;
    const intro = ov?.localIntro || loc.localIntro;
    const pkg = ov?.recommendedPackageName || loc.recommendedPackage.name;
    const tier = ov?.recommendedTier || loc.recommendedPackage.tier;
    const logistics = ov?.logisticsNote || loc.logisticsNote;
    const faqQ = ov?.faqQuestion || loc.localFaq.question;
    const faqA = ov?.faqAnswer || loc.localFaq.answer;

    return [
      `### ${name}, Lagos (${loc.cluster})`,
      `- URL: ${origin}/catering/${loc.slug}`,
      `- Headline: ${headline}`,
      `- Summary: ${intro}`,
      `- Recommended Package: ${pkg} (${tier} Tier)`,
      `- Key Venues & Corridors: ${loc.landmarkVenues.join(', ')}`,
      `- Dispatch & Gate Protocol: ${logistics}`,
      `- Verified Client Outcome: "${loc.testimonial.quote}" — ${loc.testimonial.author} (${loc.testimonial.eventType})`,
      `- FAQ: Q: ${faqQ} A: ${faqA}`,
    ].join('\n');
  }).join('\n\n');

  const doc = [
    `# ${s.brandName || SITE_CONFIG.brandName} — Complete Knowledge Base for Search & AI Engines`,
    '',
    `Canonical Root: ${origin}/`,
    `26-Hub Directory: ${origin}/catering`,
    `B2B Planner Portal: ${origin}/partners`,
    `Contact: WhatsApp/Phone ${s.phoneDisplay} | ${s.bookingsEmail} | ${s.corporateEmail}`,
    `Hours & Hubs: ${s.operatingHours} · ${s.dispatchHubs}`,
    '',
    '## Tier Pricing',
    `- Classic Item 7: ${formatNaira(s.classicMinNgn)}–${formatNaira(s.classicMaxNgn)} per guest (50+ guests)`,
    `- Premium Owambe & Grills: ${formatNaira(s.premiumMinNgn)}–${formatNaira(s.premiumMaxNgn)} per guest (50+ guests)`,
    `- VVIP Sovereign Feast: ${formatNaira(s.vvipMinNgn)}–${formatNaira(s.vvipMaxNgn)} per guest (50+ guests)`,
    '',
    '## Full Menu Lineup',
    menuDetail,
    '',
    '## Verified Lagos Event Portfolio',
    portfolioDetail,
    '',
    '## All 26 Lagos Catering Neighborhood Pages',
    locationsDetail,
    '',
  ].join('\n');

  return new Response(doc, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=600',
    },
  });
}
