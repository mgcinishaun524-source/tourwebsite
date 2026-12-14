import { Link } from 'react-router-dom';
import { Clock, CalendarDays, ArrowRight } from 'lucide-react';
import { ResilientImage } from './ResilientImage';
import { WhatsAppButton } from './WhatsAppButton';
import { Tour, formatTourPrice } from '../data/tours';

interface TourCardProps {
  tour: Tour;
  /** Compact cards drop the WhatsApp button (used in home page rails). */
  compact?: boolean;
}

export function TourCard({ tour, compact = false }: TourCardProps) {
  const bookHref = `/book?interest=${encodeURIComponent(tour.name)}`;

  return (
    <article
      id={tour.slug}
      data-flip-item
      className="group flex flex-col h-full bg-[#FFFFFF] border border-[#E7E4DA] hover:border-[#D9C397] transition-colors duration-300"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-[#102D25]">
        <ResilientImage
          src={tour.image}
          alt={tour.imageAlt}
          className="w-full h-full"
          imgClassName="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
        />
        {tour.signature && (
          <span className="absolute top-3 left-3 px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] font-semibold bg-[#102D25] text-[#D9C397]">
            Signature
          </span>
        )}
        {tour.onRequest && (
          <span className="absolute top-3 right-3 px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] font-semibold bg-[#F6F4ED] text-[#102D25]">
            On request
          </span>
        )}
      </div>

      <div className="flex flex-col flex-1 p-5 sm:p-6 gap-3">
        <span className="text-[11px] uppercase tracking-[0.16em] text-[#244B3A] font-semibold">
          {tour.category}
        </span>
        <h3 className="font-serif text-xl sm:text-[1.4rem] text-[#102D25] leading-snug">{tour.name}</h3>

        {(tour.duration || tour.days) && (
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#5B655E]">
            {tour.duration && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
                {tour.duration}
              </span>
            )}
            {tour.days && (
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
                {tour.days}
              </span>
            )}
          </div>
        )}

        <p className="text-sm text-[#26342D] leading-relaxed flex-1">{tour.summary}</p>
        {tour.fees && <p className="text-xs text-[#5B655E] leading-snug">{tour.fees}</p>}

        <div className="pt-4 mt-1 border-t border-[#E7E4DA] flex flex-wrap items-center justify-between gap-3">
          <p className="font-serif text-2xl text-[#102D25] leading-none">
            {tour.wasUsd != null && (
              <s className="mr-2 text-base text-[#788078]" aria-label={`was US$${tour.wasUsd}`}>
                US${tour.wasUsd}
              </s>
            )}
            {formatTourPrice(tour)}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={bookHref}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#102D25] text-[#F6F4ED] text-sm font-medium hover:bg-[#18392F] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9C397]"
              aria-label={`Book ${tour.name}`}
            >
              Book
              <ArrowRight className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
            </Link>
            {!compact && (
              <WhatsAppButton
                variant="outline"
                label="Ask"
                className="!px-4 !py-2.5"
                message={`Hello, I'd like to book the ${tour.name}. Is it available on my dates?`}
              />
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
