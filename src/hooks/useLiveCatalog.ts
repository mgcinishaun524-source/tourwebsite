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

export function useLiveCatalog() {
  const [catalog, setCatalog] = useState<LiveCatalog | null>(null);

  useEffect(() => {
    void apiFetch<LiveCatalog>('/api/catalog')
      .then(setCatalog)
      .catch(() => setCatalog(null));
  }, []);

  const experiencesBySlug = new Map((catalog?.experiences ?? []).map((item) => [item.slug, item]));
  const accommodationsBySlug = new Map((catalog?.accommodations ?? []).map((item) => [item.slug, item]));
  const packagesBySlug = new Map((catalog?.packages ?? []).map((item) => [item.slug, item]));
  const transportById = new Map((catalog?.transport ?? []).map((item) => [item.id, item]));
  const transportBySlug = new Map((catalog?.transport ?? []).map((item) => [item.slug, item]));

  return { catalog, experiencesBySlug, accommodationsBySlug, packagesBySlug, transportById, transportBySlug };
}
