import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Users, MapPin, Languages, MessageCircle } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SegmentedFilterTabs } from '../components/SegmentedFilterTabs';
import { TourCard } from '../components/TourCard';
import { CombosAndPackages } from '../components/CombosAndPackages';
import { WhatsAppButton } from '../components/WhatsAppButton';
import { GlassButton } from '../components/GlassButton';
import { useFlipFilter } from '../hooks/useFlipFilter';
import { TOURS, TOUR_CATEGORIES, TourCategory } from '../data/tours';
import { absoluteUrl, breadcrumbJsonLd, usePageMeta } from '../lib/seo';

const FACTS = [
  { icon: Users, text: 'Activities run by Shearwater Victoria Falls and trusted partners' },
  { icon: MapPin, text: 'Hotel transfers available across Victoria Falls and Livingstone' },
  { icon: Languages, text: 'Help in English, German, Spanish & French' },
  { icon: MessageCircle, text: 'Book with our team on WhatsApp or by email' },
];

export function ToursPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const param = searchParams.get('category');
  const isValid = TOUR_CATEGORIES.includes(param as TourCategory);
  const [selected, setSelected] = useState<'All' | TourCategory>(isValid ? (param as TourCategory) : 'All');
  const { containerRef, captureFlipState } = useFlipFilter(selected);

  useEffect(() => {
    if (isValid && param) setSelected(param as TourCategory);
  }, [param, isValid]);

  // Deep links such as /tours#flight-of-angels or /tours#packages scroll to that spot.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const t = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 400);
    return () => window.clearTimeout(t);
  }, []);

  const itemListJsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Victoria Falls tours and safaris',
      itemListElement: TOURS.map((t, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': 'TouristTrip',
          name: t.name,
          description: t.summary,
          url: absoluteUrl(`/tours#${t.slug}`),
        },
      })),
    }),
    [],
  );

  usePageMeta({
    title: 'Victoria Falls Tours & Safari Prices',
    description: `2027 prices for ${TOURS.length} Victoria Falls activities, combos and day packages: bungee, helicopter flights, rafting, Zambezi cruises, game drives, Chobe day trips, guided Falls tours and transfers.`,
    path: '/tours',
    jsonLd: [
      itemListJsonLd,
      breadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Tours & Prices', path: '/tours' },
      ]),
    ],
  });

  const handleChange = (val: string) => {
    captureFlipState();
    setSelected(val as 'All' | TourCategory);
    const next = new URLSearchParams(searchParams);
    if (val === 'All') next.delete('category');
    else next.set('category', val);
    setSearchParams(next, { replace: true, preventScrollReset: true });
  };

  const filtered = selected === 'All' ? TOURS : TOURS.filter((t) => t.category === selected);

  const tabOptions = [
    { value: 'All', label: `All tours (${TOURS.length})` },
    ...TOUR_CATEGORIES.map((c) => ({
      value: c,
      label: `${c} (${TOURS.filter((t) => t.category === c).length})`,
    })),
  ];

  return (
    <div>
      <section className="pt-32 pb-14 lg:pt-40 lg:pb-20 bg-[#102D25] text-[#F6F4ED]">
        <div className="mx-auto max-w-[1380px] px-6 sm:px-10 space-y-8">
          <Breadcrumbs theme="dark" items={[{ label: 'Tours & Prices' }]} />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-7 space-y-5">
              <span className="block text-xs uppercase tracking-[0.22em] text-[#D9C397]">
                2027 Tours & Prices · Victoria Falls
              </span>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.5rem] font-normal leading-[1.08]">
                Everything to do in Victoria Falls, in one place
              </h1>
              <p className="text-base sm:text-lg text-[#F6F4ED]/80 leading-relaxed max-w-2xl">
                Bungee and the bridge swing, helicopter flights, rafting, Zambezi cruises, game drives
                and Chobe day trips. Book one activity, save with a combo, or let a day package plan the
                whole day for you.
              </p>
            </div>
            <ul className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-[#F6F4ED]/85">
              {FACTS.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-3 border-t border-[#FFFFFF]/14 pt-3">
                  <Icon className="w-4 h-4 mt-0.5 shrink-0 text-[#D9C397] stroke-[1.5]" aria-hidden="true" />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-20 bg-[#F6F4ED]">
        <div className="mx-auto max-w-[1380px] px-6 sm:px-10">
          <div className="mb-16">
            <CombosAndPackages />
          </div>

          <h2 id="activities" className="scroll-mt-28 font-serif text-3xl sm:text-4xl text-[#102D25] leading-tight mb-6">
            All activities
          </h2>
          <div className="mb-10 pb-6 border-b border-[#E7E4DA]">
            <SegmentedFilterTabs
              options={tabOptions}
              value={selected}
              onChange={handleChange}
              ariaLabel="Tour categories"
              layoutId="tours-filter-pill"
            />
          </div>

          <div ref={containerRef} className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filtered.map((tour) => (
              <TourCard key={tour.slug} tour={tour} />
            ))}
          </div>

          <p className="mt-10 text-xs text-[#788078] max-w-3xl leading-relaxed">
            Prices are in US dollars. National park, government fees and fuel surcharges are payable on
            some activities, as shown on each one. We confirm the final price, pick-up time and
            availability when you book.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-20 bg-[#FFFFFF] border-t border-[#E7E4DA]">
        <div className="mx-auto max-w-[1100px] px-6 sm:px-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl">
            <h2 className="font-serif text-3xl text-[#102D25] leading-tight">
              Not sure which to choose?
            </h2>
            <p className="text-base text-[#26342D] leading-relaxed">
              Tell us your dates, who's travelling and what you'd love to see. We'll suggest a plan
              that fits, whether that's one sunset cruise or a full day package with transfers
              included.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <GlassButton to="/book" variant="forest">
              <span>Plan my trip</span>
            </GlassButton>
            <WhatsAppButton
              variant="outline"
              label="Message us on WhatsApp"
              message="Hello, I'm planning a trip to Victoria Falls and would like help choosing tours."
            />
          </div>
        </div>
      </section>
    </div>
  );
}
