import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { COMBOS, DAY_PACKAGES, TICK_IT_ACTIVITIES } from '../data/tours';

function bookHref(name: string) {
  return `/book?interest=${encodeURIComponent(name)}`;
}

const bookClass =
  'inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#102D25] text-[#F6F4ED] text-sm font-medium hover:bg-[#18392F] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9C397]';

/** Day packages (Platinum → Bronze) and combo deals, from the 2027 price list. */
export function CombosAndPackages() {
  return (
    <div className="space-y-16">
      <section id="packages" aria-labelledby="packages-title" className="scroll-mt-28 space-y-6">
        <div className="space-y-2 max-w-2xl">
          <h2 id="packages-title" className="font-serif text-3xl sm:text-4xl text-[#102D25] leading-tight">
            Day packages
          </h2>
          <p className="text-base text-[#26342D] leading-relaxed">
            Your Victoria Falls day, sorted. Every package includes a Zambezi sunset cruise and gets
            you back to your hotel at the end.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {DAY_PACKAGES.map((p) => (
            <article
              key={p.slug}
              id={p.slug}
              className={`flex flex-col p-6 border scroll-mt-28 ${
                p.tier === 'Platinum'
                  ? 'bg-[#102D25] text-[#F6F4ED] border-[#102D25]'
                  : 'bg-[#FFFFFF] text-[#102D25] border-[#E7E4DA]'
              }`}
            >
              <p
                className={`text-[11px] uppercase tracking-[0.16em] font-semibold ${
                  p.tier === 'Platinum' ? 'text-[#D9C397]' : 'text-[#7E5F2E]'
                }`}
              >
                {p.tier} · {p.products} activities
              </p>
              <h3 className="mt-2 font-serif text-2xl leading-snug">{p.name}</h3>
              <p className="mt-3 font-serif text-3xl leading-none">US${p.priceUsd}</p>
              <ul className="mt-5 space-y-2 text-sm leading-snug flex-1">
                {p.includes.map((item) => (
                  <li key={item} className="flex gap-2">
                    <Check
                      className={`w-4 h-4 mt-0.5 shrink-0 stroke-[1.75] ${
                        p.tier === 'Platinum' ? 'text-[#D9C397]' : 'text-[#244B3A]'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <Link
                to={bookHref(`${p.tier} package: ${p.name}`)}
                className={`mt-6 self-start ${
                  p.tier === 'Platinum'
                    ? 'inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#D9C397] text-[#102D25] text-sm font-medium hover:bg-[#E5D3AD] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F6F4ED]'
                    : bookClass
                }`}
                aria-label={`Book the ${p.tier} package`}
              >
                Book
                <ArrowRight className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section id="combos" aria-labelledby="combos-title" className="scroll-mt-28 space-y-6">
        <div className="space-y-2 max-w-2xl">
          <h2 id="combos-title" className="font-serif text-3xl sm:text-4xl text-[#102D25] leading-tight">
            Combos: save when you combine
          </h2>
          <p className="text-base text-[#26342D] leading-relaxed">
            Two or three activities booked together for less than paying for each one.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {COMBOS.map((c) => (
            <article
              key={c.slug}
              id={c.slug}
              className="flex flex-col p-6 bg-[#FFFFFF] border border-[#E7E4DA] scroll-mt-28"
            >
              <h3 className="font-serif text-xl text-[#102D25] leading-snug">{c.name}</h3>
              <p className="mt-2 text-sm text-[#26342D] leading-relaxed flex-1">{c.includes}</p>
              {c.fees && <p className="mt-2 text-xs text-[#5B655E]">{c.fees}</p>}
              <div className="mt-5 pt-4 border-t border-[#E7E4DA] flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="font-serif text-2xl text-[#102D25] leading-none">
                    {c.wasUsd != null && (
                      <s className="mr-2 text-base text-[#788078]" aria-label={`was US$${c.wasUsd}`}>
                        US${c.wasUsd}
                      </s>
                    )}
                    US${c.priceUsd}
                  </p>
                  {c.saveUsd != null && (
                    <p className="mt-1 text-xs font-semibold text-[#7E5F2E]">Save US${c.saveUsd}</p>
                  )}
                </div>
                <Link to={bookHref(c.name)} className={bookClass} aria-label={`Book ${c.name}`}>
                  Book
                  <ArrowRight className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
        <div className="p-5 bg-[#FFFFFF] border border-[#E7E4DA]">
          <p className="text-sm font-semibold text-[#102D25]">Choose from these for Tick It To Adventure</p>
          <p className="mt-2 text-sm text-[#26342D] leading-relaxed">{TICK_IT_ACTIVITIES.join(' · ')}</p>
        </div>
      </section>
    </div>
  );
}
