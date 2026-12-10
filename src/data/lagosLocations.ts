import type { HubDesignSystemKey } from '@/src/lib/hubDesignSystems';

export type LocationCluster =
  | 'Island Luxury & Corporate'
  | 'Mainland Prime & Owambe'
  | 'West & Commercial Mainland'
  | 'North & Emerging Growth';

export interface LagosLocation {
  slug: string;
  name: string;
  cluster: LocationCluster;
  designSystem?: HubDesignSystemKey;
  heroImageUrl?: string;
  heroHeadline: string;
  seoTitle: string;
  seoDescription: string;
  localIntro: string;
  landmarkVenues: string[];
  recommendedPackage: {
    name: string;
    tier: 'Classic' | 'Premium' | 'VVIP';
    highlight: string;
  };
  logisticsNote: string;
  localFaq: {
    question: string;
    answer: string;
  };
  testimonial: {
    quote: string;
    author: string;
    eventType: string;
  };
  coordinates: {
    lat: number;
    lng: number;
  };
}

export const LAGOS_LOCATIONS: LagosLocation[] = [
  // ==========================================
  // 1. ISLAND LUXURY & CORPORATE (8 AREAS)
  // ==========================================
  {
    slug: 'lekki-phase-1',
    name: 'Lekki Phase 1',
    cluster: 'Island Luxury & Corporate',
    heroHeadline: 'Elevated Item 7 & Live Food Stations in Lekki Phase 1.',
    seoTitle: 'Event Catering in Lekki Phase 1 | Chop Express Item 7 OG',
    seoDescription:
      'Premium party catering, live small chops bars, and full food affairs management in Lekki Phase 1, Lagos. Taste-bud aligned menus for weddings, birthdays, and house parties.',
    localIntro:
      'From Admiralty Way rooftop birthdays to marquee weddings off Freedom Way, Lekki Phase 1 hosts expect presentation that matches the venue. Chop Express delivers steaming smoky Jollof, crisp live-fried small chops, and uniformed service teams with zero gate-pass drama.',
    landmarkVenues: ['Admiralty Way', 'Freedom Way', 'The Monarch Event Centre', 'Lekki Coliseum'],
    recommendedPackage: {
      name: 'The Lekki VVIP Item 7 & Live Grill',
      tier: 'VVIP',
      highlight: 'Smoky Party Jollof, Asun & Suya live station, gourmet small chops, and full plated service.',
    },
    logisticsNote:
      'Early-morning estate gate clearance and dedicated insulated dispatch vans stationed on the Lekki-Epe corridor ensure hot arrival 90 minutes before guest seating.',
    localFaq: {
      question: 'Do you handle estate gate passes and live frying setups inside Lekki Phase 1?',
      answer:
        'Yes. We coordinate vendor passes with your estate security 24 hours ahead and bring smokeless, self-contained live frying and grilling stations.',
    },
    testimonial: {
      quote: 'Our 350-guest reception off Admiralty Way had people asking for seconds of the Jollof and peppered snail. Zero delays.',
      author: 'Tolu & Seyi A.',
      eventType: 'Wedding Reception, Lekki Phase 1',
    },
    coordinates: { lat: 6.4474, lng: 3.4723 },
  },
  {
    slug: 'victoria-island',
    name: 'Victoria Island',
    cluster: 'Island Luxury & Corporate',
    heroHeadline: 'Precision Corporate & Luxury Event Catering in Victoria Island.',
    seoTitle: 'Corporate & Event Catering Victoria Island Lagos | Chop Express',
    seoDescription:
      'Executive catering, conferences, product launches, and high-tier party Item 7 in Victoria Island, Lagos. Strict SLAs, impeccable hygiene, and bold Nigerian flavors.',
    localIntro:
      'Victoria Island runs on tight schedules and high standards. Whether you are hosting a 400-person corporate summit on Adeola Odeku or an intimate cocktail launch near Akin Adesola, Chop Express pairs boardroom-grade punctuality with unforgettable Nigerian culinary depth.',
    landmarkVenues: ['Adeola Odeku', 'Akin Adesola', 'Landmark Event Centre', 'Harbour Point'],
    recommendedPackage: {
      name: 'Executive Corporate Box & Canapé Bar',
      tier: 'VVIP',
      highlight: 'Individually sealed executive Item 7 boxes, gourmet Nigerian canapés, and uniformed waiters.',
    },
    logisticsNote:
      'Pre-cleared commercial loading bay access and timed morning/midday drops built around VI peak traffic windows.',
    localFaq: {
      question: 'Can Chop Express provide formal invoices, TIN documentation, and strict corporate SLAs?',
      answer:
        'Absolutely. We are fully structured for corporate procurement in VI, providing formal quotes, VAT-compliant invoices, and guaranteed service-time windows.',
    },
    testimonial: {
      quote: 'We booked Chop Express for our annual fintech summit at Harbour Point. Every single one of the 500 executive boxes arrived hot and on the dot.',
      author: 'Chidinma O.',
      eventType: 'Corporate Summit, Victoria Island',
    },
    coordinates: { lat: 6.4281, lng: 3.4219 },
  },
  {
    slug: 'ikoyi',
    name: 'Ikoyi',
    cluster: 'Island Luxury & Corporate',
    heroHeadline: 'Bespoke Fine-Dining Catering & Private Parties in Ikoyi.',
    seoTitle: 'Luxury Event Catering in Ikoyi Lagos | Chop Express',
    seoDescription:
      'Discreet, high-tier catering and full food management for private dinners, milestone anniversaries, and diplomatic events in Old Ikoyi and Bourdillon.',
    localIntro:
      'Ikoyi gatherings demand quiet luxury—subtle, polished staff, refined plating, and authentic Nigerian flavors that impress both local elders and international guests. Chop Express brings bespoke tasting sessions and white-glove execution straight to your residence or hall.',
    landmarkVenues: ['Bourdillon Road', 'Old Ikoyi', 'Glover Road', 'Ikoyi Club Axis'],
    recommendedPackage: {
      name: 'Ikoyi Private Residence Bespoke Feast',
      tier: 'VVIP',
      highlight: 'Custom tasting-aligned menu, Fisherman Soup, Seafood Okro, Smoky Jollof, and fine-dining plating.',
    },
    logisticsNote:
      'Discreet back-of-house setup protocols with quiet prep teams trained for high-security private residences across Old and New Ikoyi.',
    localFaq: {
      question: 'Can we book a private menu tasting before confirming our Ikoyi event?',
      answer:
        'Yes. We offer scheduled Taste-Bud Alignment sessions so you can fine-tune spice levels, protein tenderness, and plating before your event date.',
    },
    testimonial: {
      quote: 'Discreet, immaculate staff and the richest Seafood Okro our guests had tasted all year. Pure class.',
      author: 'Dr. & Mrs. Fashola',
      eventType: '60th Birthday Dinner, Old Ikoyi',
    },
    coordinates: { lat: 6.4549, lng: 3.4346 },
  },
  {
    slug: 'banana-island',
    name: 'Banana Island',
    cluster: 'Island Luxury & Corporate',
    heroHeadline: 'White-Glove Residence & Waterfront Catering in Banana Island.',
    seoTitle: 'Private Event Catering Banana Island Lagos | Chop Express',
    seoDescription:
      'Ultra-premium private chef service, luxury Item 7, and full hospitality staffing for exclusive Banana Island residences and waterfront celebrations.',
    localIntro:
      'Hosting inside Banana Island leaves zero margin for error. Chop Express operates with vetted hospitality staff, luxury chafing and porcelain displays, and chef-curated Nigerian and continental menus tailored to your exact guest profile.',
    landmarkVenues: ['Banana Island Estate', 'Waterfront Residences', 'Close 1–5 Axes'],
    recommendedPackage: {
      name: 'The Sovereign Waterfront Experience',
      tier: 'VVIP',
      highlight: 'Multi-course Nigerian & continental fusion, live seafood grill, and dedicated floor captain.',
    },
    logisticsNote:
      'Full security clearance documentation submitted 48 hours prior, with unmarked luxury transport vans for seamless estate entry.',
    localFaq: {
      question: 'Do you supply your own luxury tableware, chafing dishes, and uniformed servers?',
      answer:
        'Yes. Our VVIP tier includes matte-gold chafing setups, porcelain dinnerware, and professionally trained servers.',
    },
    testimonial: {
      quote: 'From security clearance to final kitchen cleanup, Chop Express handled our family thanksgiving effortlessly.',
      author: 'Chief E. Okafor',
      eventType: 'Private Thanksgiving, Banana Island',
    },
    coordinates: { lat: 6.4648, lng: 3.4573 },
  },
  {
    slug: 'oniru',
    name: 'Oniru',
    cluster: 'Island Luxury & Corporate',
    heroHeadline: 'Vibrant Party Catering & Live Small Chops in Oniru.',
    seoTitle: 'Party & Event Catering in Oniru Lagos | Chop Express',
    seoDescription:
      'Book Chop Express for weddings, beachside parties, and corporate mixers in Oniru, Victoria Island. Hot Item 7, live small chops, and full food management.',
    localIntro:
      'Home to some of Lagos’s busiest event centers and waterfront lounges, Oniru is built for unforgettable nights. Chop Express keeps the energy high with sizzling live small-chops bars, perfectly spiced Asun, and rapid hot-food service for 100 to 1,500+ guests.',
    landmarkVenues: ['The Palms Axis', 'Oniru Private Beach Axis', 'Four Points Axis', 'The Ark Event Centre'],
    recommendedPackage: {
      name: 'Oniru Owambe & Small Chops Bar',
      tier: 'Premium',
      highlight: 'Live puff-puff & samosa station, Smoky Jollof, Fried Rice, Peppered Turkey, and Chapman bar.',
    },
    logisticsNote:
      'Rapid staging access for major Oniru event halls with dedicated backup warmers so late-arriving guests still eat piping hot.',
    localFaq: {
      question: 'Can you handle both the main Item 7 meal and the small chops/cocktails in Oniru?',
      answer:
        'Yes. Consolidating your main dishes and side dishes under Chop Express guarantees synchronized timing and zero vendor clashes.',
    },
    testimonial: {
      quote: 'The live small chops station at our Oniru wedding was a crowd favorite. Everything stayed hot past midnight.',
      author: 'Damilola K.',
      eventType: 'Wedding After-Party, Oniru',
    },
    coordinates: { lat: 6.4295, lng: 3.4508 },
  },
  {
    slug: 'chevron',
    name: 'Chevron',
    cluster: 'Island Luxury & Corporate',
    heroHeadline: 'Dependable Estate & Hall Catering Around Chevron Drive.',
    seoTitle: 'Event Catering Chevron Drive Lekki Lagos | Chop Express',
    seoDescription:
      'Full-service party catering, estate birthday packages, and Item 7 delivery around Chevron Drive and Lekki Conservation axis.',
    localIntro:
      'Whether it is a child’s milestone birthday inside Northern Foreshore, an engagement in Chevy View Estate, or a corporate retreat off Chevron Drive, Chop Express delivers generous portions, bold flavor, and stress-free cleanup.',
    landmarkVenues: ['Chevron Drive', 'Chevy View Estate', 'Northern Foreshore', 'Conservation Centre Axis'],
    recommendedPackage: {
      name: 'Estate Celebration Premium Pack',
      tier: 'Premium',
      highlight: 'Party Jollof, Ofada Rice & Ayamase, Grilled Chicken, Small Chops, and full serving crew.',
    },
    logisticsNote:
      'Timed dispatch via the Lekki-Epe Expressway before peak congestion, guaranteeing on-schedule table setup.',
    localFaq: {
      question: 'What is the minimum guest count for estate parties around Chevron?',
      answer:
        'We cater intimate estate gatherings starting from 50 guests all the way up to 1,000+ guest hall receptions.',
    },
    testimonial: {
      quote: 'Their Ayamase and Ofada rice had every single guest in Chevy View asking for Chop Express’s contact.',
      author: 'Mrs. Bukola A.',
      eventType: 'Housewarming, Chevron Drive',
    },
    coordinates: { lat: 6.4412, lng: 3.5356 },
  },
  {
    slug: 'ajah',
    name: 'Ajah',
    cluster: 'Island Luxury & Corporate',
    heroHeadline: 'Grand Owambe & Family Event Catering in Ajah.',
    seoTitle: 'Party & Wedding Catering in Ajah Lagos | Chop Express',
    seoDescription:
      'Affordable luxury Item 7 catering, bulk food coolers, and full event food management in Ajah, Abraham Adesanya, and Badore.',
    localIntro:
      'Ajah’s thriving estates and grand event halls host some of the liveliest weekend celebrations on the Island. Chop Express brings mainland-level generosity with Island-level presentation—ensuring no guest ever leaves your Ajah party without hot Item 7.',
    landmarkVenues: ['Abraham Adesanya', 'Addo Road', 'Badore Axis', 'Thomas Estate'],
    recommendedPackage: {
      name: 'Grand Ajah Owambe Package',
      tier: 'Classic',
      highlight: 'High-volume Smoky Jollof, Amala & Abula station, Fried Rice, and uniformed servers.',
    },
    logisticsNote:
      'Dedicated Lekki-Ajah logistics crew familiar with Addo Road and Jubilee Bridge routes for guaranteed early arrival.',
    localFaq: {
      question: 'Do you offer both full-service catering and bulk cooler drop-offs in Ajah?',
      answer:
        'Yes. You can book our full food-affairs management with servers, or opt for our insulated bulk cooler + Item 7 pack delivery.',
    },
    testimonial: {
      quote: 'We hosted 400 guests near Abraham Adesanya and not a single table complained about waiting for food.',
      author: 'Emeka N.',
      eventType: 'Traditional Marriage, Ajah',
    },
    coordinates: { lat: 6.4698, lng: 3.5852 },
  },
  {
    slug: 'sangotedo',
    name: 'Sangotedo',
    cluster: 'Island Luxury & Corporate',
    heroHeadline: 'Seamless Wedding & Estate Catering in Sangotedo.',
    seoTitle: 'Event & Party Catering in Sangotedo Lagos | Chop Express',
    seoDescription:
      'Reliable Nigerian party catering, Item 7 packs, and live food stations for estates and halls in Sangotedo and Monastery Road.',
    localIntro:
      'From Novare Mall axis to Monastery Road estates, Sangotedo hosts shouldn’t have to compromise on catering quality because of distance. Chop Express brings our full kitchen discipline, hot-box logistics, and taste-bud aligned menus straight to your Sangotedo venue.',
    landmarkVenues: ['Monastery Road', 'Novare Mall Axis', 'Emperor Estate', 'Crown Estate'],
    recommendedPackage: {
      name: 'Sangotedo Family Feast & Sides',
      tier: 'Classic',
      highlight: 'Jollof & Fried Rice duo, Efo Riro & Pounded Yam, Small Chops trays, and beverage service.',
    },
    logisticsNote:
      'Early dispatch scheduling with thermal-locked food carriers keeps dishes piping hot even for full-day outdoor ceremonies.',
    localFaq: {
      question: 'Is there an extra distance fee for Sangotedo catering?',
      answer:
        'Logistics are transparently calculated right inside our Instant Quote Estimator based on guest count and setup size—no hidden surprises.',
    },
    testimonial: {
      quote: 'Finding a truly reliable caterer to come all the way to Monastery Road used to be hard until we found Chop Express.',
      author: 'Funmi & Biodun',
      eventType: 'Engagement Party, Sangotedo',
    },
    coordinates: { lat: 6.4682, lng: 3.6335 },
  },

  // ==========================================
  // 2. MAINLAND PRIME & OWAMBE HUBS (9 AREAS)
  // ==========================================
  {
    slug: 'ikeja',
    name: 'Ikeja',
    cluster: 'Mainland Prime & Owambe',
    heroHeadline: 'High-Volume Owambe & Corporate Catering in Ikeja.',
    seoTitle: 'Event & Corporate Catering in Ikeja Lagos | Chop Express',
    seoDescription:
      'Top-rated party catering, corporate lunch boxes, and full Item 7 management in Ikeja, Alausa, and Allen Avenue, Lagos.',
    localIntro:
      'As the heartbeat of Mainland Lagos, Ikeja hosts everything from Alausa government summits to 1,000-guest Owambes off Obafemi Awolowo Way. Chop Express is engineered for Ikeja’s scale—fast serving lines, rich authentic seasoning, and zero food shortages.',
    landmarkVenues: ['Alausa Secretariat Axis', 'Allen Avenue', 'Obafemi Awolowo Way', 'Opebi'],
    recommendedPackage: {
      name: 'Ikeja Grand Hall & Corporate Combo',
      tier: 'Premium',
      highlight: 'Smoky Party Jollof, Traditional Swallow Bar, Live Small Chops, and rapid-response servers.',
    },
    logisticsNote:
      'Central Mainland proximity allows ultra-fast staging and mid-event replenishment for large Ikeja event centers.',
    localFaq: {
      question: 'Can Chop Express cater 1,000+ guests at an Ikeja event center?',
      answer:
        'Yes. High-volume party food management is our core strength, with dedicated floor captains managing serving waves table by table.',
    },
    testimonial: {
      quote: 'Our 800-guest wedding in Ikeja ran like clockwork. The Amala and Ewedu station was empty in the best way possible.',
      author: 'Alhaji & Mrs. Balogun',
      eventType: 'Wedding Reception, Ikeja',
    },
    coordinates: { lat: 6.6018, lng: 3.3515 },
  },
  {
    slug: 'ikeja-gra',
    name: 'Ikeja GRA',
    cluster: 'Mainland Prime & Owambe',
    heroHeadline: 'Refined Hospitality & Luxury Item 7 in Ikeja GRA.',
    seoTitle: 'Luxury Event Catering in Ikeja GRA Lagos | Chop Express',
    seoDescription:
      'Upscale catering for boutique hotels, private residences, and executive events in Ikeja GRA. Curated Nigerian menus, live grills, and white-glove service.',
    localIntro:
      'Ikeja GRA blends serene tree-lined luxury with classic Lagos prestige. Whether you are hosting an intimate 80-guest anniversary on Isaac John Street or a high-profile corporate dinner, Chop Express delivers elevated presentation and unforgettable taste.',
    landmarkVenues: ['Isaac John Street', 'Joel Ogunnaike', 'Oduduwa Crescent', 'Radisson Blu Axis'],
    recommendedPackage: {
      name: 'GRA Signature Plated & Grill Experience',
      tier: 'VVIP',
      highlight: 'Chef-plated Nigerian classics, peppered jumbo prawns, live Asun grill, and trained stewards.',
    },
    logisticsNote:
      'Quiet, punctual setups tailored for Ikeja GRA boutique venues and private compounds with zero clutter.',
    localFaq: {
      question: 'Do you customize menus for international or diaspora guests staying in Ikeja GRA?',
      answer:
        'Yes. We can balance authentic spicy Nigerian favorites with milder continental sides so every guest at your table is thrilled.',
    },
    testimonial: {
      quote: 'We flew in from London for my dad’s 70th in Ikeja GRA. Chop Express made us look like royalty.',
      author: 'Yemi O.',
      eventType: '70th Birthday, Ikeja GRA',
    },
    coordinates: { lat: 6.5833, lng: 3.3556 },
  },
  {
    slug: 'maryland',
    name: 'Maryland',
    cluster: 'Mainland Prime & Owambe',
    heroHeadline: 'Seamless Party Food Management in Maryland, Lagos.',
    seoTitle: 'Event Catering in Maryland Lagos | Chop Express',
    seoDescription:
      'Book Chop Express for weddings, church receptions, and corporate events in Maryland and Mende, Lagos. Hot Item 7 and live small chops.',
    localIntro:
      'Positioned right at the crossroads of Lagos, Maryland event halls attract guests from both Island and Mainland. Chop Express ensures your food is the main highlight—serving piping hot rice dishes, rich soups, and crisp small chops without a single bottleneck.',
    landmarkVenues: ['Mobolaji Bank Anthony Way', 'Mende Axis', 'Maryland Mall Axis', 'Shonibare Estate'],
    recommendedPackage: {
      name: 'Maryland Complete Event Affairs',
      tier: 'Premium',
      highlight: 'Full Item 7 buffet, live small chops station, chilled drinks management, and hall cleanup.',
    },
    logisticsNote:
      'Strategic access via Ikorodu Road and Bank Anthony Way ensures our vans beat weekend traffic and set up ahead of schedule.',
    localFaq: {
      question: 'Do you also handle drinks chilling and serving alongside food in Maryland?',
      answer:
        'We specialize in food and side dishes affairs, and we seamlessly coordinate with your drinks vendor or include Chapman/Zobo bars on request.',
    },
    testimonial: {
      quote: 'Shonibare Estate security and our guests both praised how organized the Chop Express team was.',
      author: 'Ngozi E.',
      eventType: 'Thanksgiving Reception, Maryland',
    },
    coordinates: { lat: 6.5742, lng: 3.3688 },
  },
  {
    slug: 'magodo',
    name: 'Magodo',
    cluster: 'Mainland Prime & Owambe',
    heroHeadline: 'Estate-Grade Party Catering in Magodo Phase 1 & 2.',
    seoTitle: 'Event Catering in Magodo Phase 1 & 2 Lagos | Chop Express',
    seoDescription:
      'Trusted Nigerian party catering for housewarmings, naming ceremonies, and weddings in Magodo GRA Phase 1 and Phase 2, Lagos.',
    localIntro:
      'Magodo GRA Phase 1 and Shangisha are synonymous with tasteful family celebrations and milestone housewarmings. Chop Express brings estate-ready professionalism, spotless uniforms, and deeply flavorful Nigerian cuisine right to your compound or hall.',
    landmarkVenues: ['Shangisha', 'Magodo GRA Phase 2', 'CMD Road Axis', 'Isheri Axis'],
    recommendedPackage: {
      name: 'Magodo Residence & Hall Premium',
      tier: 'Premium',
      highlight: 'Smoky Jollof, Ofada & Designer Stew, Pounded Yam & Egusi, plus live puff-puff station.',
    },
    logisticsNote:
      'Pre-arranged Magodo estate access codes and compact, clean prep stations designed for residential compounds.',
    localFaq: {
      question: 'Can you cater a weekend naming ceremony or housewarming in Magodo Phase 2?',
      answer:
        'Yes! Residential celebrations in Magodo are one of our most popular bookings, complete with full setup and post-event kitchen wipe-down.',
    },
    testimonial: {
      quote: 'Everyone at our Shangisha housewarming took extra packs home. The Ofada sauce was unreal.',
      author: 'Mr. & Mrs. Adeyemi',
      eventType: 'Housewarming, Magodo Phase 2',
    },
    coordinates: { lat: 6.6186, lng: 3.3822 },
  },
  {
    slug: 'omole',
    name: 'Omole',
    cluster: 'Mainland Prime & Owambe',
    heroHeadline: 'Polished Family & Milestone Catering in Omole Phase 1 & 2.',
    seoTitle: 'Party & Event Catering in Omole Lagos | Chop Express',
    seoDescription:
      'Premium Item 7 catering, small chops, and full party food management for Omole Phase 1 and Phase 2, Ikeja, Lagos.',
    localIntro:
      'Known for serene residential estates and warm family gatherings, Omole Phase 1 & 2 hosts value reliability above all else. Chop Express delivers exact guest counts, consistent taste-bud alignment, and courteous servers who treat your guests like family.',
    landmarkVenues: ['Omole Phase 1', 'Omole Phase 2', 'Ojodu Axis', 'Agidingbi Axis'],
    recommendedPackage: {
      name: 'Omole Signature Family Buffet',
      tier: 'Premium',
      highlight: 'Jollof & Coconut Rice, Efo Riro & Amala, Peppered Chicken, and Small Chops platters.',
    },
    logisticsNote:
      'Swift Mainland dispatch via Agidingbi/Isheri road guarantees hot food delivery with zero traffic-induced delays.',
    localFaq: {
      question: 'How far in advance should we book for an Omole weekend event?',
      answer:
        'We recommend booking 2–4 weeks ahead for peak weekends, though we also accommodate urgent 72-hour express bookings when slots are open.',
    },
    testimonial: {
      quote: 'Zero stress from start to finish. Our guests in Omole Phase 1 are still talking about the Coconut Rice.',
      author: 'Sade O.',
      eventType: '50th Birthday, Omole Phase 1',
    },
    coordinates: { lat: 6.6324, lng: 3.3568 },
  },
  {
    slug: 'ogba',
    name: 'Ogba',
    cluster: 'Mainland Prime & Owambe',
    heroHeadline: 'Bold Flavors & Reliable Event Catering in Ogba.',
    seoTitle: 'Event & Party Catering in Ogba Lagos | Chop Express',
    seoDescription:
      'Affordable, high-quality Nigerian party catering, Item 7 packs, and Owambe food management in Ogba and Excellence Hotel axis, Lagos.',
    localIntro:
      'From grand receptions around the Excellence Hotel axis to lively family introductions across Ogba, Chop Express brings unmistakable party-Jollof aroma and disciplined serving teams so you can enjoy your own celebration.',
    landmarkVenues: ['Excellence Hotel Axis', 'Ijaiye Road', 'Wempco Road', 'Yaya Abatan'],
    recommendedPackage: {
      name: 'Ogba Classic Owambe Item 7',
      tier: 'Classic',
      highlight: 'Smoky Party Jollof, Fried Rice, Moi-Moi, Peppered Beef/Chicken, and Small Chops.',
    },
    logisticsNote:
      'Fast local dispatch across Wempco and Ijaiye Road ensures early arrival and seamless hall kitchen takeover.',
    localFaq: {
      question: 'Can we mix traditional swallow dishes with Jollof rice in one Ogba package?',
      answer:
        'Yes. Our tiered Item 7 packages let you combine Rice classics with an Amala, Semovita, or Pounded Yam station effortlessly.',
    },
    testimonial: {
      quote: 'Generous portions, hot food, and polite servers. Easily the best caterer we have used in Ogba.',
      author: 'Femi T.',
      eventType: 'Traditional Engagement, Ogba',
    },
    coordinates: { lat: 6.6311, lng: 3.3364 },
  },
  {
    slug: 'surulere',
    name: 'Surulere',
    cluster: 'Mainland Prime & Owambe',
    heroHeadline: 'Unmatched Owambe Energy & Item 7 Mastery in Surulere.',
    seoTitle: 'Party & Wedding Catering in Surulere Lagos | Chop Express',
    seoDescription:
      'The Item 7 OG in Surulere! Full party food management, smoky Jollof, Amala stations, and live small chops for Bode Thomas, Adeniran Ogunsanya, and National Stadium axis.',
    localIntro:
      'Surulere knows good food—you cannot fake smoky Jollof or proper Abula in Surulere. Chop Express matches Surulere’s legendary party culture with bold, taste-bud aligned recipes and high-speed serving teams built for packed weekend halls.',
    landmarkVenues: ['Bode Thomas', 'Adeniran Ogunsanya', 'National Stadium Axis', 'Aguda & Shitta'],
    recommendedPackage: {
      name: 'Surulere Certified Owambe OG',
      tier: 'Premium',
      highlight: 'Firewood-style Smoky Jollof, Hot Amala & Gbegiri/Ewedu, Asun station, and Item 7 takeaway packs.',
    },
    logisticsNote:
      'Experienced with Surulere’s busy weekend hall corridors, arriving early to lock down kitchen space and hot-serving stations.',
    localFaq: {
      question: 'Do you provide Item 7 takeaway packs for guests to carry home in Surulere?',
      answer:
        'Yes. We offer branded, leak-proof Item 7 takeaway packs alongside dine-in buffet service so nobody leaves empty-handed.',
    },
    testimonial: {
      quote: 'Surulere people are tough food critics, and Chop Express passed with 100%. The Amala was piping hot!',
      author: 'Kemi & Wale',
      eventType: 'Wedding Reception, Surulere',
    },
    coordinates: { lat: 6.4972, lng: 3.3566 },
  },
  {
    slug: 'yaba',
    name: 'Yaba',
    cluster: 'Mainland Prime & Owambe',
    heroHeadline: 'Tech Launches, Campus Galas & Party Catering in Yaba.',
    seoTitle: 'Event & Corporate Catering in Yaba Lagos | Chop Express',
    seoDescription:
      'Modern event catering for tech hubs, convocation parties, and weddings in Yaba, Herbert Macaulay, and UNILAG axis, Lagos.',
    localIntro:
      'From vibrant tech-hub product launches along Herbert Macaulay to joyful UNILAG convocation parties and church weddings, Yaba blends youthful energy with classic Lagos tradition. Chop Express delivers Instagram-worthy small chops boxes and bold Item 7 menus on time.',
    landmarkVenues: ['Herbert Macaulay Way', 'UNILAG Axis', 'Sabo Yaba', 'Alagomeji'],
    recommendedPackage: {
      name: 'Yaba Tech & Celebration Pack',
      tier: 'Classic',
      highlight: 'Gourmet Small Chops boxes, Smoky Jollof bowls, Grilled Wings, and Zobo/Chapman dispensers.',
    },
    logisticsNote:
      'Agile delivery vans built for Yaba’s fast-paced corporate offices, co-working spaces, and campus venues.',
    localFaq: {
      question: 'Do you cater startup demo days and office lunches in Yaba?',
      answer:
        'Yes! Our individually packed Executive Item 7 boxes and small-chops platters are built specifically for Yaba tech teams and events.',
    },
    testimonial: {
      quote: 'Booked Chop Express for our product launch in Yaba. The packaging looked super premium and the food vanished in minutes.',
      author: 'Tobi M.',
      eventType: 'Tech Product Launch, Yaba',
    },
    coordinates: { lat: 6.5095, lng: 3.3711 },
  },
  {
    slug: 'gbagada',
    name: 'Gbagada',
    cluster: 'Mainland Prime & Owambe',
    heroHeadline: 'Stress-Free Estate & Hall Catering in Gbagada.',
    seoTitle: 'Event & Party Catering in Gbagada Lagos | Chop Express',
    seoDescription:
      'Reliable party catering, Item 7 packages, and live grilling stations for Gbagada Phase 1, Phase 2, and Medina Estate, Lagos.',
    localIntro:
      'Whether it is a Sunday thanksgiving in Gbagada Phase 2 or a wedding reception near the Expressway, Chop Express brings calm, organized food management so you can mingle with your guests while we handle every plate and side dish.',
    landmarkVenues: ['Gbagada Phase 1 & 2', 'Medina Estate', 'Atunrase Estate', 'Ifako-Gbagada'],
    recommendedPackage: {
      name: 'Gbagada Complete Party Package',
      tier: 'Premium',
      highlight: 'Jollof & Fried Rice, Efo Riro & Swallow, Live Small Chops, and full serving crew.',
    },
    logisticsNote:
      'Direct Third Mainland / Oworonshoki corridor access allows punctual morning and afternoon setups across all Gbagada phases.',
    localFaq: {
      question: 'Can you set up a live small chops and grill stand inside a Gbagada residential compound?',
      answer:
        'Yes. Our compact outdoor stations fit neatly into estate compounds while keeping smoke and mess strictly controlled.',
    },
    testimonial: {
      quote: 'Super organized team. They set up in our Gbagada Phase 2 compound, served 200 guests smoothly, and left the place spotless.',
      author: 'Pastor & Mrs. Ogunleye',
      eventType: 'Anniversary Thanksgiving, Gbagada',
    },
    coordinates: { lat: 6.5569, lng: 3.3869 },
  },

  // ==========================================
  // 3. WEST & COMMERCIAL MAINLAND (6 AREAS)
  // ==========================================
  {
    slug: 'festac-town',
    name: 'Festac Town',
    cluster: 'West & Commercial Mainland',
    heroHeadline: 'Iconic Family & Milestone Event Catering in Festac Town.',
    seoTitle: 'Party & Wedding Catering in Festac Town Lagos | Chop Express',
    seoDescription:
      'Trusted Nigerian catering for weddings, traditional marriages, and burials in Festac Town (1st–7th Avenue), Lagos. Hot Item 7 and rich soups.',
    localIntro:
      'Festac Town is built on grand family reunions, colorful traditional marriages, and legendary hospitality. Chop Express honors that tradition with abundant portions, rich Ofe Nsala, Egusi, and Smoky Jollof served hot from 1st Avenue to 7th Avenue.',
    landmarkVenues: ['1st–7th Avenue', 'Golden Tulip Axis', '23 Road', 'Festival Mall Axis'],
    recommendedPackage: {
      name: 'Festac Royal Traditional & Item 7',
      tier: 'Premium',
      highlight: 'Ofe Nsala / Egusi & Pounded Yam, Smoky Party Jollof, Peppered Goat Meat, and Small Chops.',
    },
    logisticsNote:
      'Timed dispatch via the Mile 2 / Festac Link Bridge corridor with heavy-duty thermal carriers to beat Badagry Expressway traffic.',
    localFaq: {
      question: 'Do you prepare authentic Eastern Nigerian soups alongside classic Lagos Item 7 in Festac?',
      answer:
        'Yes! Our chefs excel at Ofe Nsala, Oha, Egusi, and Bitterleaf soup alongside our signature Smoky Jollof and Amala.',
    },
    testimonial: {
      quote: 'Our traditional marriage on 23 Road had 600 guests and the Ofe Nsala + Jollof combo blew everyone away.',
      author: 'Chukwudi & Ada',
      eventType: 'Traditional Marriage, Festac Town',
    },
    coordinates: { lat: 6.4664, lng: 3.2835 },
  },
  {
    slug: 'amuwo-odofin',
    name: 'Amuwo Odofin',
    cluster: 'West & Commercial Mainland',
    heroHeadline: 'Full-Service Event Catering in Amuwo Odofin.',
    seoTitle: 'Event Catering in Amuwo Odofin Lagos | Chop Express',
    seoDescription:
      'Book Chop Express for weddings, corporate events, and family parties in Amuwo Odofin and Mile 2, Lagos. Dependable Item 7 and side dishes.',
    localIntro:
      'From spacious halls in Amuwo Odofin GRA to lively weekend receptions near Apple Junction, Chop Express delivers crisp logistics, deliciously seasoned Nigerian dishes, and attentive servers who keep every table satisfied.',
    landmarkVenues: ['Amuwo Odofin GRA', 'Apple Junction', 'Lakeview Estate', 'Raj Rasaki Estate'],
    recommendedPackage: {
      name: 'Amuwo Classic Hall Buffet',
      tier: 'Classic',
      highlight: 'Party Jollof, Fried Rice, Choice of 2 Traditional Soups, Grilled Chicken, and Small Chops.',
    },
    logisticsNote:
      'Early staging protocols ensure our kitchen crew is fully set up in Amuwo Odofin halls well before the MC opens the floor.',
    localFaq: {
      question: 'Can we book Chop Express for both a Friday engagement and Saturday reception in Amuwo Odofin?',
      answer:
        'Yes. We offer discounted multi-day weekend bundles for couples hosting both traditional and white wedding events.',
    },
    testimonial: {
      quote: 'Punctual, tasty, and zero drama. Our Amuwo Odofin GRA reception was a massive success.',
      author: 'Mrs. Ibe',
      eventType: 'Wedding Reception, Amuwo Odofin',
    },
    coordinates: { lat: 6.4728, lng: 3.3105 },
  },
  {
    slug: 'isolo',
    name: 'Isolo',
    cluster: 'West & Commercial Mainland',
    heroHeadline: 'Reliable Party & Estate Catering in Isolo & Okota.',
    seoTitle: 'Event & Party Catering in Isolo & Okota Lagos | Chop Express',
    seoDescription:
      'High-tier Nigerian party catering, Item 7 packs, and live small chops in Isolo, Okota, and Ajao Estate, Lagos.',
    localIntro:
      'Serving Ire-Akari Estate, Okota, and Ajao Estate, Chop Express brings premium catering standards to Isolo without the inflated Island markup. Expect piping hot meals, rich local flavors, and a service team that runs like a well-oiled machine.',
    landmarkVenues: ['Ire-Akari Estate', 'Okota Road', 'Ajao Estate', 'Ago Palace Way'],
    recommendedPackage: {
      name: 'Isolo Complete Item 7 & Sides',
      tier: 'Classic',
      highlight: 'Smoky Jollof, Fried Rice, Peppered Turkey, Moi-Moi, and fresh Small Chops trays.',
    },
    logisticsNote:
      'Well-versed in Ago Palace Way and Airport Road routes to guarantee timely arrival for morning and afternoon events.',
    localFaq: {
      question: 'Do you cover Ajao Estate and Ago Palace Way under your Isolo service?',
      answer:
        'Yes. Ajao Estate, Okota, Ire-Akari, and Ago Palace Way are all fully covered by our Isolo dispatch team.',
    },
    testimonial: {
      quote: 'The food arrived hot in Ajao Estate and the servers handled our 300 guests with smiles all day.',
      author: 'Obinna K.',
      eventType: 'Child Dedication, Isolo',
    },
    coordinates: { lat: 6.5364, lng: 3.3212 },
  },
  {
    slug: 'oshodi',
    name: 'Oshodi',
    cluster: 'West & Commercial Mainland',
    heroHeadline: 'Fast, High-Capacity Event & Corporate Catering in Oshodi.',
    seoTitle: 'Event & Bulk Catering in Oshodi Lagos | Chop Express',
    seoDescription:
      'Dependable bulk catering, corporate lunch packs, and party Item 7 delivery in Oshodi, Mafoluku, and Shogunle, Lagos.',
    localIntro:
      'At the commercial nexus of Lagos, Oshodi events and corporate offices need food delivered with military precision. Chop Express supplies high-capacity Item 7 packs, church anniversary feasts, and corporate lunches with zero excuses.',
    landmarkVenues: ['Mafoluku', 'Shogunle', 'Oshodi-Apapa Axis', 'Bolade'],
    recommendedPackage: {
      name: 'Oshodi Bulk & Corporate Item 7',
      tier: 'Classic',
      highlight: 'Individually packed hot Item 7 meals, small chops boxes, and optional buffet setup.',
    },
    logisticsNote:
      'Central access via Agege Motor Road and Apapa-Oshodi Expressway ensures rapid dispatch and on-time drop-offs.',
    localFaq: {
      question: 'Can you deliver 500+ packed Item 7 meals for a corporate or church event in Oshodi?',
      answer:
        'Yes. Our commercial kitchen is built for high-volume packed meals that stay hot and neat in transit.',
    },
    testimonial: {
      quote: 'We ordered 400 packed meals for our company town hall near Mafoluku—every pack was hot and generously portioned.',
      author: 'Sola A.',
      eventType: 'Corporate Town Hall, Oshodi',
    },
    coordinates: { lat: 6.5568, lng: 3.3489 },
  },
  {
    slug: 'egbeda',
    name: 'Egbeda',
    cluster: 'West & Commercial Mainland',
    heroHeadline: 'Vibrant Owambe & Family Catering in Egbeda.',
    seoTitle: 'Party & Wedding Catering in Egbeda Lagos | Chop Express',
    seoDescription:
      'Book Chop Express for weddings, birthdays, and burials in Egbeda, Gowon Estate, and Akowonjo, Lagos. Authentic smoky Jollof and full food service.',
    localIntro:
      'From Gowon Estate compounds to bustling event centers along Akowonjo Road, Egbeda knows how to celebrate big. Chop Express brings bold Nigerian seasoning, generous meat portions, and disciplined serving staff to make your Egbeda event unforgettable.',
    landmarkVenues: ['Gowon Estate', 'Akowonjo Road', 'Shasha Axis', 'Egbeda Bus Stop Axis'],
    recommendedPackage: {
      name: 'Egbeda Grand Owambe Feast',
      tier: 'Classic',
      highlight: 'Smoky Jollof, Amala & Ewedu/Gbegiri, Peppered Beef, and Small Chops platters.',
    },
    logisticsNote:
      'Dedicated Alimosho-Egbeda dispatch team familiar with Gowon Estate and Akowonjo routes for early hall setup.',
    localFaq: {
      question: 'Do you cater outdoor canopy parties inside Gowon Estate?',
      answer:
        'Yes. We bring self-contained chafing warmers, serving tables, and experienced staff for both indoor halls and outdoor canopy setups.',
    },
    testimonial: {
      quote: 'My mum’s 60th in Gowon Estate was talked about for weeks. The Jollof and peppered beef were top tier.',
      author: 'Bolanle D.',
      eventType: '60th Birthday, Egbeda',
    },
    coordinates: { lat: 6.5944, lng: 3.2925 },
  },
  {
    slug: 'idimu',
    name: 'Idimu',
    cluster: 'West & Commercial Mainland',
    heroHeadline: 'Dependable Celebration & Hall Catering in Idimu.',
    seoTitle: 'Event & Party Catering in Idimu Lagos | Chop Express',
    seoDescription:
      'Affordable luxury Item 7 catering and full party food management in Idimu, Ikotun, and Ejigbo axis, Lagos.',
    localIntro:
      'Hosting a wedding, burial reception, or church harvest in Idimu? Chop Express eliminates the stress of managing local cooks and market runs—delivering consistent, hygienic, taste-bud aligned meals straight to your venue.',
    landmarkVenues: ['Idimu Road', 'Council Axis', 'Isheri-Olofin Axis', 'Ejigbo Link'],
    recommendedPackage: {
      name: 'Idimu Family Celebration Pack',
      tier: 'Classic',
      highlight: 'Party Jollof & Fried Rice, Traditional Soup & Swallow, Small Chops, and serving crew.',
    },
    logisticsNote:
      'Early-morning dispatch ensures our team beats Alimosho weekend traffic and sets up calmly before your guests arrive.',
    localFaq: {
      question: 'Can we adjust the menu to fit a specific per-guest budget in Idimu?',
      answer:
        'Yes. Use our Instant Quote Estimator to select Classic, Premium, or VVIP tiers tailored to your guest count and budget.',
    },
    testimonial: {
      quote: 'No excuses, no late arrival, and the food tasted incredible. Chop Express really delivered for our family in Idimu.',
      author: 'Deaconess Adebayo',
      eventType: 'Burial Reception, Idimu',
    },
    coordinates: { lat: 6.5835, lng: 3.2711 },
  },

  // ==========================================
  // 4. NORTH & EMERGING GROWTH (4 AREAS)
  // ==========================================
  {
    slug: 'agege',
    name: 'Agege',
    cluster: 'North & Emerging Growth',
    heroHeadline: 'Authentic Party Jollof & Full Event Catering in Agege.',
    seoTitle: 'Party & Event Catering in Agege Lagos | Chop Express',
    seoDescription:
      'Top-tier Nigerian party catering, Item 7 packs, and Owambe food management in Agege, Pen Cinema, and Abule Egba axis, Lagos.',
    localIntro:
      'Agege is pure Lagos authenticity—big hearts, big guest lists, and zero tolerance for bland food. Chop Express brings our signature smoky Jollof, hot Amala stations, and sharp, uniformed servers right to Pen Cinema, Oko-Oba, and Dopemu venues.',
    landmarkVenues: ['Pen Cinema Axis', 'Oko-Oba', 'Dopemu', 'Agege Stadium Axis'],
    recommendedPackage: {
      name: 'Agege Certified Item 7 & Swallow',
      tier: 'Classic',
      highlight: 'High-volume Smoky Jollof, Hot Amala & Abula, Fried Rice, and generous protein cuts.',
    },
    logisticsNote:
      'Rapid local Mainland staging around Pen Cinema and Oko-Oba ensures fresh-off-the-fire delivery for any guest size.',
    localFaq: {
      question: 'Do you also cover Abule Egba and Oko-Oba from your Agege hub?',
      answer:
        'Yes! Pen Cinema, Oko-Oba, Dopemu, and Abule Egba are all served seamlessly by our North Mainland crew.',
    },
    testimonial: {
      quote: 'Our 500-guest reception in Oko-Oba went smoothly. Every elder praised the Amala and the youths loved the small chops.',
      author: 'Ibrahim S.',
      eventType: 'Nikkah Reception, Agege',
    },
    coordinates: { lat: 6.6154, lng: 3.3238 },
  },
  {
    slug: 'ojodu-berger',
    name: 'Ojodu Berger',
    cluster: 'North & Emerging Growth',
    heroHeadline: 'Seamless Gateway Event Catering in Ojodu Berger.',
    seoTitle: 'Event & Party Catering in Ojodu Berger Lagos | Chop Express',
    seoDescription:
      'Book Chop Express for weddings, church events, and corporate gatherings in Ojodu Berger, River Valley Estate, and Isheri, Lagos.',
    localIntro:
      'As the northern gateway into Lagos, Ojodu Berger hosts guests traveling in from across Lagos and Ogun State. Chop Express ensures your hospitality makes an immediate impression with hot Item 7, crisp small chops, and flawless timing.',
    landmarkVenues: ['River Valley Estate', 'Ojodu Abiodun', 'Berger Bus Stop Axis', 'Omole-Ojodu Link'],
    recommendedPackage: {
      name: 'Ojodu Gateway Premium Buffet',
      tier: 'Premium',
      highlight: 'Jollof & Coconut Rice, Efo Riro & Pounded Yam, Live Small Chops, and uniformed servers.',
    },
    logisticsNote:
      'Strategic Lagos-Ibadan Expressway corridor access allows smooth, on-time arrival for both River Valley Estate and hall venues.',
    localFaq: {
      question: 'Do you cater events just across the Berger border like OPIC or Isheri North?',
      answer:
        'Yes. Our Ojodu Berger team easily covers River Valley Estate, Isheri North, and the immediate OPIC axis.',
    },
    testimonial: {
      quote: 'Guests came from Ibadan and Lekki to our Ojodu wedding, and everyone agreed the food was the star of the day.',
      author: 'Tunde & Grace',
      eventType: 'Wedding Reception, Ojodu Berger',
    },
    coordinates: { lat: 6.6472, lng: 3.3756 },
  },
  {
    slug: 'ikorodu',
    name: 'Ikorodu',
    cluster: 'North & Emerging Growth',
    heroHeadline: 'Grand-Scale Owambe & Family Catering in Ikorodu.',
    seoTitle: 'Event & Wedding Catering in Ikorodu Lagos | Chop Express',
    seoDescription:
      'Premium Nigerian party catering, Item 7 packs, and full food affairs management in Ikorodu GRA, Agric, and Igbogbo, Lagos.',
    localIntro:
      'Ikorodu celebrations are famous for their grandeur and warm community spirit. Chop Express brings Island-grade presentation and rock-solid food management to Ikorodu GRA, Agric, and Igbogbo—so your grand event runs without a single kitchen hiccup.',
    landmarkVenues: ['Ikorodu GRA', 'Agric Axis', 'Igbogbo Road', 'Ebute Ikorodu'],
    recommendedPackage: {
      name: 'Ikorodu Grand Hall & Cooler Combo',
      tier: 'Classic',
      highlight: 'High-volume Party Jollof, Traditional Swallow Bar, Grilled Chicken, and Item 7 takeaway packs.',
    },
    logisticsNote:
      'Early-morning dispatch along Ikorodu Road with industrial thermal warmers guarantees piping hot food for 100 to 2,000+ guests.',
    localFaq: {
      question: 'Can Chop Express handle very large 1,000+ guest burials or weddings in Ikorodu?',
      answer:
        'Yes. We specialize in large-scale party food management with structured serving waves so every canopy and table is served fast.',
    },
    testimonial: {
      quote: 'We wanted Lagos-Island quality catering in Ikorodu GRA without the stress, and Chop Express nailed it.',
      author: 'Otunba A. Adewale',
      eventType: 'Chieftaincy Reception, Ikorodu',
    },
    coordinates: { lat: 6.6194, lng: 3.5105 },
  },
  {
    slug: 'epe',
    name: 'Epe',
    cluster: 'North & Emerging Growth',
    heroHeadline: 'Destination Resort & Milestone Catering in Epe.',
    seoTitle: 'Event & Resort Catering in Epe Lagos | Chop Express',
    seoDescription:
      'Bespoke destination catering, fresh seafood grills, and full Item 7 management for resorts, retreats, and weddings in Epe, Lagos.',
    localIntro:
      'With Epe’s booming eco-resorts, waterfront getaways, and grand family ceremonies, destination catering requires serious planning. Chop Express brings self-sufficient mobile kitchen setups, fresh grill stations, and full Nigerian buffets straight to Epe.',
    landmarkVenues: ['Epe Resort Axis', 'Poka', 'Itoikin Road', 'Epe Waterfront'],
    recommendedPackage: {
      name: 'Epe Destination & Grill Experience',
      tier: 'Premium',
      highlight: 'Live Grilled Fish & Asun station, Smoky Party Jollof, Small Chops, and full resort-ready staff.',
    },
    logisticsNote:
      'Dedicated destination-event logistics with on-site warming and grilling equipment for full-day retreats and weekend ceremonies.',
    localFaq: {
      question: 'Do you cater multi-day corporate retreats or destination birthdays at Epe resorts?',
      answer:
        'Yes. We can manage single-day celebration feasts or multi-meal weekend retreat catering in Epe.',
    },
    testimonial: {
      quote: 'Our team retreat at an Epe resort had the best grilled fish and smoky Jollof. Worth every Naira.',
      author: 'Zainab B.',
      eventType: 'Corporate Retreat, Epe',
    },
    coordinates: { lat: 6.5841, lng: 3.9834 },
  },
];

export const LOCATION_CLUSTERS: LocationCluster[] = [
  'Island Luxury & Corporate',
  'Mainland Prime & Owambe',
  'West & Commercial Mainland',
  'North & Emerging Growth',
];

export function getLocationBySlug(slug: string): LagosLocation | undefined {
  return LAGOS_LOCATIONS.find((loc) => loc.slug === slug.toLowerCase());
}

export function getLocationsByCluster(cluster: LocationCluster): LagosLocation[] {
  return LAGOS_LOCATIONS.filter((loc) => loc.cluster === cluster);
}

export function resolveHubDesignSystem(
  loc: Pick<LagosLocation, 'designSystem' | 'cluster'>
): HubDesignSystemKey {
  if (loc.designSystem) return loc.designSystem;
  switch (loc.cluster) {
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
