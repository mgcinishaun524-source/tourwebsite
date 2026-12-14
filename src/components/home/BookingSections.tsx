import { Link } from 'react-router-dom';
import { ArrowRight, Users, BadgeCheck, Languages, Star } from 'lucide-react';
import { IMAGE_ASSETS } from '../../config/brand';
import { COMBOS, DAY_PACKAGES, SIGNATURE_TOURS, TOURS, tourPrice } from '../../data/tours';
import { EditorialSectionHeader } from '../EditorialSectionHeader';
import { GlassButton } from '../GlassButton';
import { ResilientImage } from '../ResilientImage';
import { TourCard } from '../TourCard';
import { WhatsAppButton } from '../WhatsAppButton';

const TRUST_POINTS = [
  { icon: Users, title: 'Trusted operators', text: 'Activities run by Shearwater Victoria Falls and partners.' },
  { icon: BadgeCheck, title: 'Licensed local team', text: 'Run by our own team, based in Victoria Falls.' },
  { icon: Languages, title: 'Four languages', text: 'Help in English, German, Spanish and French.' },
  { icon: Star, title: 'Reviewed by travellers', text: 'On SafariBookings, Viator and GetYourGuide.' },
];

export function TrustStrip() {
  return (
    <section aria-label="Why book with us" className="bg-[#FFFFFF] border-b border-[#E7E4DA]">
      <ul className="mx-auto max-w-[1380px] px-6 sm:px-10 py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {TRUST_POINTS.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-start gap-3">
            <Icon className="w-5 h-5 mt-0.5 shrink-0 text-[#244B3A] stroke-[1.5]" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[#102D25]">{title}</p>
              <p className="text-sm text-[#5B655E] leading-relaxed">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function SignatureTours() {
  return (
    <section aria-label="Signature experiences" className="py-20 lg:py-28 bg-[#F6F4ED] border-b border-[#E7E4DA]">
      <div className="mx-auto max-w-[1380px] px-6 sm:px-10 space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <EditorialSectionHeader
            eyebrow="Signature experiences"
            title="What we're known for"
            subtitle="The activities people book first, from the bridge and the river to the bush."
          />
          <GlassButton to="/tours" variant="forest" className="self-start lg:self-auto">
            <span>See all {TOURS.length} tours &amp; prices</span>
            <ArrowRight className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
          </GlassButton>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {SIGNATURE_TOURS.map((tour) => (
            <TourCard key={tour.slug} tour={tour} compact />
          ))}
        </div>
      </div>
    </section>
  );
}

const BEYOND = [
  {
    name: 'Day packages',
    text: 'Sunset cruise, guided tour of the Falls and more, planned as one day with lunch and your ride back to the hotel.',
    href: '/tours#packages',
    cta: 'See the packages',
    from: Math.min(...DAY_PACKAGES.map((p) => p.priceUsd)),
    image: IMAGE_ASSETS.rainforestWalk,
    alt: 'Rainforest path beside Victoria Falls',
  },
  {
    name: 'Combos',
    text: 'Two or three activities together for less, like the Big Air Experience: bridge swing, bridge slide and bungee.',
    href: '/tours#combos',
    cta: 'See the combos',
    from: Math.min(...COMBOS.map((c) => c.priceUsd)),
    image: IMAGE_ASSETS.whiteWaterRafting,
    alt: 'Rafting through the rapids of the Zambezi',
  },
  {
    name: 'Chobe, Botswana',
    text: 'A full day across the border in Chobe National Park, one of the best places in Africa to see elephants.',
    href: '/tours#chobe-day-trip',
    cta: 'See the day trip',
    from: tourPrice('chobe-day-trip'),
    image: IMAGE_ASSETS.safariCamp,
    alt: 'Bush camp in Chobe',
  },
] as const;

export function BeyondVictoriaFalls() {
  return (
    <section aria-label="Packages, combos and day trips" className="py-20 lg:py-28 bg-[#102D25] text-[#F6F4ED]">
      <div className="mx-auto max-w-[1380px] px-6 sm:px-10 space-y-12">
        <EditorialSectionHeader
          theme="dark"
          eyebrow="Make a day of it"
          title="Packages, combos and day trips"
          subtitle="Book activities together and pay less, or let a day package plan the whole day for you."
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {BEYOND.map((item) => (
            <Link
              key={item.name}
              to={item.href}
              className="group block border border-[#FFFFFF]/14 hover:border-[#D9C397]/70 transition-colors"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#18392F]">
                <ResilientImage
                  src={item.image}
                  alt={item.alt}
                  className="w-full h-full"
                  imgClassName="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-6 space-y-3">
                <h3 className="font-serif text-2xl leading-snug">{item.name}</h3>
                <p className="text-sm text-[#F6F4ED]/80 leading-relaxed">{item.text}</p>
                <p className="flex items-center justify-between pt-2 text-sm">
                  {item.from != null && <span className="text-[#D9C397]">From US${item.from}</span>}
                  <span className="inline-flex items-center gap-1.5 text-[#F6F4ED]">
                    {item.cta}
                    <ArrowRight className="w-4 h-4 stroke-[1.5] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  { n: '01', title: 'Pick a tour', text: 'Browse the tours and prices, or just tell us what you want to see and how long you have.' },
  { n: '02', title: 'Message us', text: "On WhatsApp or by email. You'll deal with our team in Victoria Falls from start to finish." },
  { n: '03', title: 'We confirm', text: "We confirm the price, what's included, your pick-up time and how to pay. Then you just turn up." },
];

export function HowBookingWorks() {
  return (
    <section aria-label="How booking works" className="py-20 lg:py-24 bg-[#FFFFFF] border-b border-[#E7E4DA]">
      <div className="mx-auto max-w-[1380px] px-6 sm:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        <div className="lg:col-span-4 space-y-5">
          <EditorialSectionHeader
            eyebrow="Booking"
            title="Simple planning, one team."
            subtitle="One message to us books everything: activities, combos, packages and transfers."
          />
          <WhatsAppButton
            label="Message us on WhatsApp"
            message="Hello, I'd like to book a safari in Victoria Falls."
          />
        </div>
        <ol className="lg:col-span-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          {STEPS.map((step) => (
            <li key={step.n} className="border-t border-[#102D25]/25 pt-5 space-y-2">
              <span className="block font-serif text-3xl text-[#D9C397] tabular-nums">{step.n}</span>
              <h3 className="font-serif text-xl text-[#102D25]">{step.title}</h3>
              <p className="text-sm text-[#26342D] leading-relaxed">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
