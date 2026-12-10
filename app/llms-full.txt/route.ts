import { NextRequest } from 'next/server';
import { SITE_CONFIG, formatNaira } from '@/src/config/site';
import { resolveHubDesignSystem } from '@/src/data/lagosLocations';
import { MENU_CATEGORIES } from '@/src/data/menusAndEvents';
import { getHubDesignSystemConfig } from '@/src/lib/hubDesignSystems';
import { buildLiveLocations, buildLivePortfolio } from '@/src/lib/liveCatalog';
import { readServerStore } from '@/src/lib/serverStore';

export const dynamic = 'force-dynamic';

function resolveRequestOrigin(req: NextRequest): string {
  const rawHost = req.headers.get('x-forwarded-host') || req.headers.get('host') || '';
  const proto = req.headers.get('x-forwarded-proto') === 'http' ? 'http' : 'https';
  if (
    /^[a-z0-9.-]+(?::\d+)?$/i.test(rawHost) &&
    !rawHost.startsWith('127.0.0.1') &&
    !rawHost.startsWith('localhost')
  ) {
    return `${proto}://${rawHost}`;
  }
  return SITE_CONFIG.siteUrl.replace(/\/+$/, '');
}

export async function GET(req: NextRequest) {
  const origin = resolveRequestOrigin(req);
  const store = readServerStore();
  const s = store.siteSettings;
  const liveLocations = buildLiveLocations({
    locationOverrides: store.locationOverrides,
    customLocations: store.customLocations,
    deletedLocationSlugs: store.deletedLocationSlugs,
  });
  const livePortfolio = buildLivePortfolio({
    cmsPortfolio: store.portfolio,
    deletedPortfolioIds: store.deletedPortfolioIds,
  });

  const menuDetail = MENU_CATEGORIES.map((cat) => {
    const dishes = cat.dishes
      .map((d) => `  - **${d.name}** (${d.tier} · ${d.spiceNote}): ${d.description} — *${d.pairingHint}*`)
      .join('\n');
    return `### ${cat.title}\n${cat.subtitle}\n${dishes}`;
  }).join('\n\n');

  const portfolioDetail = livePortfolio
    .map(
      (p) =>
        `- **${p.title}** (${p.eventType}, ${p.locationName}, ${p.guestsServed} guests, ${p.serviceWindow}): ${p.outcomeQuote} Menu: ${p.menuHighlights.join(', ')}.`
    )
    .join('\n');

  const locationsDetail = liveLocations
    .map((loc) => {
      const styleCfg = getHubDesignSystemConfig(resolveHubDesignSystem(loc), loc.cluster);
      return [
        `### ${loc.name}, Lagos (${loc.cluster})`,
        `- URL: ${origin}/catering/${loc.slug}`,
        `- Design Classification System: ${styleCfg.name} (${styleCfg.classificationBasis})`,
        `- Headline: ${loc.heroHeadline}`,
        `- Summary: ${loc.localIntro}`,
        `- Recommended Package: ${loc.recommendedPackage.name} (${loc.recommendedPackage.tier} Tier)`,
        `- Key Venues & Corridors: ${loc.landmarkVenues.join(', ')}`,
        `- Dispatch & Gate Protocol: ${loc.logisticsNote}`,
        `- Verified Client Outcome: "${loc.testimonial.quote}" — ${loc.testimonial.author} (${loc.testimonial.eventType})`,
        `- FAQ: Q: ${loc.localFaq.question} A: ${loc.localFaq.answer}`,
      ].join('\n');
    })
    .join('\n\n');

  const doc = [
    `# ${s.brandName || SITE_CONFIG.brandName} — Complete Knowledge Base for Search & AI Engines`,
    '',
    `Canonical Root: ${origin}/`,
    `Lagos Hub Directory (${liveLocations.length} Hubs): ${origin}/catering`,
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
    `## All ${liveLocations.length} Lagos Catering Neighborhood Pages`,
    locationsDetail,
    '',
  ].join('\n');

  return new Response(doc, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=60, s-maxage=120',
    },
  });
}
