import { IMAGE_ASSETS } from '../config/brand';

/**
 * Bookable tours, taken from the previous booking site (tour names, durations,
 * operating days and prices) and the "Authentic Safaris with Local Guides"
 * brief. Prices are in US dollars, converted from the old site's euro prices
 * at €1 = $1.156 (11 Dec 2026) and rounded to the nearest $5. Confirm them
 * before relying on them, and update this file when they change.
 */

export type TourCategory =
  | 'Zambezi National Park Safaris'
  | 'Victoria Falls & Town'
  | 'River & Sky'
  | 'Wildlife Encounters'
  | 'Chobe & Botswana'
  | 'Hwange & Beyond'
  | 'Airport & Border Transfers';

export const TOUR_CATEGORIES: TourCategory[] = [
  'Zambezi National Park Safaris',
  'Victoria Falls & Town',
  'River & Sky',
  'Chobe & Botswana',
  'Hwange & Beyond',
  'Wildlife Encounters',
  'Airport & Border Transfers',
];

export interface Tour {
  slug: string;
  name: string;
  category: TourCategory;
  /** e.g. "3 hours", "Full day". Null when the old site did not state it. */
  duration: string | null;
  /** e.g. "Daily", "Tuesdays & Fridays". Null when not stated. */
  days: string | null;
  /** Price in US dollars. Null = price on request. */
  priceUsd: number | null;
  summary: string;
  /** One of the signature experiences named in the company brief. */
  signature?: boolean;
  /** Not currently scheduled; still enquirable. */
  onRequest?: boolean;
  image: string;
  imageAlt: string;
}

const SAFARI = { image: IMAGE_ASSETS.safariWildlife, imageAlt: 'Elephants in Zambezi National Park' };
const FALLS = { image: IMAGE_ASSETS.rainforestWalk, imageAlt: 'Rainforest path beside Victoria Falls' };
const RIVER = { image: IMAGE_ASSETS.zambeziCruise, imageAlt: 'Boat on the Upper Zambezi at sunset' };
const HELI = { image: IMAGE_ASSETS.helicopterFlight, imageAlt: 'Helicopter above the spray of Victoria Falls' };
const CHOBE = { image: IMAGE_ASSETS.safariCamp, imageAlt: 'Safari camp in Botswana' };
const VILLAGE = { image: IMAGE_ASSETS.culturalVillage, imageAlt: 'Rural homestead near Victoria Falls' };
const CAMP = { image: IMAGE_ASSETS.safariCamp, imageAlt: 'Safari camp in the bush' };
const TERRACE = { image: IMAGE_ASSETS.luxuryLodge, imageAlt: 'Terrace set for tea overlooking the river' };
const SUNDOWN = { image: IMAGE_ASSETS.zambeziCruise, imageAlt: 'Sunset over the water' };
const TRANSFER = { image: IMAGE_ASSETS.luxuryTransfer, imageAlt: 'Transfer vehicle in Victoria Falls' };

export const TOURS: Tour[] = [
  // ── Zambezi National Park Safaris ─────────────────────────────────────────
  {
    slug: 'safari-game-drive-zambezi-national-park',
    name: '4x4 Game Drive in Zambezi National Park',
    category: 'Zambezi National Park Safaris',
    duration: '3 hours',
    days: 'Daily',
    priceUsd: 110,
    summary: 'Our core safari: an open 4x4 game drive in Zambezi National Park with a local guide, minutes from town. Morning or afternoon.',
    signature: true,
    ...SAFARI,
  },
  {
    slug: 'moonlight-stargazing-safari',
    name: 'Moonlight & Stargazing Safari',
    category: 'Zambezi National Park Safaris',
    duration: '2 hours',
    days: 'Daily',
    priceUsd: 100,
    summary: 'Our signature night drive. The roof opens and the African sky becomes part of the safari.',
    signature: true,
    ...SAFARI,
  },
  {
    slug: 'sunset-safari-zambezi-national-park',
    name: '4x4 Sunset Safari in Zambezi National Park',
    category: 'Zambezi National Park Safaris',
    duration: '4 hours',
    days: 'Daily',
    priceUsd: 100,
    summary: 'An afternoon drive that runs into sunset, as the bush comes alive.',
    ...SAFARI,
  },
  {
    slug: 'sunset-safari-chamabondo',
    name: 'Sunset Safari in Chamabondo',
    category: 'Zambezi National Park Safaris',
    duration: '3 hours',
    days: 'Daily',
    priceUsd: 110,
    summary: 'A sunset game drive in the Chamabondo area of Zambezi National Park.',
    ...SAFARI,
  },
  {
    slug: 'braai-safari',
    name: 'Braai (BBQ) Safari',
    category: 'Zambezi National Park Safaris',
    duration: 'Full day',
    days: 'Daily',
    priceUsd: 155,
    summary: 'A game drive with a traditional Zimbabwean braai in the bush.',
    signature: true,
    ...CAMP,
  },
  {
    slug: 'high-tea-safari',
    name: 'High Tea Safari',
    category: 'Zambezi National Park Safaris',
    duration: '3 hours',
    days: 'Daily',
    priceUsd: 170,
    summary: 'A game drive with high tea served out in the wild.',
    signature: true,
    ...TERRACE,
  },
  {
    slug: 'gin-and-tonic-safari',
    name: 'Gin & Tonic Safari',
    category: 'Zambezi National Park Safaris',
    duration: null,
    days: null,
    priceUsd: null,
    summary: 'A game drive with a gin and tonic out in the bush. Ask us for times and rates.',
    signature: true,
    ...SUNDOWN,
  },
  {
    slug: 'vulture-safari-baobab-experience',
    name: 'Baobab & Vulture Experience',
    category: 'Zambezi National Park Safaris',
    duration: '4 hours',
    days: 'Daily',
    priceUsd: 110,
    summary: 'A 4x4 safari combining vulture viewing with a visit to the giant baobabs.',
    signature: true,
    ...SAFARI,
  },
  {
    slug: 'baobab-safari',
    name: 'Baobab Safari (Sunrise, Mid-morning or Sunset)',
    category: 'Zambezi National Park Safaris',
    duration: '2 hours',
    days: 'Daily',
    priceUsd: 100,
    summary: 'A short safari to the baobabs at the time of day you choose.',
    ...SAFARI,
  },
  {
    slug: 'off-the-beaten-path-safari-bush-walk',
    name: 'Off the Beaten Path: Safari & Bush Walk',
    category: 'Zambezi National Park Safaris',
    duration: '2 hours',
    days: 'Daily',
    priceUsd: 100,
    summary: 'Off-the-beaten-track routes in Zambezi National Park, combining a game drive with time on foot. Guided in English, German, French or Spanish.',
    ...SAFARI,
  },
  {
    slug: 'sunrise-to-moonlight-safari',
    name: 'Sunrise to Moonlight Safari',
    category: 'Zambezi National Park Safaris',
    duration: '15 hours',
    days: 'Daily',
    priceUsd: 260,
    summary: 'A full day in Zambezi National Park, from sunrise predator activity to a night drive under the stars.',
    ...SAFARI,
  },
  {
    slug: 'sunrise-to-moonlight-safari-premium',
    name: 'From Sunrise to Moonlight Safari (with extras)',
    category: 'Zambezi National Park Safaris',
    duration: '15 hours',
    days: 'Daily',
    priceUsd: 290,
    summary: 'Our full sunrise-to-night safari day with extra inclusions. Ask us what is included.',
    ...SAFARI,
  },
  {
    slug: 'dry-safari-game-drive',
    name: 'Dry Safari Game Drive',
    category: 'Zambezi National Park Safaris',
    duration: '3 hours',
    days: 'Daily',
    priceUsd: 65,
    summary: 'Our most affordable 3-hour game drive in Zambezi National Park.',
    ...SAFARI,
  },
  {
    slug: 'zimbho-special-game-drive',
    name: 'ZIMBHO Special Game Drive (AM/PM)',
    category: 'Zambezi National Park Safaris',
    duration: 'Varies',
    days: 'Daily',
    priceUsd: 70,
    summary: 'Local special: a morning or afternoon game drive at a reduced rate. Ask us whether you qualify.',
    ...SAFARI,
  },

  // ── Victoria Falls & Town ─────────────────────────────────────────────────
  {
    slug: 'guided-tour-of-victoria-falls',
    name: 'Guided Tour of Victoria Falls',
    category: 'Victoria Falls & Town',
    duration: 'Varies',
    days: 'Daily',
    priceUsd: 35,
    summary: 'A guided walk through the rainforest along the Falls, with a local guide who knows the best viewpoints.',
    ...FALLS,
  },
  {
    slug: 'walking-safari-falls-and-bridge',
    name: 'Walking Tour to the Falls & Victoria Falls Bridge',
    category: 'Victoria Falls & Town',
    duration: '1.5 hours',
    days: 'Daily',
    priceUsd: 35,
    summary: 'On foot to the historic Victoria Falls Bridge and views of the Falls.',
    ...FALLS,
  },
  {
    slug: 'walking-safari-victoria-falls-town',
    name: 'Walking Tour of Victoria Falls Town',
    category: 'Victoria Falls & Town',
    duration: '1¼ hours',
    days: 'Daily',
    priceUsd: 35,
    summary: 'A short guided walk around Victoria Falls town.',
    ...FALLS,
  },
  {
    slug: '4x4-town-safari-market-walk',
    name: '4x4 Guided Town Safari with Market Walk',
    category: 'Victoria Falls & Town',
    duration: null,
    days: 'Daily',
    priceUsd: 75,
    summary: 'See Victoria Falls town by 4x4, with guided walks through the local markets.',
    signature: true,
    ...FALLS,
  },
  {
    slug: 'monde-cultural-homestead-village-tour',
    name: 'Monde Cultural Homestead Village Tour',
    category: 'Victoria Falls & Town',
    duration: '3 hours',
    days: null,
    priceUsd: 50,
    summary: 'A non-profit visit to a homestead village in Monde, run with the local community.',
    ...VILLAGE,
  },

  // ── River & Sky ───────────────────────────────────────────────────────────
  {
    slug: 'standard-sunset-cruise-zambezi',
    name: 'Sunset Cruise on the Zambezi',
    category: 'River & Sky',
    duration: '2 hours',
    days: 'Daily',
    priceUsd: 75,
    summary: 'A two-hour sunset cruise on the Upper Zambezi above the Falls.',
    ...RIVER,
  },
  {
    slug: 'luxury-sunset-cruise-zambezi',
    name: 'Luxury Sunset Cruise on the Zambezi',
    category: 'River & Sky',
    duration: 'Varies',
    days: 'Daily',
    priceUsd: 105,
    summary: 'An upgraded version of our sunset cruise. Ask us what is included.',
    ...RIVER,
  },
  {
    slug: 'helicopter-flight-window-seat',
    name: 'Helicopter Flight over Victoria Falls (Window Seat Guaranteed)',
    category: 'River & Sky',
    duration: 'Varies',
    days: 'Daily',
    priceUsd: 220,
    summary: 'See the full width of the Falls and the gorges from the air, with a guaranteed window seat.',
    ...HELI,
  },

  // ── Chobe & Botswana ──────────────────────────────────────────────────────
  {
    slug: 'chobe-day-trip',
    name: 'Chobe Day Trip (Botswana)',
    category: 'Chobe & Botswana',
    duration: '11 hours',
    days: 'Daily',
    priceUsd: 200,
    summary: 'A small-group day trip from Victoria Falls across the border to Chobe National Park in Botswana.',
    ...CHOBE,
  },
  {
    slug: 'chobe-land-or-river-quadripoint',
    name: 'Chobe Land or River Safari + Quadripoint Tour',
    category: 'Chobe & Botswana',
    duration: '10 hours',
    days: 'Daily',
    priceUsd: 225,
    summary: 'Choose a Chobe game drive or river safari, then visit the Kazungula area, where four countries almost meet.',
    ...CHOBE,
  },
  {
    slug: 'chobe-extended-day-trip',
    name: 'Chobe Extended Day Trip',
    category: 'Chobe & Botswana',
    duration: '14½ hours',
    days: 'Daily',
    priceUsd: 320,
    summary: 'A longer day in Chobe for more time with the wildlife.',
    ...CHOBE,
  },
  {
    slug: 'chobe-express-land-or-river',
    name: 'Chobe Express: Land or River Safari',
    category: 'Chobe & Botswana',
    duration: '4 hours',
    days: 'Tuesdays & Fridays',
    priceUsd: 145,
    summary: 'A shorter Chobe safari by vehicle or boat.',
    ...CHOBE,
  },
  {
    slug: 'chobe-overnight-lodge',
    name: 'Chobe Overnight in a Lodge',
    category: 'Chobe & Botswana',
    duration: '2 days, 1 night',
    days: 'Daily',
    priceUsd: 640,
    summary: 'Two days of safari in Chobe with a night in a lodge.',
    ...CHOBE,
  },
  {
    slug: 'chobe-adventure-camping',
    name: 'Chobe Adventure Camping',
    category: 'Chobe & Botswana',
    duration: '2 days, 1 night',
    days: 'Daily',
    priceUsd: 455,
    summary: 'Two days in Chobe with a night under canvas in the bush.',
    ...CHOBE,
  },
  {
    slug: 'okavango-delta-mokoro-day-trip-maun',
    name: 'Okavango Delta Mokoro Day Trip from Maun',
    category: 'Chobe & Botswana',
    duration: '10 hours',
    days: null,
    priceUsd: 325,
    summary: 'A day in the Okavango Delta by mokoro (traditional dugout canoe), departing from Maun.',
    ...CHOBE,
  },
  {
    slug: 'okavango-delta-overnight-mokoro-camping',
    name: 'Overnight Okavango Delta Mokoro Safari & Wild Camping',
    category: 'Chobe & Botswana',
    duration: 'Overnight',
    days: null,
    priceUsd: 490,
    summary: 'Mokoro safari in the Okavango Delta with a night of wild camping. Currently on request.',
    onRequest: true,
    ...CHOBE,
  },

  // ── Hwange & Beyond ───────────────────────────────────────────────────────
  {
    slug: 'hwange-day-trip',
    name: 'Hwange National Park Day Trip',
    category: 'Hwange & Beyond',
    duration: 'Full day',
    days: 'Daily',
    priceUsd: 310,
    summary: "A day in Hwange, Zimbabwe's largest national park.",
    ...SAFARI,
  },
  {
    slug: 'hwange-multi-day-camping',
    name: 'Hwange Multi-day Safari & Camping',
    category: 'Hwange & Beyond',
    duration: 'Multi-day',
    days: null,
    priceUsd: null,
    summary: 'Several days of safari and camping in Hwange, planned around your dates.',
    ...SAFARI,
  },
  {
    slug: 'kasane-to-victoria-falls-day-trip',
    name: 'From Kasane: Victoria Falls Day Trip with 4x4 Safari',
    category: 'Hwange & Beyond',
    duration: '10 hours',
    days: null,
    priceUsd: 140,
    summary: 'Staying in Kasane? We bring you across to see the Falls and add a 4x4 safari in Victoria Falls.',
    ...FALLS,
  },

  // ── Wildlife Encounters ───────────────────────────────────────────────────
  {
    slug: 'rhino-trekking-mosi-oa-tunya',
    name: 'Rhino Trekking in Mosi-oa-Tunya National Park (Zambia)',
    category: 'Wildlife Encounters',
    duration: null,
    days: null,
    priceUsd: null,
    summary: 'A rare chance to track white rhinos on foot, with a professional guide and an armed ranger.',
    signature: true,
    ...SAFARI,
  },
  {
    slug: 'lion-and-cheetah-experience',
    name: 'Lion & Cheetah Experience',
    category: 'Wildlife Encounters',
    duration: null,
    days: null,
    priceUsd: 180,
    summary: 'Ask us for details of this experience.',
    ...SAFARI,
  },
  {
    slug: 'elephant-experience-victoria-falls',
    name: 'Elephant Experience in Victoria Falls',
    category: 'Wildlife Encounters',
    duration: null,
    days: null,
    priceUsd: 175,
    summary: 'Ask us for details of this experience.',
    ...SAFARI,
  },

  // ── Airport & Border Transfers ────────────────────────────────────────────
  {
    slug: 'airport-transfer-minivan',
    name: 'Victoria Falls Airport Transfer (Minivan)',
    category: 'Airport & Border Transfers',
    duration: '30 minutes',
    days: 'Daily',
    priceUsd: 20,
    summary: 'Transfer between Victoria Falls International Airport (VFA) and your accommodation.',
    ...TRANSFER,
  },
  {
    slug: 'minivan-transfer-kasane-kazungula',
    name: 'Transfer to Kasane / Kazungula (Minivan)',
    category: 'Airport & Border Transfers',
    duration: '1 hour',
    days: 'Daily',
    priceUsd: 50,
    summary: 'Road transfer between Victoria Falls and Kasane or the Kazungula border.',
    ...TRANSFER,
  },
];

export const SIGNATURE_TOURS = TOURS.filter((t) => t.signature);

export function formatTourPrice(tour: Pick<Tour, 'priceUsd' | 'onRequest'>): string {
  if (tour.priceUsd == null) return 'Price on request';
  return `US$${tour.priceUsd}`;
}

export function lowestPrice(category: TourCategory): number | null {
  const prices = TOURS.filter((t) => t.category === category && t.priceUsd != null).map(
    (t) => t.priceUsd as number,
  );
  return prices.length ? Math.min(...prices) : null;
}

export function tourPrice(slug: string): number | null {
  return TOURS.find((t) => t.slug === slug)?.priceUsd ?? null;
}
