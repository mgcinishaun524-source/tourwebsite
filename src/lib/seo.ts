import { useEffect } from 'react';
import { BRAND_CONFIG, IMAGE_ASSETS } from '../config/brand';

/**
 * Public origin used for canonical URLs, og:url and JSON-LD.
 * Set VITE_SITE_URL (e.g. https://transcendtours.co.zw) in production so
 * canonicals never point at a preview or Cloud Run host.
 */
export const SITE_URL = (
  (import.meta.env.VITE_SITE_URL as string | undefined)?.trim() ||
  (typeof window !== 'undefined' ? window.location.origin : '')
).replace(/\/$/, '');

export const DEFAULT_DESCRIPTION =
  'Victoria Falls helicopter flights, Zambezi sunset cruises, rainforest walks, Batoka Gorge rafting and safaris in Zambezi National Park, booked with Transcend Tours in Zimbabwe.';

export type JsonLd = Record<string, unknown>;

export interface PageMeta {
  /** Page-specific title. The brand is appended automatically. */
  title: string;
  description?: string;
  /** Path for the canonical URL, e.g. "/experiences". Defaults to the current path. */
  path?: string;
  /** Relative or absolute image URL for social previews. */
  image?: string;
  /** Keep private or transactional pages out of search results. */
  noindex?: boolean;
  /** Page-level structured data. */
  jsonLd?: JsonLd | JsonLd[];
}

export function absoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return `${SITE_URL}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

const PAGE_JSONLD_ID = 'page-jsonld';

/** Sets title, description, canonical, Open Graph, robots and JSON-LD for the current route. */
export function usePageMeta({ title, description, path, image, noindex, jsonLd }: PageMeta) {
  const jsonLdString = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    const fullTitle =
      title === BRAND_CONFIG.brandName ? title : `${title} | ${BRAND_CONFIG.brandName}`;
    const desc = description || DEFAULT_DESCRIPTION;
    const url = absoluteUrl(path ?? window.location.pathname);
    const img = absoluteUrl(image || IMAGE_ASSETS.heroFalls);

    document.title = fullTitle;
    upsertMeta('name', 'description', desc);
    upsertMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');
    upsertLink('canonical', url);
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', desc);
    upsertMeta('property', 'og:url', url);
    upsertMeta('property', 'og:image', img);
    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', desc);
    upsertMeta('name', 'twitter:image', img);

    document.getElementById(PAGE_JSONLD_ID)?.remove();
    if (jsonLdString) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = PAGE_JSONLD_ID;
      script.textContent = jsonLdString;
      document.head.appendChild(script);
    }
  }, [title, description, path, image, noindex, jsonLdString]);
}

/** Organisation details. Telephone is the WhatsApp line; add the street address once confirmed. */
export function organizationJsonLd(): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    '@id': `${SITE_URL}/#organization`,
    name: BRAND_CONFIG.brandName,
    legalName: BRAND_CONFIG.legalEntityName,
    telephone: `+${BRAND_CONFIG.contact.whatsappNumberPlaceholder}`,
    url: `${SITE_URL}/`,
    logo: absoluteUrl('/brand/transcend-tours-icon-512.png'),
    description: DEFAULT_DESCRIPTION,
    image: absoluteUrl(IMAGE_ASSETS.heroFalls),
    areaServed: [
      { '@type': 'Place', name: 'Victoria Falls, Zimbabwe' },
      { '@type': 'Place', name: 'Livingstone, Zambia' },
      { '@type': 'Place', name: 'Zambezi National Park' },
    ],
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function touristTripJsonLd(input: {
  name: string;
  description: string;
  path: string;
  image: string;
  touristType?: string;
}): JsonLd {
  // No `offers` until prices are live and verified: showcase prices are illustrative.
  return {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    name: input.name,
    description: input.description,
    url: absoluteUrl(input.path),
    image: absoluteUrl(input.image),
    ...(input.touristType ? { touristType: input.touristType } : {}),
    provider: { '@id': `${SITE_URL}/#organization` },
  };
}

export function touristDestinationJsonLd(input: {
  name: string;
  description: string;
  path: string;
  image: string;
}): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'TouristDestination',
    name: input.name,
    description: input.description,
    url: absoluteUrl(input.path),
    image: absoluteUrl(input.image),
  };
}

export function articleJsonLd(input: {
  headline: string;
  description: string;
  path: string;
  image: string;
}): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: input.headline,
    description: input.description,
    url: absoluteUrl(input.path),
    image: absoluteUrl(input.image),
    publisher: { '@id': `${SITE_URL}/#organization` },
  };
}

export function faqJsonLd(items: { q: string; a: string }[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
}
