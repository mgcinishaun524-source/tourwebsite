import { Router } from 'express';
import { getServerConfig, isPesepayConfigured, isSupabaseConfigured } from '../lib/config.ts';
import { ConfigurationRequiredError, getSupabaseAdmin } from '../lib/supabase.ts';
import { requireAuth, type AuthRequest } from '../middleware/auth.ts';
import { pesepayAdapter } from '../payments/pesepayAdapter.ts';
import { payonifyRelayAdapter } from '../payments/payonifyRelayAdapter.ts';

export const publicRouter = Router();

publicRouter.get('/health', (_req, res) => {
  const cfg = getServerConfig();
  res.json({
    ok: true,
    legalEntity: cfg.companyLegalName,
    brand: cfg.publicBrandName,
    databaseConfigured: isSupabaseConfigured(),
    pesepayConfigured: isPesepayConfigured(),
    paymentEnvironment: cfg.pesepayEnv,
    livePaymentsEnabled: cfg.paymentLiveEnabled,
    timestamp: new Date().toISOString(),
  });
});

publicRouter.get('/system/config-status', (_req, res) => {
  const cfg = getServerConfig();
  res.json({
    legalEntity: cfg.companyLegalName,
    brand: cfg.publicBrandName,
    supabaseConfigured: isSupabaseConfigured(),
    pesepay: pesepayAdapter.getCapabilities(),
    payonifyRelay: payonifyRelayAdapter.getCapabilities(),
    companyProfileConfigured: {
      registrationNumber: Boolean(cfg.companyRegistrationNumber),
      taxNumber: Boolean(cfg.companyTaxNumber),
      supportEmail: Boolean(cfg.companySupportEmail),
      supportPhone: Boolean(cfg.companySupportPhone),
      registeredAddress: Boolean(cfg.companyRegisteredAddress),
    },
  });
});

publicRouter.get('/auth/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const supabase = getSupabaseAdmin();
    if (!supabase || !req.authUser) {
      throw new ConfigurationRequiredError('Supabase is not configured.', [
        'SUPABASE_URL',
        'SUPABASE_SERVICE_ROLE_KEY',
      ]);
    }

    const { data: supplier } = await supabase
      .from('suppliers')
      .select('id, trading_name, legal_name, verification_status, can_accept_paid_bookings')
      .eq('owner_user_id', req.authUser.id)
      .maybeSingle();

    res.json({
      user: req.authUser,
      supplier: supplier ?? null,
    });
  } catch (err) {
    if (err instanceof ConfigurationRequiredError) {
      res.status(err.statusCode).json({ error: err.message, missingVars: err.missingVars });
      return;
    }
    res.status(500).json({ error: 'Unable to load authenticated user context.' });
  }
});

/**
 * Flatten the embedded catalog_entries join into a `catalog_slug` field that
 * equals the curated key declared in src/data/siteData.ts. Unassociated rows
 * (no catalog_entry_id) yield catalog_slug = null and therefore never overlay a
 * curated card.
 */
function withCuratedSlug<T extends { catalog_entries?: unknown }>(
  rows: T[] | null | undefined,
): Array<T & { catalog_slug: string | null }> {
  return (rows ?? []).map((row) => {
    const embed = (row as {
      catalog_entries?: { curated_key?: string } | Array<{ curated_key?: string }> | null;
    }).catalog_entries;
    const curatedKey = Array.isArray(embed) ? embed[0]?.curated_key : embed?.curated_key;
    return { ...row, catalog_slug: curatedKey ?? null };
  });
}

publicRouter.get('/catalog', async (_req, res) => {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    res.json({
      configured: false,
      message:
        'Live supplier marketplace inventory requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.',
      experiences: [],
      accommodations: [],
      packages: [],
      transport: [],
      availabilitySlots: [],
    });
    return;
  }

  try {
    const today = new Date().toISOString().slice(0, 10);

    const [expRes, accRes, packageRes, transportRes, slotRes] = await Promise.all([
      supabase
        .from('experiences')
        .select(
          'id, slug, name, short_description, duration_label, price_minor, starting_price_minor, currency_code, pricing_type, price_basis, optional_extras, pricing_conditions, min_guests, max_capacity, supplier_id, catalog_entry_id, catalog_entries(curated_key), suppliers!inner(id, trading_name, verification_status, can_accept_paid_bookings)',
        )
        .eq('publication_status', 'published')
        .order('created_at', { ascending: false }),
      supabase
        .from('accommodation')
        .select(
          'id, slug, name, property_type, location_label, description, nightly_rate_minor, starting_rate_minor, currency_code, pricing_type, rate_basis, optional_extras, pricing_conditions, max_guests_per_unit, supplier_id, catalog_entry_id, catalog_entries(curated_key), suppliers!inner(id, trading_name, verification_status, can_accept_paid_bookings)',
        )
        .eq('publication_status', 'published')
        .order('created_at', { ascending: false }),
      supabase
        .from('travel_packages')
        .select('id, slug, name, category, duration_label, overview, editorial_intro, price_minor, starting_price_minor, currency_code, pricing_type, price_basis, optional_extras, pricing_conditions, inclusions, exclusions, seasonal_pricing, image_url, image_alt, publication_status, supplier_id, catalog_entry_id, catalog_entries(curated_key), suppliers!inner(id, trading_name, verification_status, can_accept_paid_bookings)')
        .eq('publication_status', 'published')
        .order('created_at', { ascending: false }),
      supabase
        .from('transport_services')
        .select('id, slug, name, service_type, summary, details, price_minor, starting_price_minor, currency_code, pricing_type, price_basis, optional_extras, pricing_conditions, max_passengers, publication_status, supplier_id, catalog_entry_id, catalog_entries(curated_key), suppliers!inner(id, trading_name, verification_status, can_accept_paid_bookings)')
        .eq('publication_status', 'published')
        .order('created_at', { ascending: false }),
      supabase
        .from('availability_slots')
        .select(
          'id, supplier_id, service_type, service_id, slot_date, start_time, total_capacity, reserved_capacity, confirmed_capacity, price_override_minor, currency_code, status',
        )
        .eq('status', 'open')
        .gte('slot_date', today)
        .order('slot_date', { ascending: true })
        .limit(200),
    ]);

    if (expRes.error || accRes.error || packageRes.error || transportRes.error || slotRes.error) {
      res.status(500).json({ error: 'Failed to query marketplace catalog.' });
      return;
    }

    res.json({
      configured: true,
      experiences: withCuratedSlug(expRes.data),
      accommodations: withCuratedSlug(accRes.data),
      packages: withCuratedSlug(packageRes.data),
      transport: withCuratedSlug(transportRes.data),
      availabilitySlots: slotRes.data ?? [],
    });
  } catch {
    res.status(500).json({ error: 'Unable to load live marketplace catalog.' });
  }
});
