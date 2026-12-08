import type { StaticImageData } from 'next/image';

import heroJollofImg from '@/src/assets/images/hero_jollof_feast_1796757513711.jpg';
import smallChopsImg from '@/src/assets/images/small_chops_live_station_1796757514321.jpg';
import asunGrillImg from '@/src/assets/images/asun_suya_grill_1796757515149.jpg';
import corporateBoxImg from '@/src/assets/images/corporate_item7_box_1796757515387.jpg';
import traditionalSwallowImg from '@/src/assets/images/traditional_swallow_feast_1796757516222.jpg';
import owambeHospitalityImg from '@/src/assets/images/lagos_owambe_hospitality_1796757516261.jpg';

export type CulinaryImageKey =
  | 'heroJollof'
  | 'smallChops'
  | 'asunGrill'
  | 'corporateBox'
  | 'traditionalSwallow'
  | 'owambeHospitality';

export const CULINARY_IMAGES: Record<
  CulinaryImageKey,
  {
    src: StaticImageData;
    alt: string;
    caption: string;
  }
> = {
  heroJollof: {
    src: heroJollofImg,
    alt: 'Steaming Nigerian Smoky Party Jollof rice with caramelized fried plantain dodo and charred beef suya skewers in a cast-iron and brass vessel',
    caption: 'Smoky Party Jollof · Cast-Iron & Brass Service',
  },
  smallChops: {
    src: smallChopsImg,
    alt: 'Freshly fried Nigerian puff-puff, crispy samosas, spring rolls, and peppered gizzard skewers plated on brushed brass trays',
    caption: 'Live Small Chops Bar · Fried Fresh On-Site',
  },
  asunGrill: {
    src: asunGrillImg,
    alt: 'Sizzling spicy Nigerian Asun peppered goat meat and smoky beef suya garnished with red onion rings and scent leaf on cast iron',
    caption: 'Asun & Suya Charcoal Station · Scent-Leaf Finish',
  },
  corporateBox: {
    src: corporateBoxImg,
    alt: 'Matte charcoal and gold-accented executive Item 7 catering bento box with Jollof rice, grilled chicken, plantain, and moi-moi',
    caption: 'Executive Item 7 Box · Sealed Corporate SLA',
  },
  traditionalSwallow: {
    src: traditionalSwallowImg,
    alt: 'Rich green Efo Riro and golden Egusi soup with braised meats and smooth pounded yam in handcrafted ceramic bowls',
    caption: 'Traditional Soups & Swallow · Regional Mastery',
  },
  owambeHospitality: {
    src: owambeHospitalityImg,
    alt: 'Uniformed Nigerian catering servers plating hot food from brushed-brass chafing vessels inside an upscale Lagos reception hall',
    caption: 'Full Party Food Management · Uniformed Lagos Crew',
  },
};
