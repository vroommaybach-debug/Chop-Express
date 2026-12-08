import type { PackageTier } from '@/src/config/site';

export type MenuCategoryId =
  | 'item-7-classics'
  | 'small-chops-grills'
  | 'traditional-swallow'
  | 'corporate-boxes';

export interface MenuDish {
  id: string;
  name: string;
  description: string;
  tier: PackageTier;
  spiceNote: string;
  pairingHint: string;
}

export interface MenuCategory {
  id: MenuCategoryId;
  title: string;
  subtitle: string;
  imageKey: 'heroJollof' | 'smallChops' | 'asunGrill' | 'corporateBox' | 'traditionalSwallow';
  dishes: MenuDish[];
}

export const MENU_CATEGORIES: MenuCategory[] = [
  {
    id: 'item-7-classics',
    title: 'Item 7 Classics',
    subtitle: 'Firewood-grade rice mastery and signature protein cuts built for celebratory tables.',
    imageKey: 'heroJollof',
    dishes: [
      {
        id: 'smoky-jollof',
        name: 'Lagos Smoky Party Jollof',
        description:
          'Slow-braised long-grain parboiled rice finished over controlled charcoal smoke with roasted tatase, thyme, and bay.',
        tier: 'Classic',
        spiceNote: 'Balanced warmth',
        pairingHint: 'Pairs with fried plantain dodo & peppered chicken',
      },
      {
        id: 'ofada-ayamase',
        name: 'Ofada Rice & Designer Ayamase Stew',
        description:
          'Unpolished Ogun heirloom rice served with bleached palm oil green-pepper sauce, iru, assorted beef, and boiled egg.',
        tier: 'Premium',
        spiceNote: 'Bold scotch bonnet',
        pairingHint: 'Best anchored with fried dodo cubes',
      },
      {
        id: 'coconut-basmati',
        name: 'Toasted Coconut & Prawn Basmati',
        description:
          'Fragrant basmati steeped in fresh pressed coconut cream, sweet corn, bell peppers, and pan-seared prawns.',
        tier: 'VVIP',
        spiceNote: 'Mild aromatic',
        pairingHint: 'Ideal for mixed international & diaspora tables',
      },
      {
        id: 'special-fried-rice',
        name: 'Golden Liver & Mixed-Veg Fried Rice',
        description:
          'Wok-tossed spiced rice with diced beef liver, sweet green peas, carrots, and caramelized spring onions.',
        tier: 'Classic',
        spiceNote: 'Gentle savory',
        pairingHint: 'Classic Item 7 duo alongside Party Jollof',
      },
    ],
  },
  {
    id: 'small-chops-grills',
    title: 'Live Small Chops & Grills',
    subtitle: 'Crisp on-site frying and sizzling charcoal stations that keep pre-dinner energy alive.',
    imageKey: 'smallChops',
    dishes: [
      {
        id: 'live-small-chops',
        name: 'Live Puff-Puff, Samosa & Spring Roll Bar',
        description:
          'Piping-hot golden puff-puff, spiced minced-beef samosas, vegetable spring rolls, and peppered gizzard skewers.',
        tier: 'Classic',
        spiceNote: 'Mild & peppered dip',
        pairingHint: 'Served from reception arrival through after-party',
      },
      {
        id: 'charcoal-asun',
        name: 'Sizzling Peppered Asun & Ram Suya',
        description:
          'Smoked diced goat meat tossed in habanero-onion glaze alongside yaji-dusted beef suya strips on cast iron.',
        tier: 'Premium',
        spiceNote: 'High habanero heat',
        pairingHint: 'Crowd magnet for evening receptions & after-parties',
      },
      {
        id: 'jumbo-prawns-snail',
        name: 'Peppered Jumbo Prawns & Giant Snail',
        description:
          'Char-grilled tiger prawns and tender braised giant African land snail finished in roasted red-pepper reduction.',
        tier: 'VVIP',
        spiceNote: 'Medium-hot',
        pairingHint: 'VVIP bridal table & executive cocktail centerpiece',
      },
      {
        id: 'stick-meat-wings',
        name: 'Honey-Suya Wings & Peppered Stick Meat',
        description:
          'Crispy twice-baked wings glazed in spiced honey-yaji alongside tender skewered beef bites.',
        tier: 'Premium',
        spiceNote: 'Sweet heat',
        pairingHint: 'Loved by young adult & corporate mixer crowds',
      },
    ],
  },
  {
    id: 'traditional-swallow',
    title: 'Traditional Soups & Swallow',
    subtitle: 'Deep regional authenticity from Yoruba Abula counters to Eastern Ofe Nsala cauldrons.',
    imageKey: 'traditionalSwallow',
    dishes: [
      {
        id: 'amala-abula',
        name: 'Hot Amala & Complete Abula Station',
        description:
          'Silky yam-flour amala paired with slow-simmered gbegiri, fresh jute-leaf ewedu, and rich assorted buka stew.',
        tier: 'Classic',
        spiceNote: 'Authentic peppered stew',
        pairingHint: 'Essential Mainland & Surulere Owambe crowd-pleaser',
      },
      {
        id: 'efo-egusi-iyan',
        name: 'Efo Riro, Melon Egusi & Pounded Yam',
        description:
          'Hand-pounded smooth yam served with slow-cooked spinach efo riro or toasted melon-seed egusi with stockfish and goat meat.',
        tier: 'Premium',
        spiceNote: 'Rich umami',
        pairingHint: 'High-table and elder family favorite',
      },
      {
        id: 'seafood-okro-fisherman',
        name: 'Seafood Okro & Rivers Fisherman Soup',
        description:
          'Fresh barracuda, crab, periwinkle, and prawns simmered in aromatic native broth—served with semovita or poundo yam.',
        tier: 'VVIP',
        spiceNote: 'Coastal aromatic',
        pairingHint: 'Signature Ikoyi & Banana Island fine-dining course',
      },
      {
        id: 'ofe-nsala-oha',
        name: 'Ofe Nsala (White Soup) & Oha Pot',
        description:
          'Thickened with pounded cocoyam and perfumed with uziza and ehuru, cooked with fresh catfish or slow-braised goat.',
        tier: 'Premium',
        spiceNote: 'Warm herbal spice',
        pairingHint: 'Signature Festac & traditional marriage classic',
      },
    ],
  },
  {
    id: 'corporate-boxes',
    title: 'Corporate & Executive Boxes',
    subtitle: 'Individually sealed, temperature-locked executive Item 7 boxes with VAT-ready SLAs.',
    imageKey: 'corporateBox',
    dishes: [
      {
        id: 'exec-item7-box',
        name: 'Executive Item 7 Bento Box',
        description:
          'Compartmentalized matte-charcoal pack featuring Smoky Jollof, herb-grilled chicken quarter, steamed moi-moi, and plantain.',
        tier: 'Classic',
        spiceNote: 'Controlled medium',
        pairingHint: 'Built for conferences, town halls & AGMs',
      },
      {
        id: 'boardroom-gourmet',
        name: 'Boardroom Signature Box & Cold-Pressed Zobo',
        description:
          'Ofada or Basmati rice paired with peppered grilled croaker or turkey, coleslaw, and chilled spiced hibiscus zobo.',
        tier: 'Premium',
        spiceNote: 'Refined warmth',
        pairingHint: 'Victoria Island & Ikoyi executive board lunches',
      },
      {
        id: 'diplomatic-canape',
        name: 'Diplomatic Canapé & Cocktail Grazing Box',
        description:
          'Bite-sized plantain cups with spicy pulled beef, suya skewers, puff-puff, and mini prawn sliders for networking mixers.',
        tier: 'VVIP',
        spiceNote: 'Custom per batch',
        pairingHint: 'Gallery openings, embassy receptions & product launches',
      },
      {
        id: 'souvenir-takeaway',
        name: 'Branded Owambe Takeaway Souvenir Pack',
        description:
          'Custom-labeled leak-proof Item 7 carry-home box designed so late guests and VIP elders leave smiling.',
        tier: 'Classic',
        spiceNote: 'Customizable',
        pairingHint: 'Add-on to any wedding or milestone reception',
      },
    ],
  },
];

export const SIDE_DISH_OPTIONS = [
  'Live Puff-Puff & Samosa Station',
  'Sizzling Asun & Suya Grill',
  'Ofada Rice & Ayamase Bar',
  'Hot Amala & Abula Corner',
  'Leaf-Wrapped Moi-Moi',
  'Chilled Chapman & Spiced Zobo Bar',
  'Peppered Giant Snail & Prawns',
  'Branded Item 7 Takeaway Packs',
] as const;

export const EVENT_TYPES = [
  'Wedding Reception',
  'Milestone Birthday / Owambe',
  'Corporate Summit / Town Hall',
  'Traditional Engagement',
  'Private Residence Dinner',
  'Thanksgiving / Naming',
] as const;

export interface PortfolioCaseStudy {
  id: string;
  title: string;
  eventType: 'Wedding' | 'Corporate' | 'Owambe' | 'Private Dinner';
  locationName: string;
  locationSlug: string;
  guestsServed: number;
  serviceWindow: string;
  menuHighlights: string[];
  outcomeQuote: string;
  imageKey: 'heroJollof' | 'smallChops' | 'asunGrill' | 'corporateBox' | 'traditionalSwallow' | 'owambeHospitality';
}

export const PORTFOLIO_CASE_STUDIES: PortfolioCaseStudy[] = [
  {
    id: 'lekki-monarch-wedding',
    title: 'Admiralty Marquee Wedding Feast',
    eventType: 'Wedding',
    locationName: 'Lekki Phase 1',
    locationSlug: 'lekki-phase-1',
    guestsServed: 650,
    serviceWindow: '45 mins full hall service',
    menuHighlights: ['Smoky Party Jollof', 'Live Asun & Suya', 'Peppered Snail', 'Live Small Chops'],
    outcomeQuote: 'Zero table delays across 65 tables; every VIP plate arrived steaming.',
    imageKey: 'owambeHospitality',
  },
  {
    id: 'vi-fintech-summit',
    title: 'Harbour Point Fintech Summit',
    eventType: 'Corporate',
    locationName: 'Victoria Island',
    locationSlug: 'victoria-island',
    guestsServed: 500,
    serviceWindow: '12:30 PM sharp drop',
    menuHighlights: ['Executive Item 7 Boxes', 'Grilled Croaker', 'Spiced Zobo', 'Canapé Grazing'],
    outcomeQuote: '500 individually sealed boxes delivered 20 minutes ahead of keynote break.',
    imageKey: 'corporateBox',
  },
  {
    id: 'surulere-owambe-royale',
    title: 'Bode Thomas Golden Jubilee Owambe',
    eventType: 'Owambe',
    locationName: 'Surulere',
    locationSlug: 'surulere',
    guestsServed: 850,
    serviceWindow: 'Continuous 5-hour service',
    menuHighlights: ['Hot Amala & Abula', 'Firewood Jollof', 'Pounded Yam & Egusi', 'Item 7 Packs'],
    outcomeQuote: 'Full 850 guests served hot meals plus branded take-home packs with zero shortage.',
    imageKey: 'traditionalSwallow',
  },
  {
    id: 'ikoyi-private-dinner',
    title: 'Old Ikoyi 60th Waterfront Dinner',
    eventType: 'Private Dinner',
    locationName: 'Ikoyi',
    locationSlug: 'ikoyi',
    guestsServed: 120,
    serviceWindow: '3-course plated dinner',
    menuHighlights: ['Seafood Okro', 'Coconut Prawn Rice', 'Jumbo Prawns', 'Porcelain Service'],
    outcomeQuote: 'Discreet 14-person steward crew with private tasting-aligned spice calibration.',
    imageKey: 'asunGrill',
  },
  {
    id: 'ikeja-alausa-gala',
    title: 'Ikeja Grand Hall Reception',
    eventType: 'Wedding',
    locationName: 'Ikeja',
    locationSlug: 'ikeja',
    guestsServed: 1200,
    serviceWindow: '3 synchronized waves',
    menuHighlights: ['Smoky Jollof', 'Ofada & Ayamase', 'Live Puff-Puff Bar', 'Uniformed Crew'],
    outcomeQuote: 'High-volume serving lines cleared 1,200 plates cleanly before the couple’s first dance.',
    imageKey: 'smallChops',
  },
  {
    id: 'yaba-product-launch',
    title: 'Herbert Macaulay Tech Demo Night',
    eventType: 'Corporate',
    locationName: 'Yaba',
    locationSlug: 'yaba',
    guestsServed: 240,
    serviceWindow: 'Evening cocktail & grazing',
    menuHighlights: ['Gourmet Small Chops', 'Honey-Suya Wings', 'Jollof Bowls', 'Chapman Dispensers'],
    outcomeQuote: 'Fast grab-and-mingle plating tailored for founder pitches and investor networking.',
    imageKey: 'heroJollof',
  },
];
