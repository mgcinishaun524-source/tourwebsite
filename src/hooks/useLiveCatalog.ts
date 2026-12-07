import { useEffect, useState } from 'react';
import { apiFetch } from '../lib/apiClient';

export type LivePriceBasis =
  | 'per_person'
  | 'per_couple'
  | 'per_group'
  | 'per_booking'
  | 'per_night'
  | 'per_room'
  | 'per_vehicle'
  | 'per_trip'
  | 'per_activity';

export interface LiveOffering {
  id: string;
  slug: string;
  name: string;
  /**
   * Stable curated catalogue key (mirrors src/data/siteData.ts). Present only
   * when the supplier listing is explicitly associated with a curated entry.
   */
  catalog_slug?: string | null;
  catalog_entry_id?: string | null;
  price_minor?: number;
  starting_price_minor?: number | null;
  nightly_rate_minor?: number;
  currency_code: string;
  pricing_type?: 'fixed' | 'starting';
  price_basis?: LivePriceBasis;
  optional_extras?: Array<{ id: string; name: string; price_minor: number; currency_code: string }>;
  pricing_conditions?: string;
  inclusions?: string[];
  exclusions?: string[];
  duration_label?: string;
  publication_status?: string;
}

export interface LiveCatalog {
  configured: boolean;
  experiences: LiveOffering[];
  accommodations: LiveOffering[];
  packages: LiveOffering[];
  transport: LiveOffering[];
  availabilitySlots: Array<Record<string, unknown>>;
}

/**
 * Stable overlay key for a live offering. When the listing is explicitly
 * associated with a curated entry (catalog_slug) that curated key wins;
 * otherwise the offering's own slug is used. Because unassociated supplier
 * slugs are auto-suffixed (name-<hex>), they can never equal a curated key, so
 * an unassociated listing never shadows a curated catalogue card.
 */
export function resolveCatalogOverlayKey(item: {
  catalog_slug?: string | null;
  slug: string;
}): string {
  return item.catalog_slug ?? item.slug;
}

export function useLiveCatalog() {
  const [catalog, setCatalog] = useState<LiveCatalog | null>(null);

  useEffect(() => {
    void apiFetch<LiveCatalog>('/api/catalog')
      .then(setCatalog)
      .catch(() => setCatalog(null));
  }, []);

  const experiencesBySlug = new Map((catalog?.experiences ?? []).map((item) => [resolveCatalogOverlayKey(item), item]));
  const accommodationsBySlug = new Map((catalog?.accommodations ?? []).map((item) => [resolveCatalogOverlayKey(item), item]));
  const packagesBySlug = new Map((catalog?.packages ?? []).map((item) => [resolveCatalogOverlayKey(item), item]));
  const transportById = new Map((catalog?.transport ?? []).map((item) => [item.id, item]));
  const transportBySlug = new Map((catalog?.transport ?? []).map((item) => [resolveCatalogOverlayKey(item), item]));

  return { catalog, experiencesBySlug, accommodationsBySlug, packagesBySlug, transportById, transportBySlug };
}
