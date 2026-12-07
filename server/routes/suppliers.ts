import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { recordAuditLog, sanitizePlainText } from '../lib/security.ts';
import { ConfigurationRequiredError, requireSupabaseAdmin } from '../lib/supabase.ts';
import { requireAuth, type AuthRequest } from '../middleware/auth.ts';
import {
  canSupplierManageListing,
  CATALOG_TABLE_BY_TYPE,
  isCatalogCategory,
  validateCuratedAssociation,
} from '../services/catalogAssociation.ts';

export const suppliersRouter = Router();

type SupabaseAdminClient = ReturnType<typeof requireSupabaseAdmin>;

/**
 * Resolve and validate the curated catalogue association for a supplier-supplied
 * `curatedEntryId`. Enforces category match and exclusivity (a curated entry may
 * be claimed by at most one listing). Returns the entry id to persist, or a
 * rejection with an HTTP status.
 */
async function resolveCuratedAssociation(
  supabase: SupabaseAdminClient,
  listingType: string,
  curatedEntryId: string | null | undefined,
  currentListingId?: string | null,
): Promise<{ ok: true; entryId: string | null } | { ok: false; status: number; error: string }> {
  if (curatedEntryId === undefined || curatedEntryId === null) {
    return { ok: true, entryId: null };
  }
  if (!isCatalogCategory(listingType)) {
    return { ok: false, status: 400, error: 'Unknown listing category.' };
  }

  const { data: entry } = await supabase
    .from('catalog_entries')
    .select('id, category, curated_key')
    .eq('id', curatedEntryId)
    .maybeSingle();

  let conflictingListingId: string | null = null;
  if (entry) {
    const { data: conflict } = await supabase
      .from(CATALOG_TABLE_BY_TYPE[listingType])
      .select('id')
      .eq('catalog_entry_id', curatedEntryId)
      .maybeSingle();
    conflictingListingId = conflict?.id ?? null;
  }

  const check = validateCuratedAssociation({
    listingType,
    entry,
    currentListingId,
    conflictingListingId,
  });
  if (!check.ok) {
    return check;
  }
  return { ok: true, entryId: entry!.id };
}

const onboardingSchema = z.object({
  legalName: z.string().min(2).max(160),
  tradingName: z.string().min(2).max(160),
  registrationNumber: z.string().max(80).optional().default(''),
  taxIdentificationNumber: z.string().max(80).optional().default(''),
  businessEmail: z.string().email().max(180),
  businessPhone: z.string().min(5).max(40),
  physicalAddress: z.string().max(240).optional().default(''),
  countryCode: z.string().regex(/^[A-Z]{2}$/).default('ZW'),
  pesepayMerchantEmail: z.string().email().max(180),
  settlementCurrency: z.enum(['USD', 'ZWG']).default('USD'),
  submitForReview: z.boolean().default(false),
});

const documentUploadSchema = z.object({
  documentType: z.enum([
    'certificate_of_incorporation',
    'tourism_authority_licence',
    'tax_clearance',
    'director_id',
    'bank_confirmation',
    'insurance_certificate',
    'other',
  ]),
  fileName: z.string().min(3).max(120),
  mimeType: z.enum(['application/pdf', 'image/jpeg', 'image/png', 'image/webp']),
  fileSizeBytes: z.number().int().min(1).max(10 * 1024 * 1024),
});

const agreementSchema = z.object({
  agreementVersion: z.string().min(2).max(40).default('2026-v1'),
  accepted: z.literal(true),
});

const operatorProfileSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).min(3).max(140),
  coverImageUrl: z.string().url().max(1000).nullable().optional(),
  coverImageAlt: z.string().max(240).optional().default(''),
  logoUrl: z.string().url().max(1000).nullable().optional(),
  companyDescription: z.string().min(20).max(4000),
  officeLocation: z.string().max(240).optional().default(''),
  countriesServed: z.array(z.string().min(2).max(80)).max(20).default([]),
  destinationIds: z.array(z.string().uuid()).max(100).default([]),
  categories: z.array(z.string().min(2).max(80)).max(30).default([]),
  priceMinMinor: z.number().int().min(0).nullable().optional(),
  priceMaxMinor: z.number().int().min(0).nullable().optional(),
  currencyCode: z.enum(['USD', 'ZWG']).default('USD'),
  priceTier: z.enum(['budget', 'mid-range', 'luxury', 'custom']).default('custom'),
  submitForReview: z.boolean().default(false),
});

const listingSchema = z.object({
  listingType: z.enum(['experience', 'accommodation', 'transport', 'package']),
  /** Curated catalogue entry (from GET /me/eligible-curated-listings) to associate with. */
  curatedEntryId: z.string().uuid().optional(),
  name: z.string().min(3).max(140),
  shortDescription: z.string().min(10).max(320),
  overview: z.string().min(20).max(2000),
  priceMinor: z.number().int().min(0).max(100_000_000),
  currencyCode: z.enum(['USD', 'ZWG']).default('USD'),
  maxCapacity: z.number().int().min(1).max(200).default(10),
  durationLabel: z.string().min(2).max(80).default('Half Day'),
  propertyType: z
    .enum(['Luxury Lodges', 'Hotels', 'Safari Camps', 'Resorts', 'Boutique Stays'])
    .optional(),
  locationLabel: z.string().max(120).optional(),
  transportType: z
    .enum(['airport_transfer', 'private_4x4', 'chauffeur_service', 'vehicle_rental', 'group_shuttle'])
    .optional(),
  categorySlug: z.string().max(80).optional(),
  destinationSlug: z.string().max(80).optional(),
  pricingType: z.enum(['fixed', 'starting']).default('fixed'),
  startingPriceMinor: z.number().int().min(0).max(100_000_000).nullable().optional(),
  priceBasis: z.enum(['per_person', 'per_couple', 'per_group', 'per_booking', 'per_night', 'per_room', 'per_vehicle', 'per_trip', 'per_activity']).default('per_person'),
  pricingConditions: z.string().max(2000).optional().default(''),
  optionalExtras: z.array(z.object({
    id: z.string().min(1).max(80),
    name: z.string().min(2).max(120),
    priceMinor: z.number().int().min(0).max(100_000_000),
    currencyCode: z.enum(['USD', 'ZWG']).default('USD'),
  })).max(30).optional().default([]),
  inclusions: z.array(z.string().min(1).max(300)).max(50).optional().default([]),
  exclusions: z.array(z.string().min(1).max(300)).max(50).optional().default([]),
  seasonalPricing: z.array(z.object({
    label: z.string().min(2).max(120),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    priceMinor: z.number().int().min(0).max(100_000_000),
  })).max(24).optional().default([]),
});

const availabilitySchema = z.object({
  serviceType: z.enum(['experience', 'accommodation', 'transport', 'package']),
  serviceId: z.string().uuid(),
  slotDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTime: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/).nullable().optional(),
  totalCapacity: z.number().int().min(1).max(500),
  priceOverrideMinor: z.number().int().min(0).nullable().optional(),
  currencyCode: z.enum(['USD', 'ZWG']).default('USD'),
});

function handleRouteError(err: unknown, res: { status: (c: number) => { json: (b: unknown) => void } }) {
  if (err instanceof ConfigurationRequiredError) {
    res.status(err.statusCode).json({ error: err.message, missingVars: err.missingVars });
    return;
  }
  console.error('Supplier route error:', err);
  res.status(500).json({ error: 'Supplier operation failed unexpectedly.' });
}

suppliersRouter.post('/onboarding', requireAuth, async (req: AuthRequest, res) => {
  const parsed = onboardingSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid supplier onboarding payload', issues: parsed.error.issues });
    return;
  }

  try {
    const supabase = requireSupabaseAdmin();
    const userId = req.authUser!.id;
    const input = parsed.data;

    const { data: existing } = await supabase
      .from('suppliers')
      .select('id, verification_status')
      .eq('owner_user_id', userId)
      .maybeSingle();

    const nextStatus = input.submitForReview
      ? existing?.verification_status === 'approved'
        ? 'approved'
        : 'submitted'
      : existing?.verification_status ?? 'draft';

    const payload = {
      owner_user_id: userId,
      legal_name: sanitizePlainText(input.legalName, 160),
      trading_name: sanitizePlainText(input.tradingName, 160),
      registration_number: sanitizePlainText(input.registrationNumber, 80) || null,
      tax_identification_number: sanitizePlainText(input.taxIdentificationNumber, 80) || null,
      business_email: input.businessEmail.trim().toLowerCase(),
      business_phone: sanitizePlainText(input.businessPhone, 40),
      physical_address: sanitizePlainText(input.physicalAddress, 240) || null,
      country_code: input.countryCode,
      verification_status: nextStatus,
    };

    let supplierRow: { id: string; verification_status: string } | null = null;
    if (existing?.id) {
      const { data, error } = await supabase
        .from('suppliers')
        .update(payload)
        .eq('id', existing.id)
        .select('id, verification_status')
        .single();
      if (error) throw error;
      supplierRow = data;
    } else {
      const { data, error } = await supabase
        .from('suppliers')
        .insert(payload)
        .select('id, verification_status')
        .single();
      if (error) throw error;
      supplierRow = data;
    }

    // Ensure owner holds supplier role
    const { data: supplierRole } = await supabase
      .from('roles')
      .select('id')
      .eq('code', 'supplier')
      .maybeSingle();
    if (supplierRole?.id) {
      await supabase
        .from('user_roles')
        .upsert({ user_id: userId, role_id: supplierRole.id }, { onConflict: 'user_id,role_id' });
    }

    // Upsert supplier Pesepay payout account
    await supabase.from('supplier_payment_accounts').upsert(
      {
        supplier_id: supplierRow!.id,
        provider_code: 'pesepay',
        merchant_email: input.pesepayMerchantEmail.trim().toLowerCase(),
        settlement_currency: input.settlementCurrency,
        status: 'pending',
      },
      { onConflict: 'supplier_id,provider_code,settlement_currency' },
    );

    await recordAuditLog({
      actorUserId: userId,
      action: existing ? 'SUPPLIER_ONBOARDING_UPDATED' : 'SUPPLIER_ONBOARDING_CREATED',
      resourceType: 'supplier',
      resourceId: supplierRow!.id,
      afterState: { verificationStatus: nextStatus },
      ipAddress: req.ip || null,
    });

    res.json({ supplier: supplierRow });
  } catch (err) {
    handleRouteError(err, res);
  }
});

suppliersRouter.put('/me/operator-profile', requireAuth, async (req: AuthRequest, res) => {
  const parsed = operatorProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid operator profile', issues: parsed.error.issues });
    return;
  }

  try {
    const supabase = requireSupabaseAdmin();
    const { data: supplier } = await supabase
      .from('suppliers')
      .select('id, verification_status')
      .eq('owner_user_id', req.authUser!.id)
      .maybeSingle();
    if (!supplier) {
      res.status(404).json({ error: 'Complete supplier onboarding before creating an operator profile.' });
      return;
    }

    const input = parsed.data;
    if (
      input.priceMinMinor !== null &&
      input.priceMinMinor !== undefined &&
      input.priceMaxMinor !== null &&
      input.priceMaxMinor !== undefined &&
      input.priceMaxMinor < input.priceMinMinor
    ) {
      res.status(400).json({ error: 'Maximum daily price cannot be lower than minimum daily price.' });
      return;
    }

    const { data: existing } = await supabase
      .from('operator_profiles')
      .select('directory_status')
      .eq('supplier_id', supplier.id)
      .maybeSingle();
    const directoryStatus =
      existing?.directory_status === 'published'
        ? 'published'
        : input.submitForReview
          ? 'submitted'
          : 'draft';

    const { data: profile, error } = await supabase
      .from('operator_profiles')
      .upsert({
        supplier_id: supplier.id,
        slug: input.slug,
        cover_image_url: input.coverImageUrl ?? null,
        cover_image_alt: sanitizePlainText(input.coverImageAlt, 240),
        logo_url: input.logoUrl ?? null,
        company_description: sanitizePlainText(input.companyDescription, 4000),
        office_location: sanitizePlainText(input.officeLocation, 240) || null,
        countries_served: input.countriesServed,
        price_min_per_person_per_day_minor: input.priceMinMinor ?? null,
        price_max_per_person_per_day_minor: input.priceMaxMinor ?? null,
        currency_code: input.currencyCode,
        price_tier: input.priceTier,
        directory_status: directoryStatus,
      }, { onConflict: 'supplier_id' })
      .select('*')
      .single();
    if (error) throw error;

    await supabase.from('operator_destinations').delete().eq('supplier_id', supplier.id);
    if (input.destinationIds.length > 0) {
      const { error: destinationError } = await supabase
        .from('operator_destinations')
        .insert(input.destinationIds.map((destinationId) => ({ supplier_id: supplier.id, destination_id: destinationId })));
      if (destinationError) throw destinationError;
    }

    await supabase.from('operator_tour_categories').delete().eq('supplier_id', supplier.id);
    if (input.categories.length > 0) {
      const { error: categoryError } = await supabase
        .from('operator_tour_categories')
        .insert(input.categories.map((categorySlug) => ({ supplier_id: supplier.id, category_slug: categorySlug })));
      if (categoryError) throw categoryError;
    }

    await recordAuditLog({
      actorUserId: req.authUser!.id,
      action: input.submitForReview ? 'OPERATOR_PROFILE_SUBMITTED' : 'OPERATOR_PROFILE_UPDATED',
      resourceType: 'operator_profile',
      resourceId: supplier.id,
      afterState: { directoryStatus },
      ipAddress: req.ip || null,
    });

    res.json({ profile });
  } catch (err) {
    handleRouteError(err, res);
  }
});

suppliersRouter.get('/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const supabase = requireSupabaseAdmin();
    const userId = req.authUser!.id;

    const { data: supplier } = await supabase
      .from('suppliers')
      .select('*')
      .eq('owner_user_id', userId)
      .maybeSingle();

    if (!supplier) {
      res.json({ supplier: null });
      return;
    }

    const [docs, history, accounts, arrangements, agreements, experiences, accommodations, transport, packages, slots, profile, destinations, categories, enquiries] =
      await Promise.all([
        supabase.from('supplier_documents').select('*').eq('supplier_id', supplier.id).order('created_at', { ascending: false }),
        supabase
          .from('supplier_verification_records')
          .select('*')
          .eq('supplier_id', supplier.id)
          .order('created_at', { ascending: false }),
        supabase.from('supplier_payment_accounts').select('*').eq('supplier_id', supplier.id),
        supabase.from('supplier_beneficiary_arrangements').select('*').eq('supplier_id', supplier.id),
        supabase.from('supplier_agreements').select('*').eq('supplier_id', supplier.id),
        supabase.from('experiences').select('*').eq('supplier_id', supplier.id).order('created_at', { ascending: false }),
        supabase.from('accommodation').select('*').eq('supplier_id', supplier.id).order('created_at', { ascending: false }),
        supabase.from('transport_services').select('*').eq('supplier_id', supplier.id).order('created_at', { ascending: false }),
        supabase.from('travel_packages').select('*').eq('supplier_id', supplier.id).order('created_at', { ascending: false }),
        supabase
          .from('availability_slots')
          .select('*')
          .eq('supplier_id', supplier.id)
          .order('slot_date', { ascending: true })
          .limit(100),
        supabase.from('operator_profiles').select('*').eq('supplier_id', supplier.id).maybeSingle(),
        supabase
          .from('operator_destinations')
          .select('destination_id, destinations(id, slug, name)')
          .eq('supplier_id', supplier.id),
        supabase.from('operator_tour_categories').select('*').eq('supplier_id', supplier.id),
        supabase
          .from('operator_enquiries')
          .select('*')
          .eq('supplier_id', supplier.id)
          .order('created_at', { ascending: false })
          .limit(100),
      ]);

    res.json({
      supplier,
      documents: docs.data ?? [],
      verificationHistory: history.data ?? [],
      paymentAccounts: accounts.data ?? [],
      beneficiaryArrangements: arrangements.data ?? [],
      agreements: agreements.data ?? [],
      listings: {
        experiences: experiences.data ?? [],
        accommodations: accommodations.data ?? [],
        transport: transport.data ?? [],
        packages: packages.data ?? [],
      },
      availabilitySlots: slots.data ?? [],
      operatorProfile: profile.data ?? null,
      operatorDestinations: (destinations.data ?? []).map((item) => item.destinations),
      operatorCategories: (categories.data ?? []).map((item) => item.category_slug),
      operatorEnquiries: enquiries.data ?? [],
    });
  } catch (err) {
    handleRouteError(err, res);
  }
});

suppliersRouter.get('/me/eligible-curated-listings', requireAuth, async (req: AuthRequest, res) => {
  const category = String(req.query.category ?? '');
  if (!isCatalogCategory(category)) {
    res.status(400).json({
      error: 'Query parameter "category" must be one of experience, accommodation, package, transport.',
    });
    return;
  }

  try {
    const supabase = requireSupabaseAdmin();
    const { data: supplier } = await supabase
      .from('suppliers')
      .select('id')
      .eq('owner_user_id', req.authUser!.id)
      .maybeSingle();
    if (!supplier) {
      res.status(404).json({ error: 'Complete supplier onboarding first.' });
      return;
    }

    const [entriesRes, claimedRes] = await Promise.all([
      supabase
        .from('catalog_entries')
        .select('id, category, curated_key, display_name')
        .eq('category', category)
        .order('display_name', { ascending: true }),
      supabase
        .from(CATALOG_TABLE_BY_TYPE[category])
        .select('id, catalog_entry_id, supplier_id')
        .not('catalog_entry_id', 'is', null),
    ]);
    if (entriesRes.error) throw entriesRes.error;

    // Public-safe claim state only: never expose the holding supplier's identity.
    const claimByEntry = new Map(
      (claimedRes.data ?? []).map((row) => [row.catalog_entry_id as string, row]),
    );

    res.json({
      category,
      entries: (entriesRes.data ?? []).map((entry) => {
        const claim = claimByEntry.get(entry.id);
        return {
          id: entry.id,
          curatedKey: entry.curated_key,
          displayName: entry.display_name,
          claimed: Boolean(claim),
          claimedByMe: Boolean(claim && claim.supplier_id === supplier.id),
          claimedByListingId: claim?.id ?? null,
        };
      }),
    });
  } catch (err) {
    handleRouteError(err, res);
  }
});

suppliersRouter.post('/me/documents/signed-upload', requireAuth, async (req: AuthRequest, res) => {
  const parsed = documentUploadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid document metadata', issues: parsed.error.issues });
    return;
  }

  try {
    const supabase = requireSupabaseAdmin();
    const userId = req.authUser!.id;
    const { data: supplier } = await supabase
      .from('suppliers')
      .select('id')
      .eq('owner_user_id', userId)
      .maybeSingle();

    if (!supplier) {
      res.status(404).json({ error: 'Complete initial supplier profile before uploading documents.' });
      return;
    }

    const safeFileName = parsed.data.fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `${supplier.id}/${parsed.data.documentType}-${crypto.randomUUID()}-${safeFileName}`;

    const { data: signed, error: signError } = await supabase.storage
      .from('supplier-documents')
      .createSignedUploadUrl(storagePath);

    if (signError) {
      res.status(500).json({ error: 'Unable to prepare private document upload URL.' });
      return;
    }

    const { data: docRow, error: insertErr } = await supabase
      .from('supplier_documents')
      .insert({
        supplier_id: supplier.id,
        document_type: parsed.data.documentType,
        storage_bucket: 'supplier-documents',
        storage_path: storagePath,
        file_name: safeFileName,
        mime_type: parsed.data.mimeType,
        file_size_bytes: parsed.data.fileSizeBytes,
        uploaded_by: userId,
      })
      .select('*')
      .single();

    if (insertErr) throw insertErr;

    res.json({
      document: docRow,
      uploadUrl: signed.signedUrl,
      token: signed.token,
    });
  } catch (err) {
    handleRouteError(err, res);
  }
});

suppliersRouter.post('/me/agreements', requireAuth, async (req: AuthRequest, res) => {
  const parsed = agreementSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Explicit agreement acceptance is required.' });
    return;
  }

  try {
    const supabase = requireSupabaseAdmin();
    const userId = req.authUser!.id;
    const { data: supplier } = await supabase
      .from('suppliers')
      .select('id')
      .eq('owner_user_id', userId)
      .maybeSingle();

    if (!supplier) {
      res.status(404).json({ error: 'Supplier profile not found.' });
      return;
    }

    const { data, error } = await supabase
      .from('supplier_agreements')
      .upsert(
        {
          supplier_id: supplier.id,
          agreement_version: parsed.data.agreementVersion,
          legal_entity_name: 'TRANSCEND TOURS (PRIVATE) LIMITED',
          accepted_by_user_id: userId,
          accepted_ip: req.ip || null,
        },
        { onConflict: 'supplier_id,agreement_version' },
      )
      .select('*')
      .single();

    if (error) throw error;

    await recordAuditLog({
      actorUserId: userId,
      action: 'SUPPLIER_AGREEMENT_ACCEPTED',
      resourceType: 'supplier_agreement',
      resourceId: data.id,
      afterState: { version: parsed.data.agreementVersion },
      ipAddress: req.ip || null,
    });

    res.json({ agreement: data });
  } catch (err) {
    handleRouteError(err, res);
  }
});

suppliersRouter.post('/me/listings', requireAuth, async (req: AuthRequest, res) => {
  const parsed = listingSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid service listing payload', issues: parsed.error.issues });
    return;
  }

  try {
    const supabase = requireSupabaseAdmin();
    const userId = req.authUser!.id;
    const { data: supplier } = await supabase
      .from('suppliers')
      .select('id')
      .eq('owner_user_id', userId)
      .maybeSingle();

    if (!supplier) {
      res.status(404).json({ error: 'Create a supplier profile first.' });
      return;
    }

    const input = parsed.data;

    const association = await resolveCuratedAssociation(supabase, input.listingType, input.curatedEntryId);
    if (!association.ok) {
      res.status(association.status).json({ error: association.error });
      return;
    }
    const catalogEntryId = association.entryId;

    const baseSlug = sanitizePlainText(input.name, 80)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const slug = `${baseSlug || 'service'}-${crypto.randomUUID().slice(0, 6)}`;

    if (input.listingType === 'experience') {
      const [{ data: dest }, { data: cat }] = await Promise.all([
        supabase.from('destinations').select('id').limit(1).maybeSingle(),
        supabase.from('experience_categories').select('id').limit(1).maybeSingle(),
      ]);

      let destinationId = dest?.id;
      if (!destinationId) {
        const { data: createdDest, error: destErr } = await supabase
          .from('destinations')
          .insert({
            slug: 'victoria-falls',
            name: 'Transcend Tours',
            region_tag: 'Zambezi Basin · Zimbabwe',
            short_intro: 'Primary falls rim and Zambezi National Park corridor.',
            overview: 'Verified destination corridor managed by TRANSCEND TOURS (PRIVATE) LIMITED.',
            hero_image_url: '/assets/images/hero_victoria_falls_1795523621988.jpg',
            hero_image_alt: 'Transcend Tours mist plume above Zambezi gorge',
            publication_status: 'published',
          })
          .select('id')
          .single();
        if (destErr) throw destErr;
        destinationId = createdDest.id;
      }

      if (!cat?.id) {
        res.status(400).json({ error: 'No experience categories seeded in database yet.' });
        return;
      }

      const { data, error } = await supabase
        .from('experiences')
        .insert({
          supplier_id: supplier.id,
          destination_id: destinationId,
          category_id: cat.id,
          slug,
          catalog_entry_id: catalogEntryId,
          name: sanitizePlainText(input.name, 140),
          short_description: sanitizePlainText(input.shortDescription, 320),
          overview: sanitizePlainText(input.overview, 2000),
          duration_label: sanitizePlainText(input.durationLabel, 80),
          price_minor: input.priceMinor,
          starting_price_minor: input.pricingType === 'starting' ? input.startingPriceMinor : null,
          currency_code: input.currencyCode,
          pricing_type: input.pricingType,
          price_basis: input.priceBasis,
          optional_extras: input.optionalExtras,
          pricing_conditions: input.pricingConditions,
          max_capacity: input.maxCapacity,
          publication_status: 'pending_review',
        })
        .select('*')
        .single();

      if (error) throw error;
      res.status(201).json({ listing: data, listingType: 'experience' });
      return;
    }

    if (input.listingType === 'package') {
      const { data: dest } = await supabase.from('destinations').select('id').limit(1).maybeSingle();
      if (!dest?.id) {
        res.status(400).json({ error: 'Seed a destination record before adding a package.' });
        return;
      }
      if (input.pricingType === 'starting' && !input.startingPriceMinor) {
        res.status(400).json({ error: 'Starting price is required for variable package pricing.' });
        return;
      }
      if (input.pricingType === 'fixed' && input.priceMinor <= 0) {
        res.status(400).json({ error: 'Fixed package price must be greater than zero.' });
        return;
      }

      const optionalExtras = input.optionalExtras.map((extra) => ({
        id: extra.id,
        name: extra.name,
        price_minor: extra.priceMinor,
        currency_code: extra.currencyCode,
      }));

      const { data, error } = await supabase
        .from('travel_packages')
        .insert({
          supplier_id: supplier.id,
          destination_id: dest.id,
          slug,
          catalog_entry_id: catalogEntryId,
          name: sanitizePlainText(input.name, 140),
          category: sanitizePlainText(input.categorySlug || 'Custom Itineraries', 80),
          duration_label: sanitizePlainText(input.durationLabel, 80),
          overview: sanitizePlainText(input.overview, 2000),
          editorial_intro: sanitizePlainText(input.overview, 2000),
          price_minor: input.priceMinor,
          starting_price_minor: input.pricingType === 'starting' ? input.startingPriceMinor : null,
          currency_code: input.currencyCode,
          pricing_type: input.pricingType,
          price_basis: input.priceBasis,
          optional_extras: optionalExtras,
          pricing_conditions: sanitizePlainText(input.pricingConditions, 2000),
          inclusions: input.inclusions,
          exclusions: input.exclusions,
          seasonal_pricing: input.seasonalPricing,
          image_url: '/assets/images/luxury_lodge_zambezi_1795523623678.jpg',
          image_alt: sanitizePlainText(input.name, 140),
          publication_status: 'pending_review',
        })
        .select('*')
        .single();

      if (error) throw error;
      res.status(201).json({ listing: data, listingType: 'package' });
      return;
    }

    if (input.listingType === 'accommodation') {
      const { data: dest } = await supabase.from('destinations').select('id').limit(1).maybeSingle();
      if (!dest?.id) {
        res.status(400).json({ error: 'Seed a destination record before adding accommodation.' });
        return;
      }
      const { data, error } = await supabase
        .from('accommodation')
        .insert({
          supplier_id: supplier.id,
          destination_id: dest.id,
          slug,
          catalog_entry_id: catalogEntryId,
          name: sanitizePlainText(input.name, 140),
          property_type: input.propertyType ?? 'Luxury Lodges',
          location_label: sanitizePlainText(input.locationLabel || 'Transcend Tours, Zimbabwe', 120),
          description: sanitizePlainText(input.shortDescription, 320),
          editorial_overview: sanitizePlainText(input.overview, 2000),
          nightly_rate_minor: input.priceMinor,
          starting_rate_minor: input.pricingType === 'starting' ? input.startingPriceMinor : null,
          currency_code: input.currencyCode,
          pricing_type: input.pricingType,
          rate_basis: input.priceBasis === 'per_room' ? 'per_room' : input.priceBasis === 'per_couple' ? 'per_couple' : 'per_night',
          optional_extras: input.optionalExtras,
          pricing_conditions: input.pricingConditions,
          max_guests_per_unit: input.maxCapacity,
          cancellation_policy: 'Standard operator cancellation notice applies.',
          publication_status: 'pending_review',
        })
        .select('*')
        .single();
      if (error) throw error;
      res.status(201).json({ listing: data, listingType: 'accommodation' });
      return;
    }

    const { data, error } = await supabase
      .from('transport_services')
      .insert({
        supplier_id: supplier.id,
        slug,
        catalog_entry_id: catalogEntryId,
        name: sanitizePlainText(input.name, 140),
        service_type: input.transportType ?? 'private_4x4',
        summary: sanitizePlainText(input.shortDescription, 320),
        details: sanitizePlainText(input.overview, 2000),
        price_minor: input.priceMinor,
        starting_price_minor: input.pricingType === 'starting' ? input.startingPriceMinor : null,
        currency_code: input.currencyCode,
        pricing_type: input.pricingType,
        price_basis: input.priceBasis,
        optional_extras: input.optionalExtras,
        pricing_conditions: input.pricingConditions,
        max_passengers: input.maxCapacity,
        image_url: '/assets/images/transport_luxury_transfer_1795523625914.jpg',
        image_alt: sanitizePlainText(input.name, 140),
        publication_status: 'pending_review',
      })
      .select('*')
      .single();
    if (error) throw error;
    res.status(201).json({ listing: data, listingType: 'transport' });
  } catch (err) {
    handleRouteError(err, res);
  }
});

suppliersRouter.patch('/me/listings/:serviceType/:serviceId/pricing', requireAuth, async (req: AuthRequest, res) => {
  const serviceType = String(req.params.serviceType);
  const serviceId = String(req.params.serviceId);
  if (!['experience', 'accommodation', 'transport', 'package'].includes(serviceType) || !z.string().uuid().safeParse(serviceId).success) {
    res.status(400).json({ error: 'Invalid listing price update.' });
    return;
  }

  const parsed = z.object({
    priceMinor: z.number().int().min(0).max(100_000_000),
    startingPriceMinor: z.number().int().min(0).max(100_000_000).nullable().optional(),
    pricingType: z.enum(['fixed', 'starting']),
    priceBasis: z.enum(['per_person', 'per_couple', 'per_group', 'per_booking', 'per_night', 'per_room', 'per_vehicle', 'per_trip', 'per_activity']),
    currencyCode: z.enum(['USD', 'ZWG']),
    pricingConditions: z.string().max(2000).optional().default(''),
    optionalExtras: z.array(z.object({
      id: z.string().min(1).max(80),
      name: z.string().min(2).max(120),
      priceMinor: z.number().int().min(0).max(100_000_000),
      currencyCode: z.enum(['USD', 'ZWG']),
    })).max(30).optional().default([]),
    /** Associate or detach a curated catalogue entry. Omit to leave unchanged. */
    curatedEntryId: z.string().uuid().nullable().optional(),
  }).safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid package or service pricing payload', issues: parsed.error.issues });
    return;
  }

  try {
    const supabase = requireSupabaseAdmin();
    const { data: supplier } = await supabase
      .from('suppliers')
      .select('id')
      .eq('owner_user_id', req.authUser!.id)
      .maybeSingle();
    if (!supplier) {
      res.status(404).json({ error: 'Supplier profile not found.' });
      return;
    }

    const input = parsed.data;
    if (input.pricingType === 'starting' && input.startingPriceMinor == null) {
      res.status(400).json({ error: 'Starting price is required for starting-price listings.' });
      return;
    }

    const table = serviceType === 'experience'
      ? 'experiences'
      : serviceType === 'accommodation'
        ? 'accommodation'
        : serviceType === 'transport'
          ? 'transport_services'
          : 'travel_packages';

    const { data: owned } = await supabase
      .from(table)
      .select('id, supplier_id')
      .eq('id', serviceId)
      .maybeSingle();
    if (!owned || !canSupplierManageListing({ listingSupplierId: owned.supplier_id, supplierId: supplier.id })) {
      res.status(403).json({ error: 'You may only update pricing for your own listings.' });
      return;
    }

    let catalogEntryId: string | null | undefined;
    if (input.curatedEntryId !== undefined) {
      const association = await resolveCuratedAssociation(
        supabase,
        serviceType,
        input.curatedEntryId,
        serviceId,
      );
      if (!association.ok) {
        res.status(association.status).json({ error: association.error });
        return;
      }
      catalogEntryId = association.entryId;
    }

    const extras = input.optionalExtras.map((extra) => ({
      id: extra.id,
      name: extra.name,
      price_minor: extra.priceMinor,
      currency_code: extra.currencyCode,
    }));

    let update: Record<string, unknown>;
    if (serviceType === 'experience') {
      update = {
        price_minor: input.priceMinor,
        starting_price_minor: input.pricingType === 'starting' ? input.startingPriceMinor : null,
        pricing_type: input.pricingType,
        price_basis: input.priceBasis,
        currency_code: input.currencyCode,
        pricing_conditions: input.pricingConditions,
        optional_extras: extras,
      };
    } else if (serviceType === 'accommodation') {
      update = {
        nightly_rate_minor: input.priceMinor,
        starting_rate_minor: input.pricingType === 'starting' ? input.startingPriceMinor : null,
        pricing_type: input.pricingType,
        rate_basis: input.priceBasis === 'per_room' ? 'per_room' : input.priceBasis === 'per_couple' ? 'per_couple' : 'per_night',
        currency_code: input.currencyCode,
        pricing_conditions: input.pricingConditions,
        optional_extras: extras,
      };
    } else if (serviceType === 'transport') {
      update = {
        price_minor: input.priceMinor,
        starting_price_minor: input.pricingType === 'starting' ? input.startingPriceMinor : null,
        pricing_type: input.pricingType,
        price_basis: input.priceBasis,
        currency_code: input.currencyCode,
        pricing_conditions: input.pricingConditions,
        optional_extras: extras,
      };
    } else {
      update = {
        price_minor: input.pricingType === 'fixed' ? input.priceMinor : 0,
        starting_price_minor: input.pricingType === 'starting' ? input.startingPriceMinor : null,
        pricing_type: input.pricingType,
        price_basis: input.priceBasis,
        currency_code: input.currencyCode,
        pricing_conditions: input.pricingConditions,
        optional_extras: extras,
      };
    }

    if (catalogEntryId !== undefined) {
      update.catalog_entry_id = catalogEntryId;
    }

    const { data, error } = await supabase
      .from(table)
      .update(update)
      .eq('id', serviceId)
      .eq('supplier_id', supplier.id)
      .select('*')
      .single();
    if (error) throw error;

    res.json({ listing: data, listingType: serviceType });
  } catch (err) {
    handleRouteError(err, res);
  }
});

suppliersRouter.post('/me/availability', requireAuth, async (req: AuthRequest, res) => {
  const parsed = availabilitySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid availability slot payload', issues: parsed.error.issues });
    return;
  }

  try {
    const supabase = requireSupabaseAdmin();
    const userId = req.authUser!.id;
    const { data: supplier } = await supabase
      .from('suppliers')
      .select('id')
      .eq('owner_user_id', userId)
      .maybeSingle();

    if (!supplier) {
      res.status(404).json({ error: 'Supplier profile not found.' });
      return;
    }

    const input = parsed.data;
    const tableMap = {
      experience: 'experiences',
      accommodation: 'accommodation',
      transport: 'transport_services',
      package: 'travel_packages',
    } as const;

    const { data: serviceRow } = await supabase
      .from(tableMap[input.serviceType])
      .select('id, supplier_id')
      .eq('id', input.serviceId)
      .maybeSingle();

    if (!serviceRow || !canSupplierManageListing({ listingSupplierId: serviceRow.supplier_id, supplierId: supplier.id })) {
      res.status(403).json({ error: 'You may only configure availability for your own listings.' });
      return;
    }

    const { data, error } = await supabase
      .from('availability_slots')
      .upsert(
        {
          supplier_id: supplier.id,
          service_type: input.serviceType,
          service_id: input.serviceId,
          slot_date: input.slotDate,
          start_time: input.startTime ?? null,
          total_capacity: input.totalCapacity,
          price_override_minor: input.priceOverrideMinor ?? null,
          currency_code: input.currencyCode,
          status: 'open',
        },
        { onConflict: 'service_type,service_id,slot_date,start_time' },
      )
      .select('*')
      .single();

    if (error) throw error;
    res.status(201).json({ slot: data });
  } catch (err) {
    handleRouteError(err, res);
  }
});

suppliersRouter.get('/me/bookings', requireAuth, async (req: AuthRequest, res) => {
  try {
    const supabase = requireSupabaseAdmin();
    const userId = req.authUser!.id;
    const { data: supplier } = await supabase
      .from('suppliers')
      .select('id')
      .eq('owner_user_id', userId)
      .maybeSingle();

    if (!supplier) {
      res.json({ bookings: [] });
      return;
    }

    const { data, error } = await supabase
      .from('bookings')
      .select('*, booking_items(*), booking_commission_snapshots(*), booking_guests(full_name, is_lead_guest)')
      .eq('supplier_id', supplier.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json({ bookings: data ?? [] });
  } catch (err) {
    handleRouteError(err, res);
  }
});

suppliersRouter.get('/me/financials', requireAuth, async (req: AuthRequest, res) => {
  try {
    const supabase = requireSupabaseAdmin();
    const userId = req.authUser!.id;
    const { data: supplier } = await supabase
      .from('suppliers')
      .select('id')
      .eq('owner_user_id', userId)
      .maybeSingle();

    if (!supplier) {
      res.json({ settlements: [], ledgerEntries: [], totalsByCurrency: {} });
      return;
    }

    const [settlementsRes, entriesRes] = await Promise.all([
      supabase
        .from('supplier_settlement_records')
        .select('*')
        .eq('supplier_id', supplier.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('ledger_entries')
        .select('id, direction, amount_minor, currency_code, created_at, ledger_accounts(code, name)')
        .eq('supplier_id', supplier.id)
        .order('created_at', { ascending: false }),
    ]);

    if (settlementsRes.error || entriesRes.error) {
      throw settlementsRes.error || entriesRes.error;
    }

    const totalsByCurrency: Record<
      string,
      { expectedSplitMinor: number; confirmedProviderMinor: number; reconciledMinor: number }
    > = {};

    for (const row of settlementsRes.data ?? []) {
      const curr = String(row.currency_code);
      if (!totalsByCurrency[curr]) {
        totalsByCurrency[curr] = {
          expectedSplitMinor: 0,
          confirmedProviderMinor: 0,
          reconciledMinor: 0,
        };
      }
      if (row.settlement_stage === 'expected_split') {
        totalsByCurrency[curr].expectedSplitMinor += Number(row.expected_supplier_share_minor || 0);
      } else if (row.settlement_stage === 'confirmed_by_provider') {
        totalsByCurrency[curr].confirmedProviderMinor += Number(
          row.confirmed_settlement_minor ?? row.expected_supplier_share_minor ?? 0,
        );
      } else if (row.settlement_stage === 'reconciled') {
        totalsByCurrency[curr].reconciledMinor += Number(
          row.confirmed_settlement_minor ?? row.expected_supplier_share_minor ?? 0,
        );
      }
    }

    res.json({
      settlements: settlementsRes.data ?? [],
      ledgerEntries: entriesRes.data ?? [],
      totalsByCurrency,
    });
  } catch (err) {
    handleRouteError(err, res);
  }
});
