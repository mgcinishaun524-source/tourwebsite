/**
 * Curated catalogue association helpers.
 *
 * These functions encode the rules that bind a supplier listing to a curated
 * editorial catalogue entry (see supabase/migrations/010_*.sql and
 * src/data/siteData.ts). They are intentionally pure so they can be unit
 * tested without a database.
 */

export const CATALOG_CATEGORIES = ['experience', 'accommodation', 'package', 'transport'] as const;

export type CatalogCategory = (typeof CATALOG_CATEGORIES)[number];

/** Listing "type" (supplier/api vocabulary) -> physical table name. */
export const CATALOG_TABLE_BY_TYPE: Record<CatalogCategory, string> = {
  experience: 'experiences',
  accommodation: 'accommodation',
  package: 'travel_packages',
  transport: 'transport_services',
};

export function isCatalogCategory(value: string): value is CatalogCategory {
  return (CATALOG_CATEGORIES as readonly string[]).includes(value);
}

export interface CuratedEntryLike {
  id: string;
  category: string;
  curated_key: string;
}

export type CuratedAssociationResult =
  | { ok: true }
  | { ok: false; status: number; error: string };

/**
 * Validate that a listing of `listingType` may be associated with `entry`.
 *
 * `conflictingListingId` is the id of an existing listing (of the same
 * category) that already holds this curated entry, if any. `currentListingId`
 * is the listing being updated (undefined on create) so a listing re-saving its
 * own association is not treated as a conflict.
 *
 * Exclusivity: a curated entry may be claimed by at most one listing. A second
 * supplier - or a second listing - cannot claim an already-claimed entry.
 */
export function validateCuratedAssociation(params: {
  listingType: string;
  entry: CuratedEntryLike | null | undefined;
  currentListingId?: string | null;
  conflictingListingId?: string | null;
}): CuratedAssociationResult {
  const { listingType, entry, currentListingId, conflictingListingId } = params;

  if (!isCatalogCategory(listingType)) {
    return { ok: false, status: 400, error: 'Unknown listing category.' };
  }

  if (!entry) {
    return { ok: false, status: 404, error: 'Selected curated catalogue entry was not found.' };
  }

  if (entry.category !== listingType) {
    return {
      ok: false,
      status: 400,
      error: 'Selected curated entry belongs to a different catalogue category.',
    };
  }

  if (conflictingListingId && conflictingListingId !== currentListingId) {
    return {
      ok: false,
      status: 409,
      error: 'This curated catalogue entry is already claimed by another listing.',
    };
  }

  return { ok: true };
}

/**
 * Server-authoritative price guard. Rejects missing, zero, negative or
 * non-finite prices so the checkout can never resolve a bogus amount and the
 * public catalogue shows "Request a Quote" instead of "USD 0.00".
 */
export function assertBookableUnitPriceMinor(amountMinor: number, serviceTitle: string): void {
  if (!Number.isFinite(amountMinor) || amountMinor <= 0) {
    throw new Error(`Service "${serviceTitle}" does not have a valid server price configured.`);
  }
}

/**
 * Ownership guard used by every supplier listing/pricing mutation. Suppliers
 * may only ever act on their own rows; the comparison is explicit and cannot be
 * satisfied by a missing supplier id.
 */
export function canSupplierManageListing(params: {
  listingSupplierId: string | null | undefined;
  supplierId: string | null | undefined;
}): boolean {
  return Boolean(
    params.listingSupplierId && params.supplierId && params.listingSupplierId === params.supplierId,
  );
}
