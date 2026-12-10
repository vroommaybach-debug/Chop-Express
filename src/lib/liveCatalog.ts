import {
  LAGOS_LOCATIONS,
  resolveHubDesignSystem,
  type LagosLocation,
} from '@/src/data/lagosLocations';
import {
  PORTFOLIO_CASE_STUDIES,
  type PortfolioCaseStudy,
} from '@/src/data/menusAndEvents';
import type {
  StoredCustomLocation,
  StoredLocationOverride,
  StoredPortfolioStudy,
} from '@/src/lib/serverStore';

export interface LivePortfolioItem extends PortfolioCaseStudy {
  imageUrl?: string;
  active: boolean;
  isCustomOverride?: boolean;
}

export function customStoredLocationToLagosLocation(
  c: StoredCustomLocation
): LagosLocation {
  return {
    slug: c.slug,
    name: c.name,
    cluster: c.cluster,
    designSystem: c.designSystem,
    heroImageUrl: c.heroImageUrl || '',
    heroHeadline: c.heroHeadline,
    seoTitle: c.seoTitle || `Event Catering in ${c.name} | Chop Express`,
    seoDescription:
      c.seoDescription ||
      `Full-service Item 7 party catering, live small chops bars, and hot thermal dispatch in ${c.name}, Lagos.`,
    localIntro: c.localIntro,
    landmarkVenues: c.landmarkVenues.length > 0 ? c.landmarkVenues : [`${c.name} Central Axis`],
    recommendedPackage: {
      name: c.recommendedPackageName,
      tier: c.recommendedTier,
      highlight:
        c.recommendedHighlight ||
        'Smoky Party Jollof, live small chops station, and uniformed floor stewards.',
    },
    logisticsNote: c.logisticsNote,
    localFaq: {
      question: c.faqQuestion || `Do you deliver and set up live food stations in ${c.name}?`,
      answer:
        c.faqAnswer ||
        `Yes. Our dedicated thermal dispatch vans serve indoor halls, estates, and residences across ${c.name}.`,
    },
    testimonial: {
      quote:
        c.testimonialQuote ||
        `Our guests in ${c.name} raved about the Smoky Jollof and fast uniformed table service.`,
      author: c.testimonialAuthor || 'Lagos Event Host',
      eventType: c.testimonialEventType || `Event Reception, ${c.name}`,
    },
    coordinates: {
      lat: Number.isFinite(c.lat) ? c.lat : 6.5244,
      lng: Number.isFinite(c.lng) ? c.lng : 3.3792,
    },
  };
}

function applyLocationOverride(
  loc: LagosLocation,
  ov?: StoredLocationOverride
): LagosLocation {
  if (!ov) {
    return {
      ...loc,
      designSystem: resolveHubDesignSystem(loc),
    };
  }
  const cluster = ov.cluster || loc.cluster;
  return {
    ...loc,
    name: ov.name || loc.name,
    cluster,
    designSystem: resolveHubDesignSystem({
      designSystem: ov.designSystem || loc.designSystem,
      cluster,
    }),
    heroImageUrl:
      typeof ov.heroImageUrl === 'string' ? ov.heroImageUrl : loc.heroImageUrl || '',
    heroHeadline: ov.heroHeadline || loc.heroHeadline,
    localIntro: ov.localIntro || loc.localIntro,
    landmarkVenues:
      Array.isArray(ov.landmarkVenues) && ov.landmarkVenues.length > 0
        ? ov.landmarkVenues
        : loc.landmarkVenues,
    logisticsNote: ov.logisticsNote || loc.logisticsNote,
    recommendedPackage: {
      ...loc.recommendedPackage,
      name: ov.recommendedPackageName || loc.recommendedPackage.name,
      tier: ov.recommendedTier || loc.recommendedPackage.tier,
    },
    localFaq: {
      question: ov.faqQuestion || loc.localFaq.question,
      answer: ov.faqAnswer || loc.localFaq.answer,
    },
    testimonial: {
      quote: ov.testimonialQuote || loc.testimonial.quote,
      author: ov.testimonialAuthor || loc.testimonial.author,
      eventType: ov.testimonialEventType || loc.testimonial.eventType,
    },
  };
}

export function buildLiveLocations(params: {
  locationOverrides: Record<string, StoredLocationOverride>;
  customLocations?: StoredCustomLocation[];
  deletedLocationSlugs?: string[];
}): LagosLocation[] {
  const deletedSet = new Set(
    (params.deletedLocationSlugs || []).map((s) => s.toLowerCase())
  );
  const seenSlugs = new Set<string>();
  const result: LagosLocation[] = [];

  for (const loc of LAGOS_LOCATIONS) {
    if (deletedSet.has(loc.slug)) continue;
    seenSlugs.add(loc.slug);
    result.push(applyLocationOverride(loc, params.locationOverrides[loc.slug]));
  }

  for (const custom of params.customLocations || []) {
    if (!custom || !custom.slug || deletedSet.has(custom.slug) || seenSlugs.has(custom.slug)) {
      continue;
    }
    seenSlugs.add(custom.slug);
    const base = customStoredLocationToLagosLocation(custom);
    result.push(applyLocationOverride(base, params.locationOverrides[custom.slug]));
  }

  return result;
}

export function buildLivePortfolio(params: {
  cmsPortfolio: Array<
    Pick<
      StoredPortfolioStudy,
      | 'id'
      | 'title'
      | 'eventType'
      | 'locationName'
      | 'locationSlug'
      | 'guestsServed'
      | 'serviceWindow'
      | 'menuHighlights'
      | 'outcomeQuote'
      | 'imageUrl'
      | 'imageKey'
      | 'active'
    >
  >;
  deletedPortfolioIds?: string[];
  includeInactive?: boolean;
}): LivePortfolioItem[] {
  const deletedSet = new Set(params.deletedPortfolioIds || []);
  const byId = new Map<string, LivePortfolioItem>();
  params.cmsPortfolio.forEach((p) => {
    if (!deletedSet.has(p.id)) {
      byId.set(p.id, { ...p, isCustomOverride: true });
    }
  });

  const merged: LivePortfolioItem[] = [];
  const seenIds = new Set<string>();

  for (const study of PORTFOLIO_CASE_STUDIES) {
    if (deletedSet.has(study.id)) continue;
    seenIds.add(study.id);
    const override = byId.get(study.id);
    if (override) {
      merged.push(override);
    } else {
      merged.push({ ...study, active: true, isCustomOverride: false });
    }
  }

  for (const study of params.cmsPortfolio) {
    if (deletedSet.has(study.id) || seenIds.has(study.id)) continue;
    seenIds.add(study.id);
    merged.push({ ...study, isCustomOverride: true });
  }

  return params.includeInactive ? merged : merged.filter((s) => s.active);
}
