import { Link } from 'react-router-dom';
import { ArrowRight, Users, BadgeCheck, Languages, Star } from 'lucide-react';
import { IMAGE_ASSETS } from '../../config/brand';
import { SIGNATURE_TOURS, TOURS, lowestPrice, tourPrice } from '../../data/tours';
import { EditorialSectionHeader } from '../EditorialSectionHeader';
import { GlassButton } from '../GlassButton';
import { ResilientImage } from '../ResilientImage';
import { TourCard } from '../TourCard';
import { WhatsAppButton } from '../WhatsAppButton';

const TRUST_POINTS = [
  { icon: Users, title: 'Small groups only', text: 'Private and small-group tours. No 30-seat buses.' },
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
            subtitle="Most of our tours happen in Zambezi National Park, a few minutes from town, in an open 4x4 with a local guide. These are the ones we'd put first."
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
    name: 'Chobe, Botswana',
    text: "Elephant country, across the border at Kasane. Day trips, half-day express safaris, or a night in a lodge or under canvas.",
    category: 'Chobe & Botswana',
    from: lowestPrice('Chobe & Botswana'),
    image: IMAGE_ASSETS.zambeziCruise,
    alt: 'Safari boat on the river at sunset',
  },
  {
    name: 'Hwange National Park',
    text: "Zimbabwe's largest national park. Come for the day, or spend a few nights camping.",
    category: 'Hwange & Beyond',
    from: tourPrice('hwange-day-trip'),
    image: IMAGE_ASSETS.safariWildlife,
    alt: 'Elephants walking through savannah grass',
  },
  {
    name: 'Okavango Delta',
    text: 'Glide through the Delta in a mokoro, a traditional dugout canoe, on a day trip from Maun.',
    category: 'Chobe & Botswana',
    from: tourPrice('okavango-delta-mokoro-day-trip-maun'),
    image: IMAGE_ASSETS.safariCamp,
    alt: 'Tented safari camp',
  },
] as const;

export function BeyondVictoriaFalls() {
  return (
    <section aria-label="Beyond Victoria Falls" className="py-20 lg:py-28 bg-[#102D25] text-[#F6F4ED]">
      <div className="mx-auto max-w-[1380px] px-6 sm:px-10 space-y-12">
        <EditorialSectionHeader
          theme="dark"
          eyebrow="Beyond Victoria Falls"
          title="Got more than a couple of days?"
          subtitle="All our tours leave from Victoria Falls, Kasane or Livingstone, so adding a day in Botswana or a few nights in Hwange is easy."
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {BEYOND.map((item) => (
            <Link
              key={item.name}
              to={`/tours?category=${encodeURIComponent(item.category)}`}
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
                    View trips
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
  { n: '02', title: 'Message us', text: "On WhatsApp or by email. You'll talk to our team in Victoria Falls, not a booking agent." },
  { n: '03', title: 'We confirm', text: "We confirm the price, what's included, your pick-up time and how to pay. Then you just turn up." },
];

export function HowBookingWorks() {
  return (
    <section aria-label="How booking works" className="py-20 lg:py-24 bg-[#FFFFFF] border-b border-[#E7E4DA]">
      <div className="mx-auto max-w-[1380px] px-6 sm:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        <div className="lg:col-span-4 space-y-5">
          <EditorialSectionHeader
            eyebrow="Booking"
            title="Simple planning. No middlemen."
            subtitle="Booking direct means you deal with the people who'll actually be driving you."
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
