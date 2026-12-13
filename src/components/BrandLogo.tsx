import { BRAND_CONFIG } from '../config/brand';

/**
 * Transcend Tours logo ("Flowing T", direction B4).
 *
 * The mark: the crossbar is the lip of the falls, three curving strokes are the
 * water falling, and the gold line is the Zambezi. Ink follows `currentColor`
 * so the logo picks up hover colours; the river stays sand gold.
 *
 * Standalone files (outlined SVG, PNG, icons) live in public/brand/.
 */
interface BrandMarkProps {
  className?: string;
  /** Thicker strokes for small sizes (under ~28px). */
  bold?: boolean;
}

export function BrandMark({ className = 'w-8 h-8', bold = false }: BrandMarkProps) {
  const w = bold ? 1.35 : 1;
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true" focusable="false">
      <path d="M10 13 H54" stroke="currentColor" strokeWidth={4.2 * w} strokeLinecap="round" />
      <path
        d="M26 14 C26 28 22 37 24 51 M32 14 C32 30 32 40 32 55 M38 14 C38 28 42 37 40 51"
        stroke="currentColor"
        strokeWidth={3.2 * w}
        strokeLinecap="round"
      />
      <path
        d="M16 59 q4 -3 8 0 t8 0 t8 0 t8 0"
        stroke="#D9C397"
        strokeWidth={2.4 * w}
        strokeLinecap="round"
      />
    </svg>
  );
}

interface BrandLogoProps {
  /** compact: header and menus. full: footer, with "Victoria Falls". */
  size?: 'compact' | 'full';
  className?: string;
}

export function BrandLogo({ size = 'compact', className = '' }: BrandLogoProps) {
  const full = size === 'full';
  return (
    <span className={`inline-flex items-center ${full ? 'gap-3.5' : 'gap-2.5'} ${className}`}>
      <BrandMark className={full ? 'w-12 h-12 shrink-0' : 'w-8 h-8 sm:w-9 sm:h-9 shrink-0'} />
      <span className="flex flex-col leading-none" aria-hidden="true">
        <span
          className={`font-logo font-semibold tracking-[0.16em] ${
            full ? 'text-[1.75rem]' : 'text-[1.05rem] sm:text-[1.2rem]'
          }`}
        >
          TRANSCEND
        </span>
        <span
          className={`font-sans font-semibold text-[#D9C397] ${
            full ? 'mt-1.5 text-[0.62rem] tracking-[0.32em]' : 'mt-1 text-[0.55rem] tracking-[0.34em]'
          }`}
        >
          {full ? 'TOURS · VICTORIA FALLS' : 'TOURS'}
        </span>
      </span>
      <span className="sr-only">{BRAND_CONFIG.brandName}</span>
    </span>
  );
}
