import Link from 'next/link';

const CATEGORY_CONTENT = {
  repair: {
    heading: 'Find Repair Services Across Sri Lanka',
    intro: [
      'Browse local repair listings on SLbooking for homes, vehicles, appliances, phones, and business premises. Use the filters to narrow results by district, service type, and price, then review each listing before contacting the provider.',
      'Whether you need an electrician in Colombo, an AC technician in Gampaha, a plumber in Kandy, or a repair specialist elsewhere in Sri Lanka, this page brings active repair listings together in one place.',
    ],
    groups: [
      {
        title: 'Home and property repairs',
        text: 'Explore plumbing, electrical, roofing, waterproofing, painting, and plastering services.',
      },
      {
        title: 'Appliance and device repairs',
        text: 'Find listings for AC servicing, appliance repairs, phones, and other electronics.',
      },
      {
        title: 'Vehicle and workshop services',
        text: 'Browse vehicle repair, furniture repair, welding, and fabrication specialists.',
      },
    ],
    guideTitle: 'Choose a repair provider with confidence',
    guide:
      'Compare the work described, location, price information, customer reviews, and provider details. Contact the provider to confirm availability, the final quote, parts, warranties, and the expected completion time before work begins.',
  },
  lifestyle: {
    heading: 'Lifestyle Services and Clothing Rentals Across Sri Lanka',
    intro: [
      'Find lifestyle professionals and special-occasion rentals on SLbooking. Browse active listings for coat rentals, saree rentals, wedding dresses, hair styling, salons, massage centres, spas, and wellness services around Sri Lanka.',
      'Filter by district and service category to find an option that suits your location. Listing details let you compare what is offered, the advertised price, and provider information before making contact.',
    ],
    groups: [
      {
        title: 'Clothing rentals',
        text: 'Browse coat, saree, and wedding-dress rentals for ceremonies and special occasions.',
      },
      {
        title: 'Hair and salon services',
        text: 'Explore local hair styling, salon, grooming, and personal-care listings.',
      },
      {
        title: 'Massage, spa, and wellness',
        text: 'Find massage centres, spas, and wellness providers in districts across Sri Lanka.',
      },
    ],
    guideTitle: 'Find the right lifestyle professional',
    guide:
      'Check the service description, location, availability, pricing, portfolio images, and reviews. Ask the provider what is included, whether travel charges apply, and how appointments or cancellations are handled before confirming.',
  },
  business: {
    heading: 'Find Hotels, Restaurants, and Banquet Halls in Sri Lanka',
    intro: [
      'Explore hospitality and venue listings on SLbooking. Search by district, town, business type, capacity, amenities, cuisine, and price to discover hotels, restaurants, and banquet halls across Sri Lanka.',
      'Each listing can include its location, description, room or event pricing, amenities, and contact information, helping you compare places before speaking directly with the business.',
    ],
    groups: [
      {
        title: 'Hotels',
        text: 'Browse hotels by location, advertised room pricing, guest capacity, and amenities.',
      },
      {
        title: 'Restaurants',
        text: 'Discover restaurants by district, town, cuisine, facilities, and price information.',
      },
      {
        title: 'Banquet halls',
        text: 'Find venues for weddings, celebrations, meetings, and other organised events.',
      },
    ],
    guideTitle: 'Choose a place that fits your plans',
    guide:
      'Compare the location, guest capacity, amenities, cuisine, photos, and advertised pricing. Contact the hotel, restaurant, or venue to confirm availability, current rates, booking terms, accessibility, and exactly what is included before paying.',
  },
  land: {
    heading: 'Find Land for Sale Across Sri Lanka',
    intro: [
      'Search land listings on SLbooking for residential, agricultural, and commercial property across Sri Lanka. Filter by district, town, price, and land area to focus on plots that match your location and budget.',
      'Listings can include the asking price, extent in perches, road access, deed type, photos, and contact details. Compare the available information and contact the advertiser to arrange further checks or a site visit.',
    ],
    groups: [
      {
        title: 'Residential land',
        text: 'Browse plots for homes and residential development in towns and growing areas.',
      },
      {
        title: 'Agricultural land',
        text: 'Explore land for cultivation, plantations, farming, and rural investment.',
      },
      {
        title: 'Commercial land',
        text: 'Find plots suited to shops, offices, warehouses, and other commercial uses.',
      },
    ],
    guideTitle: 'Check before buying land',
    guide:
      'Confirm the title and survey plan, legal access, boundaries, permitted use, utilities, local authority requirements, and any mortgages or disputes. Visit the property and use qualified legal and surveying professionals before paying a deposit.',
  },
} as const;

const RELATED_LINKS = [
  { href: '/services/repair', label: 'Repair services' },
  { href: '/services/lifestyle', label: 'Lifestyle services' },
  { href: '/market/businesses', label: 'Business listings' },
  { href: '/market/lands', label: 'Land for sale' },
];

type CategorySeoContentProps = {
  category: keyof typeof CATEGORY_CONTENT;
};

export function CategorySeoContent({ category }: CategorySeoContentProps) {
  const content = CATEGORY_CONTENT[category];

  return (
    <section className="border-t border-gray-100 bg-gray-50 px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-3xl">
          <h2 className="mb-4 text-3xl font-bold text-gray-900">{content.heading}</h2>
          {content.intro.map((paragraph) => (
            <p key={paragraph} className="mb-3 leading-7 text-gray-600">
              {paragraph}
            </p>
          ))}
        </div>

        <div className="my-8 grid gap-4 md:grid-cols-3">
          {content.groups.map((group) => (
            <article key={group.title} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <h3 className="mb-2 font-bold text-gray-900">{group.title}</h3>
              <p className="text-sm leading-6 text-gray-600">{group.text}</p>
            </article>
          ))}
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="max-w-3xl">
            <h2 className="mb-2 text-xl font-bold text-gray-900">{content.guideTitle}</h2>
            <p className="leading-7 text-gray-600">{content.guide}</p>
          </div>
          <nav aria-label="Related categories">
            <p className="mb-2 text-sm font-semibold text-gray-900">Explore more on SLbooking</p>
            <div className="flex max-w-md flex-wrap gap-2">
              {RELATED_LINKS.filter((link) => link.href !== {
                repair: '/services/repair',
                lifestyle: '/services/lifestyle',
                business: '/market/businesses',
                land: '/market/lands',
              }[category]).map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-sm font-medium text-emerald-700 transition-colors hover:bg-emerald-50"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </nav>
        </div>
      </div>
    </section>
  );
}
