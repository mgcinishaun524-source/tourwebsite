import { IMAGE_ASSETS } from '../config/brand';
import { TRANSPORT_SERVICES } from '../data/siteData';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { EditorialSectionHeader } from '../components/EditorialSectionHeader';

const VEHICLE_GALLERY = [
  { src: '/assets/images/vehicle-side.jpg', alt: 'Side view of the Transcend Tours vehicle', caption: 'Plenty of room for you and your bags.' },
  { src: '/assets/images/vehicle-front-angle.jpg', alt: 'Front three-quarter view of the Transcend Tours vehicle', caption: 'Our branded Toyota Alphard.' },
  { src: '/assets/images/vehicle-front.jpg', alt: 'Front view of the Transcend Tours vehicle', caption: 'Easy to spot at arrivals.' },
  { src: '/assets/images/vehicle-rear-angle.jpg', alt: 'Rear three-quarter view of the Transcend Tours vehicle', caption: 'Transcend Tours livery, front to back.' },
  { src: '/assets/images/vehicle-rear.jpg', alt: 'Rear view of the Transcend Tours vehicle', caption: 'Logo on the tailgate too.' },
];
import { EnquiryForm } from '../components/EnquiryForm';
import { WhatsAppButton } from '../components/WhatsAppButton';
import { useLiveCatalog } from '../hooks/useLiveCatalog';
import { formatLiveOfferingPrice } from '../lib/money';
import { MaskRevealImage } from '../components/motion/MaskRevealImage';
import { SplitTextReveal } from '../components/motion/SplitTextReveal';
import { usePageMeta } from '../lib/seo';

const CORRIDOR_AIRFIELDS = [
  { code: 'VFA', name: 'Victoria Falls International Airport (VFA), Zimbabwe', note: 'Primary hub · ~25 min road transfer to town & lodges' },
  { code: 'LVI', name: 'Harry Mwanga Nkumbula, Livingstone', note: 'Cross-border gateway · Bridge & customs assistance' },
  { code: 'BBK', name: 'Kasane Airport, Botswana', note: 'Chobe confluence · Kazungula road corridor transfers' },
];

export function TransportPage() {
  usePageMeta({ title: 'Victoria Falls Airport Transfers & Transport', description: 'Private transfers from Victoria Falls (VFA), Livingstone (LVI) and Kasane (BBK) airports, plus transport between lodges, jetties and park gates.', path: '/transport' });
  const { transportBySlug } = useLiveCatalog();
  return (
    <div>
      {/* Precision Ground Logistics Opening with Airfield Corridor Strip */}
      <section className="pt-36 pb-16 lg:pt-44 lg:pb-20 bg-[#102D25] text-[#F6F4ED]">
        <div className="mx-auto max-w-[1380px] px-6 sm:px-10 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-7 space-y-5">
              <Breadcrumbs theme="dark" items={[{ label: 'Transport & Transfers' }]} />
              <span className="block text-xs uppercase tracking-[0.22em] text-[#D9C397]">
                Seamless Ground Mobility
              </span>
              <SplitTextReveal
                as="h1"
                mode="words"
                trigger="mount"
                text="Airport Transfers, Chauffeurs & Ground Logistics"
                className="font-serif text-4xl sm:text-5xl lg:text-[3.75rem] font-normal leading-[1.08]"
              />
              <p className="text-base text-[#F6F4ED]/82 leading-relaxed max-w-2xl">
                Airport pick-ups and private transfers in our own Transcend Tours vehicles, with shuttles and vehicle hire arranged through licensed local partners.
              </p>
            </div>

            <div className="lg:col-span-5 aspect-[16/10] overflow-hidden border border-[#FFFFFF]/14 bg-[#18392F]">
              <MaskRevealImage
                src={IMAGE_ASSETS.vehicleHero}
                alt="Transcend Tours branded Toyota Alphard in white, green and gold"
                variant="curtain"
                priority
                className="w-full h-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 border-t border-[#FFFFFF]/14 pt-8 gap-8">
            {CORRIDOR_AIRFIELDS.map((hub) => (
              <div key={hub.code} className="space-y-1.5">
                <span className="block font-serif text-2xl text-[#D9C397]">{hub.code}</span>
                <p className="text-sm font-medium text-[#F6F4ED]">{hub.name}</p>
                <p className="text-xs text-[#F6F4ED]/68 leading-relaxed">{hub.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Precision Horizontal Transport Services Ledger */}
      <section className="py-16 lg:py-24 bg-[#F6F4ED]">
        <div className="mx-auto max-w-[1380px] px-6 sm:px-10 space-y-14">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E7E4DA]">
            <EditorialSectionHeader
              eyebrow="Transport Services"
              title="Punctual Connections Across Airfields, Lodges & Borders"
            />
            <p className="text-xs text-[#788078] max-w-md leading-relaxed">
              Airport and private transfers run in our own branded vehicles. Shared shuttles and self-drive hire are arranged with licensed local operators.
            </p>
          </div>

          <div className="divide-y divide-[#E7E4DA] border-b border-[#E7E4DA]">
            {TRANSPORT_SERVICES.map((service, idx) => (
              <article
                key={service.id}
                className="group py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
              >
                <div className="lg:col-span-5 aspect-[16/10] overflow-hidden border border-[#E7E4DA] bg-[#102D25]">
                  <MaskRevealImage
                    src={service.image}
                    alt={service.imageAlt}
                    variant={idx % 2 === 0 ? 'curtain' : 'diagonal'}
                    className="w-full h-full"
                  />
                </div>

                <div className="lg:col-span-7 space-y-4">
                  <span className="block text-xs uppercase tracking-[0.18em] text-[#244B3A] font-semibold tabular-nums">
                    0{idx + 1} · {service.category}
                  </span>
                  <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#102D25]">
                    {service.name}
                  </h2>
                  <p className="text-base text-[#26342D] leading-relaxed max-w-2xl">
                    {service.summary}
                  </p>
                  {(() => {
                    const live = transportBySlug.get(service.id);
                    const price = live ? formatLiveOfferingPrice(live) : null;
                    return (
                      <p className="font-serif text-2xl text-[#102D25] leading-tight">
                        {price || 'Request a Quote'}
                      </p>
                    );
                  })()}
                  <p className="text-sm text-[#788078] leading-relaxed max-w-2xl">
                    {service.details}
                  </p>

                  <div className="pt-4 border-t border-[#E7E4DA] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <span className="text-[#102D25] font-medium">
                      Capacity: {service.capacityPlaceholder}
                    </span>
                    <span className="text-[#788078]">{service.operationalNote}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Our vehicles */}
      <section className="py-16 lg:py-24 bg-[#FFFFFF] border-t border-[#E7E4DA]">
        <div className="mx-auto max-w-[1380px] px-6 sm:px-10">
          <EditorialSectionHeader
            eyebrow="Our vehicles"
            title="Look out for the Transcend Tours van"
            subtitle="White, green and gold, with our logo on the side. This is what will be waiting for you at arrivals."
            className="mb-10"
          />
          <div className="space-y-4">
            <figure>
              <img
                src={VEHICLE_GALLERY[0].src}
                alt={VEHICLE_GALLERY[0].alt}
                loading="lazy"
                className="w-full h-auto border border-[#E7E4DA]"
              />
            </figure>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {VEHICLE_GALLERY.slice(1).map((img) => (
                <figure key={img.src} className="space-y-2">
                  <img
                    src={img.src}
                    alt={img.alt}
                    loading="lazy"
                    className="w-full aspect-[2/1] object-cover border border-[#E7E4DA]"
                  />
                  <figcaption className="text-xs text-[#788078]">{img.caption}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Transport Enquiry Form */}
      <section className="py-16 lg:py-24 bg-[#FFFFFF] border-t border-[#E7E4DA]">
        <div className="mx-auto max-w-[1380px] px-6 sm:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-6">
            <EditorialSectionHeader
              eyebrow="Transfer Coordination"
              title="Request a Ground Transport Quote"
              subtitle="Share your flight arrival airport (VFA, LVI, or BBK), passenger count, and drop-off lodge for coordinated scheduling."
            />
            <WhatsAppButton
              variant="forest"
              message="Hello, I would like to enquire about airport transfers or private ground transport with Transcend Tours."
            />
          </div>

          <div className="lg:col-span-7">
            <EnquiryForm
              contextTitle="Transport & Transfer Enquiry"
              subjectPlaceholder="e.g., VFA Airport to Zambezi Lodge · 4 Guests"
              submitLabel="Submit Transport Enquiry"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
