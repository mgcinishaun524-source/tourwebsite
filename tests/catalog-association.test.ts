import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  assertBookableUnitPriceMinor,
  canSupplierManageListing,
  CATALOG_TABLE_BY_TYPE,
  isCatalogCategory,
  validateCuratedAssociation,
} from '../server/services/catalogAssociation.ts';
import { cartItemSchema } from '../server/routes/bookings.ts';
import { formatLiveOfferingPrice } from '../src/lib/money.ts';
import { resolveCatalogOverlayKey } from '../src/hooks/useLiveCatalog.ts';

const UUID_A = '11111111-1111-4111-8111-111111111111';
const UUID_B = '22222222-2222-4222-8222-222222222222';
const UUID_C = '33333333-3333-4333-8333-333333333333';

describe('Curated catalogue association', () => {
  // (1) A supplier can associate an eligible listing with the correct curated entry.
  it('accepts an association when the entry category matches and nothing conflicts', () => {
    const result = validateCuratedAssociation({
      listingType: 'experience',
      entry: { id: UUID_A, category: 'experience', curated_key: 'flight-of-angels-helicopter-expedition' },
      conflictingListingId: null,
    });
    expect(result.ok).toBe(true);
  });

  // (7) All four listing categories work.
  it('supports all four catalogue categories', () => {
    for (const category of ['experience', 'accommodation', 'package', 'transport'] as const) {
      expect(isCatalogCategory(category)).toBe(true);
      expect(CATALOG_TABLE_BY_TYPE[category]).toBeTruthy();
      const result = validateCuratedAssociation({
        listingType: category,
        entry: { id: UUID_A, category, curated_key: `${category}-key` },
        conflictingListingId: null,
      });
      expect(result.ok).toBe(true);
    }
  });

  it('rejects a curated entry that belongs to a different category', () => {
    const result = validateCuratedAssociation({
      listingType: 'experience',
      entry: { id: UUID_A, category: 'transport', curated_key: 'airport-transfers' },
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.status).toBe(400);
  });

  it('rejects an unknown curated entry', () => {
    const result = validateCuratedAssociation({ listingType: 'package', entry: null });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.status).toBe(404);
  });

  // (3) Two suppliers cannot claim an exclusive curated entry.
  it('prevents a second listing (another supplier) from claiming a curated entry', () => {
    const result = validateCuratedAssociation({
      listingType: 'accommodation',
      entry: { id: UUID_A, category: 'accommodation', curated_key: 'zambezi-riverfront-sanctuary-lodge' },
      currentListingId: UUID_B,
      conflictingListingId: UUID_C, // different listing already holds the entry
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.status).toBe(409);
  });

  it('allows a listing to re-save its own existing association (no false conflict)', () => {
    const result = validateCuratedAssociation({
      listingType: 'accommodation',
      entry: { id: UUID_A, category: 'accommodation', curated_key: 'zambezi-riverfront-sanctuary-lodge' },
      currentListingId: UUID_B,
      conflictingListingId: UUID_B, // the same listing already holds it
    });
    expect(result.ok).toBe(true);
  });

  // (2) A supplier cannot associate or modify another supplier's listing.
  it('enforces supplier ownership on listing mutations', () => {
    expect(canSupplierManageListing({ listingSupplierId: UUID_A, supplierId: UUID_A })).toBe(true);
    expect(canSupplierManageListing({ listingSupplierId: UUID_A, supplierId: UUID_B })).toBe(false);
    // Missing ids must never be treated as ownership.
    expect(canSupplierManageListing({ listingSupplierId: null, supplierId: UUID_A })).toBe(false);
    expect(canSupplierManageListing({ listingSupplierId: UUID_A, supplierId: null })).toBe(false);
    expect(canSupplierManageListing({ listingSupplierId: undefined, supplierId: undefined })).toBe(false);
  });

  // (8) Unassociated listings do not create duplicate catalogue entries.
  it('never maps an unassociated listing onto a curated key', () => {
    const curatedKey = 'flight-of-angels-helicopter-expedition';
    const unassociated = { slug: 'my-helicopter-tour-a1b2c3', catalog_slug: null };
    expect(resolveCatalogOverlayKey(unassociated)).toBe('my-helicopter-tour-a1b2c3');
    expect(resolveCatalogOverlayKey(unassociated)).not.toBe(curatedKey);
  });

  // (6) Price updates appear on the correct public catalogue entry.
  it('keys an associated listing by its curated key (curated key wins over slug)', () => {
    const associated = {
      slug: 'my-helicopter-tour-a1b2c3',
      catalog_slug: 'flight-of-angels-helicopter-expedition',
    };
    expect(resolveCatalogOverlayKey(associated)).toBe('flight-of-angels-helicopter-expedition');
  });

  // (5)+(6) Approved/published listings display their actual prices on the card.
  it('renders the resolved price for a published, associated offering', () => {
    const offering = {
      price_minor: 27500,
      currency_code: 'USD',
      pricing_type: 'fixed' as const,
      price_basis: 'per_person' as const,
    };
    expect(formatLiveOfferingPrice(offering)).toBe('USD 275.00 / person');
  });

  // (9) Missing/invalid prices display quote messaging (never USD 0.00).
  it('returns null (=> "Request a Quote") for missing, zero and starting-less prices', () => {
    expect(formatLiveOfferingPrice({ price_minor: 0, currency_code: 'USD' })).toBeNull();
    expect(formatLiveOfferingPrice({ currency_code: 'USD' })).toBeNull();
    expect(
      formatLiveOfferingPrice({
        currency_code: 'USD',
        pricing_type: 'starting',
        starting_price_minor: null,
      }),
    ).toBeNull();
    // The card falls back to 'Request a Quote' when the formatter yields null.
    const label = formatLiveOfferingPrice({ price_minor: 0, currency_code: 'USD' }) || 'Request a Quote';
    expect(label).toBe('Request a Quote');
  });

  // (10) Checkout rejects unresolved prices.
  it('rejects non-positive / non-finite unit prices at checkout resolution', () => {
    expect(() => assertBookableUnitPriceMinor(0, 'Test Experience')).toThrow(/valid server price/i);
    expect(() => assertBookableUnitPriceMinor(-100, 'Test Experience')).toThrow();
    expect(() => assertBookableUnitPriceMinor(Number.NaN, 'Test Experience')).toThrow();
    expect(() => assertBookableUnitPriceMinor(5000, 'Test Experience')).not.toThrow();
  });

  // (11) Client-side price manipulation is rejected (no price accepted from the browser).
  it('strips any client-supplied price from the cart payload', () => {
    const parsed = cartItemSchema.safeParse({
      slotId: UUID_A,
      quantity: 2,
      priceMinor: 1, // attempt to force a cheaper price
      unitPriceMinor: 1,
      total: 0,
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect('priceMinor' in parsed.data).toBe(false);
      expect('unitPriceMinor' in parsed.data).toBe(false);
      expect('total' in parsed.data).toBe(false);
    }
  });
});

describe('Curated catalogue seed contract', () => {
  // Guards against drift between the curated source of truth and the DB seed.
  const canonicalKeys: Record<string, string[]> = {
    experience: [
      'flight-of-angels-helicopter-expedition',
      'upper-zambezi-sunset-voyage',
      'zambezi-national-park-private-safari',
      'batoka-gorge-white-water-expedition',
      'guided-rainforest-falls-walk',
      'zimbabwean-heritage-village-encounter',
      'livingstone-island-rim-discovery',
    ],
    package: [
      'zambezi-sanctuary-signature',
      'thunder-and-wilderness-adventure',
      'falls-and-savannah-family-journey',
      'grand-zambezi-safari-circuit',
      'bespoke-private-itinerary',
    ],
    accommodation: [
      'zambezi-riverfront-sanctuary-lodge',
      'mahogany-canopy-tented-camp',
      'falls-heritage-grand-hotel',
      'batoka-cliffside-boutique-retreat',
      'zambezi-palm-island-resort',
    ],
    transport: [
      'airport-transfers',
      'private-transfers',
      'shuttle-services',
      'chauffeur-services',
      'vehicle-rentals',
    ],
  };

  const read = (relative: string) => readFileSync(path.resolve(process.cwd(), relative), 'utf8');

  it('seeds every curated key in the migration and mirrors them in siteData.ts', () => {
    const migration = read('supabase/migrations/010_curated_catalog_associations.sql');
    const siteData = read('src/data/siteData.ts');
    for (const keys of Object.values(canonicalKeys)) {
      for (const key of keys) {
        expect(migration).toContain(key);
        expect(siteData).toContain(key);
      }
    }
  });
});
