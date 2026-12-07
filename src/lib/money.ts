export function formatMinorCurrency(amountMinor: number, currencyCode = 'USD'): string {
  const safeMinor = Number.isFinite(amountMinor) ? Math.round(amountMinor) : 0;
  const major = (safeMinor / 100).toFixed(2);
  return `${currencyCode} ${major}`;
}

export type PackagePriceBasis =
  | 'per_person'
  | 'per_couple'
  | 'per_group'
  | 'per_booking'
  | 'per_night'
  | 'per_room'
  | 'per_vehicle'
  | 'per_trip'
  | 'per_activity';

export function formatPackagePrice(
  amountMinor: number,
  currencyCode: string,
  basis: PackagePriceBasis,
  starting = false,
): string {
  const prefix = starting ? 'From ' : '';
  const basisLabel = {
    per_person: 'person',
    per_couple: 'couple',
    per_group: 'group',
    per_booking: 'booking',
    per_night: 'night',
    per_room: 'room',
    per_vehicle: 'vehicle',
    per_trip: 'trip',
    per_activity: 'activity',
  }[basis];
  return `${prefix}${formatMinorCurrency(amountMinor, currencyCode)} / ${basisLabel}`;
}

export function formatLiveOfferingPrice(
  offering: {
    price_minor?: number;
    starting_price_minor?: number | null;
    nightly_rate_minor?: number;
    starting_rate_minor?: number | null;
    currency_code: string;
    pricing_type?: 'fixed' | 'starting';
    price_basis?: PackagePriceBasis;
    rate_basis?: 'per_night' | 'per_room' | 'per_couple';
  },
): string | null {
  const starting = offering.pricing_type === 'starting';
  const amount = starting
    ? (offering.starting_price_minor ?? offering.starting_rate_minor ?? null)
    : (offering.price_minor ?? offering.nightly_rate_minor ?? null);
  if (!amount || amount <= 0) return null;

  const basis = offering.rate_basis ?? offering.price_basis ?? (
    offering.nightly_rate_minor !== undefined ? 'per_night' : 'per_person'
  );
  return formatPackagePrice(amount, offering.currency_code, basis, starting);
}

export function parseMajorToMinor(value: string | number): number {
  const cleaned = String(value).replace(/[^0-9.]/g, '');
  if (!cleaned) return 0;
  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed) || parsed < 0) return 0;
  return Math.round(parsed * 100);
}
