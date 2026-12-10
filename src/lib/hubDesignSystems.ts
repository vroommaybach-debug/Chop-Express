import type { LocationCluster } from '@/src/data/lagosLocations';

export type HubDesignSystemKey =
  | 'swiss-editorial'
  | 'owambe-broadsheet'
  | 'commercial-grid'
  | 'estate-courtyard';

export interface HubDesignSystemConfig {
  key: HubDesignSystemKey;
  name: string;
  shortLabel: string;
  classificationBasis: string;
  architecturalSummary: string;
  defaultCluster: LocationCluster;
  pageBg: string;
  altSectionBg: string;
  heroSectionClass: string;
  cardClass: string;
  secondaryCardClass: string;
  showcaseCardBg: string;
  showcaseBorder: string;
  showcaseMutedText: string;
  accentTextLight: string;
  accentBadgeClass: string;
  primaryButtonClass: string;
  secondaryButtonClass: string;
  ruleBorder: string;
  swatchHex: string;
  swatchSecondaryHex: string;
  headlineItalicClass: string;
}

export const HUB_DESIGN_SYSTEM_KEYS: HubDesignSystemKey[] = [
  'swiss-editorial',
  'owambe-broadsheet',
  'commercial-grid',
  'estate-courtyard',
];

export const HUB_DESIGN_SYSTEMS: Record<HubDesignSystemKey, HubDesignSystemConfig> = {
  'swiss-editorial': {
    key: 'swiss-editorial',
    name: 'Swiss Editorial Grid',
    shortLabel: 'Swiss Editorial',
    classificationBasis: 'International Typographic Style · Quiet Luxury',
    architecturalSummary:
      'Gallery hairlines, balanced asymmetrical grid proportions, warm alabaster ground, and restrained champagne-ember accents tailored for Island luxury & corporate venues.',
    defaultCluster: 'Island Luxury & Corporate',
    pageBg: 'bg-[#FAF7F2]',
    altSectionBg: 'bg-[#F2ECE4]',
    heroSectionClass: 'adire-weave-light border-b border-[#191817]/12 bg-[#FAF7F2]',
    cardClass: 'rounded-2xl border border-[#191817]/12 bg-white',
    secondaryCardClass: 'rounded-2xl border border-[#191817]/12 bg-[#F2ECE4]',
    showcaseCardBg: 'bg-[#191817]',
    showcaseBorder: 'border-[#191817]/15',
    showcaseMutedText: 'text-[#C5BCB2]',
    accentTextLight: 'text-[#C24D00]',
    accentBadgeClass: 'text-[#1B4D3E]',
    primaryButtonClass: 'bg-[#F58220] text-[#191817] hover:bg-[#E07010]',
    secondaryButtonClass: 'border border-[#191817]/20 bg-white text-[#191817] hover:border-[#F58220]',
    ruleBorder: 'border-[#191817]/10',
    swatchHex: '#191817',
    swatchSecondaryHex: '#F58220',
    headlineItalicClass: '',
  },
  'owambe-broadsheet': {
    key: 'owambe-broadsheet',
    name: 'Warm Heritage Broadsheet',
    shortLabel: 'Heritage Broadsheet',
    classificationBasis: 'Classic Editorial Broadsheet · Festive Relief',
    architecturalSummary:
      'Sun-baked parchment surface, double-rule heritage framing, deep roasted espresso showcase cards, and high-energy burnt-orange display accents built for Lagos Owambe hubs.',
    defaultCluster: 'Mainland Prime & Owambe',
    pageBg: 'bg-[#FAF3EA]',
    altSectionBg: 'bg-[#F0E3D3]',
    heroSectionClass:
      'adire-weave-light border-b-2 border-[#C24D00]/20 bg-[#F8EFE2]',
    cardClass: 'rounded-xl border border-[#7A3500]/15 bg-[#FFFDF9]',
    secondaryCardClass: 'rounded-xl border border-[#C24D00]/20 bg-[#F2E2CE]',
    showcaseCardBg: 'bg-[#24160F]',
    showcaseBorder: 'border-[#7A3500]/25',
    showcaseMutedText: 'text-[#DFC9B4]',
    accentTextLight: 'text-[#B84300]',
    accentBadgeClass: 'text-[#9A3800]',
    primaryButtonClass: 'bg-[#F58220] text-[#191817] hover:bg-[#FF9436]',
    secondaryButtonClass:
      'border border-[#7A3500]/25 bg-[#FFFDF9] text-[#24160F] hover:border-[#C24D00]',
    ruleBorder: 'border-[#7A3500]/15',
    swatchHex: '#B84300',
    swatchSecondaryHex: '#F8EFE2',
    headlineItalicClass: 'italic',
  },
  'commercial-grid': {
    key: 'commercial-grid',
    name: 'Industrial Modular Grid',
    shortLabel: 'Industrial Grid',
    classificationBasis: 'Bauhaus Utilitarian · Commercial Dispatch System',
    architecturalSummary:
      'Architectural travertine-slate surface, tight modular corners, structured tabular dispatch specs, and high-contrast graphite framing engineered for West & commercial corridors.',
    defaultCluster: 'West & Commercial Mainland',
    pageBg: 'bg-[#F4F4F0]',
    altSectionBg: 'bg-[#E7E7E0]',
    heroSectionClass: 'border-b border-[#141413]/18 bg-[#EEEEEA]',
    cardClass: 'rounded-lg border border-[#141413]/18 bg-white',
    secondaryCardClass: 'rounded-lg border border-[#141413]/18 bg-[#E7E7E0]',
    showcaseCardBg: 'bg-[#141413]',
    showcaseBorder: 'border-[#141413]/25',
    showcaseMutedText: 'text-[#B8B8B0]',
    accentTextLight: 'text-[#B54700]',
    accentBadgeClass: 'text-[#141413]',
    primaryButtonClass: 'bg-[#F58220] text-[#141413] hover:bg-[#E07010]',
    secondaryButtonClass:
      'border border-[#141413]/25 bg-white text-[#141413] hover:border-[#141413]',
    ruleBorder: 'border-[#141413]/15',
    swatchHex: '#141413',
    swatchSecondaryHex: '#E7E7E0',
    headlineItalicClass: '',
  },
  'estate-courtyard': {
    key: 'estate-courtyard',
    name: 'Estate Courtyard Botanical',
    shortLabel: 'Estate Courtyard',
    classificationBasis: 'Biophilic Modern Pavilion · Lagoon Sanctuary',
    architecturalSummary:
      'Serene sage-limestone ground paired with deep lagoon emerald structural blocks and warm ember brass highlights for emerging estate and destination resort hubs.',
    defaultCluster: 'North & Emerging Growth',
    pageBg: 'bg-[#F4F7F3]',
    altSectionBg: 'bg-[#E6EDE5]',
    heroSectionClass: 'adire-weave-light border-b border-[#1B4D3E]/15 bg-[#EFF4EE]',
    cardClass: 'rounded-2xl border border-[#1B4D3E]/15 bg-white',
    secondaryCardClass: 'rounded-2xl border border-[#1B4D3E]/15 bg-[#E6EDE5]',
    showcaseCardBg: 'bg-[#143B2F]',
    showcaseBorder: 'border-[#1B4D3E]/25',
    showcaseMutedText: 'text-[#C2D6CC]',
    accentTextLight: 'text-[#1B4D3E]',
    accentBadgeClass: 'text-[#C24D00]',
    primaryButtonClass: 'bg-[#F58220] text-[#191817] hover:bg-[#E07010]',
    secondaryButtonClass:
      'border border-[#1B4D3E]/25 bg-white text-[#143B2F] hover:border-[#1B4D3E]',
    ruleBorder: 'border-[#1B4D3E]/12',
    swatchHex: '#1B4D3E',
    swatchSecondaryHex: '#EFF4EE',
    headlineItalicClass: '',
  },
};

export function getDefaultDesignSystemForCluster(
  cluster: LocationCluster
): HubDesignSystemKey {
  switch (cluster) {
    case 'Island Luxury & Corporate':
      return 'swiss-editorial';
    case 'Mainland Prime & Owambe':
      return 'owambe-broadsheet';
    case 'West & Commercial Mainland':
      return 'commercial-grid';
    case 'North & Emerging Growth':
      return 'estate-courtyard';
    default:
      return 'swiss-editorial';
  }
}

export function getHubDesignSystemConfig(
  key?: HubDesignSystemKey,
  cluster?: LocationCluster
): HubDesignSystemConfig {
  if (key && HUB_DESIGN_SYSTEMS[key]) {
    return HUB_DESIGN_SYSTEMS[key];
  }
  return HUB_DESIGN_SYSTEMS[
    getDefaultDesignSystemForCluster(cluster || 'Island Luxury & Corporate')
  ];
}
