import { IMAGE_ASSETS } from '../config/brand';

/**
 * Bookable activities, combos and day packages, matching the 2027 price list
 * brochure, plus our US$10 margin on every price. Prices are in US dollars; national park,
 * government fees and fuel surcharges are shown separately where they apply.
 * Keep this file and the brochure in step when prices change.
 */

export type TourCategory =
  | 'Bridge Adventures'
  | 'On the Water'
  | 'Helicopter Flights'
  | 'Zambezi Cruises'
  | 'Safari & Wildlife'
  | 'Tours & Culture'
  | 'More to Do'
  | 'Transfers';

export const TOUR_CATEGORIES: TourCategory[] = [
  'Bridge Adventures',
  'On the Water',
  'Helicopter Flights',
  'Zambezi Cruises',
  'Safari & Wildlife',
  'Tours & Culture',
  'More to Do',
  'Transfers',
];

export interface Tour {
  slug: string;
  name: string;
  category: TourCategory;
  /** e.g. "12–13 minutes". Null when the price list does not state it. */
  duration: string | null;
  /** e.g. "Daily". Null when not stated. */
  days: string | null;
  /** Price in US dollars. Null = price on request. */
  priceUsd: number | null;
  /** Previous price, shown struck through when there is a saving. */
  wasUsd?: number;
  /** Words around the price: "from", "one way", "return". */
  priceNote?: 'from' | 'one way' | 'return';
  /** Fees payable on top, e.g. park fees at check-in. */
  fees?: string;
  summary: string;
  /** Featured on the home page. */
  signature?: boolean;
  /** Not currently scheduled; still enquirable. */
  onRequest?: boolean;
  image: string;
  imageAlt: string;
}

const RAPIDS = { image: IMAGE_ASSETS.whiteWaterRafting, imageAlt: 'Rafting through the rapids of the Zambezi' };
const HELI = { image: IMAGE_ASSETS.helicopterFlight, imageAlt: 'Helicopter above the spray of Victoria Falls' };
const RIVER = { image: IMAGE_ASSETS.zambeziCruise, imageAlt: 'Cruise boat on the Upper Zambezi at sunset' };
const SAFARI = { image: IMAGE_ASSETS.safariWildlife, imageAlt: 'Elephants in the bush near Victoria Falls' };
const DRIVE = { image: IMAGE_ASSETS.luxuryTransfer, imageAlt: 'Open safari vehicle on a game drive' };
const RAINFOREST = { image: IMAGE_ASSETS.rainforestWalk, imageAlt: 'Rainforest path beside Victoria Falls' };
const VILLAGE = { image: IMAGE_ASSETS.culturalVillage, imageAlt: 'Traditional homestead near Victoria Falls' };
const ISLAND = { image: IMAGE_ASSETS.livingstoneIsland, imageAlt: 'Livingstone Island on the lip of the Falls' };
const CAMP = { image: IMAGE_ASSETS.safariCamp, imageAlt: 'Bush camp set for dinner' };

const PARK_12 = 'Park fees extra: US$12 at check-in';

export const TOURS: Tour[] = [
  // ── Bridge Adventures ─────────────────────────────────────────────────────
  {
    slug: 'bungee-jump',
    name: 'Bungee Jump',
    category: 'Bridge Adventures',
    duration: null,
    days: null,
    priceUsd: 170,
    wasUsd: 204,
    summary: 'Jump from the Victoria Falls Bridge, high above the Zambezi gorge.',
    signature: true,
    image: '/assets/images/act_bungee_jump.jpg',
    imageAlt: 'Bungee jumper below the Victoria Falls Bridge',
  },
  {
    slug: 'bridge-slide',
    name: 'Bridge Slide (Zipline)',
    category: 'Bridge Adventures',
    duration: null,
    days: null,
    priceUsd: 68,
    summary: 'Zipline across the gorge beside the Victoria Falls Bridge.',
    image: '/assets/images/act_bridge_slide.jpg',
    imageAlt: 'Zipline across the Batoka Gorge beside the Victoria Falls Bridge',
  },
  {
    slug: 'tandem-bridge-slide',
    name: 'Tandem Bridge Slide (Zipline)',
    category: 'Bridge Adventures',
    duration: null,
    days: null,
    priceUsd: 92,
    summary: 'The bridge slide for two, side by side.',
    image: '/assets/images/act_tandem_bridge_slide.jpg',
    imageAlt: 'Two people on the tandem zipline over the gorge',
  },
  {
    slug: 'bridge-swing',
    name: 'Bridge Swing',
    category: 'Bridge Adventures',
    duration: null,
    days: null,
    priceUsd: 141,
    summary: 'A free-fall swing out over the gorge from the Victoria Falls Bridge.',
    image: '/assets/images/act_bridge_swing.jpg',
    imageAlt: 'Gorge swing over the Zambezi River',
  },
  {
    slug: 'tandem-bridge-swing',
    name: 'Tandem Bridge Swing',
    category: 'Bridge Adventures',
    duration: null,
    days: null,
    priceUsd: 211,
    summary: 'The bridge swing for two.',
    image: '/assets/images/act_tandem_bridge_swing.jpg',
    imageAlt: 'Two people on the tandem gorge swing with the bridge behind',
  },

  // ── On the Water ──────────────────────────────────────────────────────────
  {
    slug: 'adventure-jetboat',
    name: 'Adventure Jetboat',
    category: 'On the Water',
    duration: null,
    days: null,
    priceUsd: 151,
    fees: PARK_12,
    summary: 'A high-speed jetboat ride through the Zambezi gorges below the Falls.',
    signature: true,
    ...RAPIDS,
  },
  {
    slug: 'whitewater-rafting',
    name: 'Whitewater Rafting',
    category: 'On the Water',
    duration: null,
    days: null,
    priceUsd: 192,
    fees: PARK_12,
    summary: 'Raft the rapids of the Zambezi below Victoria Falls.',
    signature: true,
    ...RAPIDS,
  },

  // ── Helicopter Flights ────────────────────────────────────────────────────
  {
    slug: 'flight-of-angels',
    name: 'Flight of Angels',
    category: 'Helicopter Flights',
    duration: '12–13 minutes',
    days: null,
    priceUsd: 183,
    fees: 'Government fees and fuel surcharge extra: US$37 at check-in',
    summary: 'The classic helicopter flight over Victoria Falls.',
    signature: true,
    ...HELI,
  },
  {
    slug: 'zambezi-explorers-flight',
    name: 'Zambezi Explorers Flight',
    category: 'Helicopter Flights',
    duration: '22 minutes',
    days: null,
    priceUsd: 281,
    fees: 'Government fees and fuel surcharge extra: US$50 at check-in',
    summary: 'A longer flight over the Falls and along the Zambezi.',
    ...HELI,
  },
  {
    slug: 'zambezi-spectacular-flight',
    name: 'Zambezi Spectacular',
    category: 'Helicopter Flights',
    duration: '25 minutes',
    days: null,
    priceUsd: 338,
    fees: 'Government fees and fuel surcharge extra: US$50 at check-in',
    summary: 'The longest scenic flight on our list.',
    ...HELI,
  },
  {
    slug: 'helipad-premium-lounge',
    name: 'Helipad Premium Lounge Access',
    category: 'Helicopter Flights',
    duration: null,
    days: null,
    priceUsd: 68,
    summary: 'Premium lounge access at the helipad before or after your flight.',
    ...HELI,
  },

  // ── Zambezi Cruises ───────────────────────────────────────────────────────
  {
    slug: 'riversong-morning-cruise',
    name: 'Riversong Premium Luxury: Morning Cruise',
    category: 'Zambezi Cruises',
    duration: null,
    days: null,
    priceUsd: 94,
    fees: PARK_12,
    summary: 'A morning cruise on the Upper Zambezi on the premium Riversong boat.',
    ...RIVER,
  },
  {
    slug: 'riversong-lunch-cruise',
    name: 'Riversong Premium Luxury: Lunch Cruise',
    category: 'Zambezi Cruises',
    duration: null,
    days: null,
    priceUsd: 115,
    fees: PARK_12,
    summary: 'Lunch on the river aboard the premium Riversong boat.',
    ...RIVER,
  },
  {
    slug: 'riversong-sunset-cruise',
    name: 'Riversong Premium Luxury: Sunset Cruise',
    category: 'Zambezi Cruises',
    duration: null,
    days: null,
    priceUsd: 88,
    fees: PARK_12,
    summary: 'Sunset on the Upper Zambezi aboard the premium Riversong boat.',
    signature: true,
    ...RIVER,
  },
  {
    slug: 'standard-sunset-cruise',
    name: 'Standard Sunset Cruise',
    category: 'Zambezi Cruises',
    duration: null,
    days: null,
    priceUsd: 68,
    fees: PARK_12,
    summary: 'A sunset cruise on the Upper Zambezi above the Falls.',
    ...RIVER,
  },
  {
    slug: 'dinner-cruise',
    name: 'Dinner Cruise',
    category: 'Zambezi Cruises',
    duration: null,
    days: null,
    priceUsd: 120,
    fees: PARK_12,
    summary: 'Dinner on the Zambezi as the sun goes down.',
    ...RIVER,
  },

  // ── Safari & Wildlife ─────────────────────────────────────────────────────
  {
    slug: 'night-game-drive-bush-dinner',
    name: 'Night Game Drive with Bush Dinner',
    category: 'Safari & Wildlife',
    duration: null,
    days: null,
    priceUsd: 169,
    fees: 'Park fees extra: US$18',
    summary: 'A game drive after dark, with dinner served in the bush.',
    signature: true,
    ...CAMP,
  },
  {
    slug: 'game-drive-am-pm',
    name: 'Morning or Afternoon Game Drive',
    category: 'Safari & Wildlife',
    duration: null,
    days: null,
    priceUsd: 95,
    fees: 'Park fees US$18 and conservation fee US$8 extra',
    summary: 'A game drive in the morning or afternoon.',
    ...DRIVE,
  },
  {
    slug: 'safari-game-walk',
    name: 'Safari Game Walk',
    category: 'Safari & Wildlife',
    duration: null,
    days: null,
    priceUsd: 142,
    fees: 'Park fees extra: US$18',
    summary: 'Explore the bush on foot with a guide.',
    ...SAFARI,
  },
  {
    slug: 'through-the-eyes-of-an-elephant',
    name: 'Through the Eyes of an Elephant',
    category: 'Safari & Wildlife',
    duration: null,
    days: null,
    priceUsd: 113,
    summary: 'An elephant interaction experience.',
    ...SAFARI,
  },
  {
    slug: 'walking-with-elephants',
    name: 'Walking with the Elephants',
    category: 'Safari & Wildlife',
    duration: null,
    days: null,
    priceUsd: 165,
    summary: 'A walk alongside elephants with their handlers.',
    ...SAFARI,
  },
  {
    slug: 'breakfast-with-elephants',
    name: 'Breakfast with Elephants',
    category: 'Safari & Wildlife',
    duration: null,
    days: null,
    priceUsd: 135,
    summary: 'Breakfast with the elephants and their handlers.',
    ...SAFARI,
  },
  {
    slug: 'rhino-encounter-game-drive',
    name: 'Rhino Encounter Game Drive',
    category: 'Safari & Wildlife',
    duration: null,
    days: null,
    priceUsd: 175,
    summary: 'A game drive focused on finding rhino.',
    ...DRIVE,
  },
  {
    slug: 'chobe-day-trip',
    name: 'Chobe Day Trip (Botswana)',
    category: 'Safari & Wildlife',
    duration: 'Full day',
    days: null,
    priceUsd: 197,
    fees: 'Park fees extra: US$20 per person at check-in',
    summary: 'A day across the border in Chobe National Park, Botswana.',
    signature: true,
    ...CAMP,
  },

  // ── Tours & Culture ───────────────────────────────────────────────────────
  {
    slug: 'guided-tour-of-victoria-falls',
    name: 'Guided Tour of Victoria Falls',
    category: 'Tours & Culture',
    duration: null,
    days: null,
    priceUsd: 44,
    fees: 'Rainforest entry fee extra',
    summary: 'Walk the rainforest paths along the Falls with a guide.',
    signature: true,
    ...RAINFOREST,
  },
  {
    slug: 'theatrical-historic-bridge-tour',
    name: 'Theatrical Historic Bridge Tour',
    category: 'Tours & Culture',
    duration: null,
    days: null,
    priceUsd: 74,
    fees: 'Transfer extra: US$12',
    summary: 'The history of the Victoria Falls Bridge, told as a theatrical tour.',
    image: '/assets/images/act_historic_bridge_tour.jpg',
    imageAlt: 'Guided group on the catwalk under the Victoria Falls Bridge',
  },
  {
    slug: 'traditional-village-tour',
    name: 'Traditional Village Tour',
    category: 'Tours & Culture',
    duration: null,
    days: null,
    priceUsd: 84,
    summary: 'Visit a traditional village near Victoria Falls.',
    ...VILLAGE,
  },
  {
    slug: 'simunye-spirit-of-africa',
    name: 'Simunye: The Spirit of Africa',
    category: 'Tours & Culture',
    duration: null,
    days: null,
    priceUsd: 68,
    summary: 'A theatre show presented by The Victoria Falls Theatre.',
    ...VILLAGE,
  },
  {
    slug: 'boma-dinner',
    name: 'Boma Dinner',
    category: 'Tours & Culture',
    duration: null,
    days: null,
    priceUsd: 75,
    fees: 'Transfer extra: US$15',
    summary: 'A dinner evening at the Boma.',
    ...CAMP,
  },

  // ── More to Do ────────────────────────────────────────────────────────────
  {
    slug: 'livingstone-island-tour-peak',
    name: 'Livingstone Island Tour (peak season)',
    category: 'More to Do',
    duration: null,
    days: null,
    priceUsd: 184,
    priceNote: 'from',
    fees: 'Transfer extra',
    summary: 'Visit Livingstone Island on the edge of the Falls, on the Zambian side.',
    ...ISLAND,
  },
  {
    slug: 'livingstone-island-tour-green',
    name: 'Livingstone Island Tour (green season)',
    category: 'More to Do',
    duration: null,
    days: null,
    priceUsd: 159,
    priceNote: 'from',
    fees: 'Transfer extra',
    summary: 'The Livingstone Island visit at green-season rates.',
    ...ISLAND,
  },
  {
    slug: 'quad-bike',
    name: 'Quad Bike',
    category: 'More to Do',
    duration: null,
    days: null,
    priceUsd: 70,
    summary: 'A guided quad bike ride.',
    ...DRIVE,
  },
  {
    slug: 'bamba-tram',
    name: 'Bamba Tram',
    category: 'More to Do',
    duration: null,
    days: null,
    priceUsd: 85,
    summary: 'A ride on the Bamba tram.',
    image: '/assets/images/act_bamba_tram.jpg',
    imageAlt: 'Vintage tram crossing the Victoria Falls Bridge at sunset',
  },
  {
    slug: 'horse-trails',
    name: 'Horse Trails',
    category: 'More to Do',
    duration: null,
    days: null,
    priceUsd: 155,
    summary: 'A guided horse ride.',
    ...SAFARI,
  },

  // ── Transfers ─────────────────────────────────────────────────────────────
  {
    slug: 'victoria-falls-airport-transfer',
    name: 'Victoria Falls Airport Transfer',
    category: 'Transfers',
    duration: null,
    days: null,
    priceUsd: 39,
    priceNote: 'one way',
    summary: 'Between Victoria Falls International Airport (VFA) and your hotel.',
    image: IMAGE_ASSETS.vehicleAirport2,
    imageAlt: 'Transcend Tours vehicle outside Victoria Falls airport',
  },
  {
    slug: 'livingstone-airport-transfer',
    name: 'Livingstone Airport Transfer',
    category: 'Transfers',
    duration: null,
    days: null,
    priceUsd: 52,
    priceNote: 'one way',
    summary: 'Between Livingstone airport (LVI) and your hotel.',
    image: IMAGE_ASSETS.vehicleBushRoad2,
    imageAlt: 'Transcend Tours vehicle on the road at sunset',
  },
  {
    slug: 'transfer-to-livingstone-island',
    name: 'Transfer to Livingstone Island',
    category: 'Transfers',
    duration: null,
    days: null,
    priceUsd: 57,
    priceNote: 'return',
    summary: 'Return transfer for the Livingstone Island tour. Bridge toll US$3 each way.',
    ...ISLAND,
  },
];

// ── Combos ──────────────────────────────────────────────────────────────────

export interface Combo {
  slug: string;
  name: string;
  includes: string;
  priceUsd: number;
  wasUsd?: number;
  saveUsd?: number;
  fees?: string;
}

/** Activities to choose from for the Tick It To Adventure combos. */
export const TICK_IT_ACTIVITIES = [
  'Adventure jetboat',
  'Rafting',
  'Guided Falls tour',
  'Bridge swing',
  'Game walk',
  'Luxury sunset cruise',
  'Bungee jump',
  'Bridge slide',
  'Boma dinner',
  'Night drive + bush dinner',
  'Game drive',
  'Bridge tour',
  'Dinner cruise',
  'Through the Eyes of an Elephant',
  'Simunye',
  'Flight of Angels helicopter (12–13 min)',
];

export const COMBOS: Combo[] = [
  {
    slug: 'big-air-experience',
    name: 'Big Air Experience',
    includes: 'Bridge swing + bridge slide + bungee jump',
    priceUsd: 260,
    wasUsd: 290,
  },
  {
    slug: 'ultimate-vic-falls-experience',
    name: 'Ultimate Vic Falls Experience',
    includes: 'Adventure jetboat + sunset cruise + game drive',
    priceUsd: 230,
  },
  {
    slug: 'gruesome-twosome-1',
    name: 'Gruesome Twosome 1',
    includes: 'Whitewater rafting + bungee jump',
    priceUsd: 374,
    saveUsd: 10,
  },
  {
    slug: 'gruesome-twosome-2',
    name: 'Gruesome Twosome 2',
    includes: 'Bungee jump + adventure jetboat',
    priceUsd: 338,
    saveUsd: 34,
  },
  {
    slug: 'jetboat-and-rafting',
    name: 'Adventure Jetboat + Rafting',
    includes: 'Adventure jetboat + whitewater rafting',
    priceUsd: 291,
    fees: PARK_12,
  },
  {
    slug: 'jetboat-plus-one',
    name: 'Jetboat + One Activity',
    includes: 'Adventure jetboat + your choice of game drive, standard sunset cruise, Simunye or zipline',
    priceUsd: 183,
  },
  {
    slug: 'tick-it-to-adventure-1',
    name: 'Tick It To Adventure 1',
    includes: 'Standard sunset cruise + any two activities from the list',
    priceUsd: 399,
  },
  {
    slug: 'tick-it-to-adventure-2',
    name: 'Tick It To Adventure 2',
    includes: 'Any three activities from the list',
    priceUsd: 512,
  },
];

// ── Day packages ────────────────────────────────────────────────────────────

export interface DayPackage {
  slug: string;
  tier: 'Platinum' | 'Gold' | 'Silver' | 'Bronze';
  name: string;
  products: number;
  priceUsd: number;
  includes: string[];
}

export const DAY_PACKAGES: DayPackage[] = [
  {
    slug: 'platinum-full-monty',
    tier: 'Platinum',
    name: 'The Full Monty',
    products: 4,
    priceUsd: 352,
    includes: [
      'Zambezi sunset cruise',
      'Early-morning helicopter flight',
      'Guided tour of the Falls',
      'Historic bridge tour',
      'Lunch at the Rainforest Restaurant (optional)',
      'Back at your hotel late afternoon',
    ],
  },
  {
    slug: 'gold-a-bridge-too-far',
    tier: 'Gold',
    name: 'A Bridge Too Far',
    products: 3,
    priceUsd: 269,
    includes: [
      'Zambezi sunset cruise',
      'Early-morning helicopter flight',
      'Guided tour of the Falls',
      'Lunch at the Rainforest Restaurant (optional)',
      'Back at your hotel after lunch',
    ],
  },
  {
    slug: 'silver-no-fly-zone',
    tier: 'Silver',
    name: 'The No-Fly Zone',
    products: 3,
    priceUsd: 168,
    includes: [
      'Zambezi sunset cruise',
      'Mid-morning guided tour of the Falls',
      'Historic bridge tour',
      'Lunch at the Rainforest Restaurant (optional)',
      'Back at your hotel late afternoon',
    ],
  },
  {
    slug: 'bronze-basic',
    tier: 'Bronze',
    name: 'Basic',
    products: 2,
    priceUsd: 89,
    includes: [
      'Zambezi sunset cruise',
      'Mid-morning guided tour of the Falls',
      'Lunch at the Rainforest Restaurant (optional)',
      'Back at your hotel after lunch',
    ],
  },
];

export const SIGNATURE_TOURS = TOURS.filter((t) => t.signature);

export function formatTourPrice(tour: Pick<Tour, 'priceUsd' | 'priceNote'>): string {
  if (tour.priceUsd == null) return 'Price on request';
  const p = `US$${tour.priceUsd}`;
  if (tour.priceNote === 'from') return `From ${p}`;
  if (tour.priceNote) return `${p} ${tour.priceNote}`;
  return p;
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
