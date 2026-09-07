# SLbooking SEO Launch Guide

## What the website now provides

- One canonical production origin: `https://slbooking.lk`
- Unique titles, descriptions, Open Graph data, and self-canonical URLs
- A clear `SLbooking`, `SL Booking`, and `SLbooking.lk` brand entity
- Organization and WebSite structured data on every page
- CollectionPage and BreadcrumbList structured data on the four main sections
- Search-focused, visible content and internal links for:
  - `/services/repair`
  - `/services/lifestyle`
  - `/market/businesses`
  - `/market/lands`
- A generated social sharing image at `/opengraph-image`
- A generated XML sitemap at `/sitemap.xml`
- A generated crawler policy at `/robots.txt`

The sitemap intentionally contains only public, canonical URLs that exist. It does
not contain individual listing URLs because the current listing experience uses
client-side modals and there is no public `/listings/[id]` page yet. Adding URLs
that return 404 would harm sitemap quality.

## Required production checks

SEO code cannot work until the production domain is publicly reachable.

1. Deploy the current production build.
2. Set `NEXT_PUBLIC_APP_URL=https://slbooking.lk` in the hosting environment.
3. Make sure each of these returns HTTP 200 without authentication:
   - `https://slbooking.lk/`
   - `https://slbooking.lk/services/repair`
   - `https://slbooking.lk/services/lifestyle`
   - `https://slbooking.lk/market/businesses`
   - `https://slbooking.lk/market/lands`
   - `https://slbooking.lk/sitemap.xml`
   - `https://slbooking.lk/robots.txt`
4. Redirect HTTP and `www` traffic to `https://slbooking.lk` in one permanent hop.
5. Confirm that the deployed HTML has `https://slbooking.lk` canonicals and no
   `localhost` URLs.

## Google setup

1. Add a Domain property for `slbooking.lk` in
   [Google Search Console](https://search.google.com/search-console).
2. Verify ownership with the DNS TXT record Google provides.
3. Submit `https://slbooking.lk/sitemap.xml`.
4. Use URL Inspection to request indexing for the home page and the four main
   section URLs.
5. Set the optional `GOOGLE_SITE_VERIFICATION` deployment variable if using an
   HTML meta verification token, then rebuild.
6. Review Page indexing, Core Web Vitals, HTTPS, and Manual actions reports.

Google treats sitemap submission and indexing requests as discovery hints, not a
ranking guarantee:
[Google sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
and
[recrawl guidance](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl).

## Bing and other search engines

1. Add and verify `slbooking.lk` in
   [Bing Webmaster Tools](https://www.bing.com/webmasters/).
2. Import the verified Google Search Console property or verify it separately.
3. Submit `https://slbooking.lk/sitemap.xml`.
4. Monitor Bing's URL inspection, sitemap, and SEO reports.

The sitemap line in `robots.txt` also lets standards-compliant crawlers discover
the sitemap automatically.

## Improving the “SLbooking” brand result

- Use the exact name `SLbooking` and domain `slbooking.lk` consistently on
  official social profiles, directory listings, press mentions, and partner sites.
- Link every official profile back to `https://slbooking.lk`.
- Publish useful Sri Lanka-specific guides and link them to the relevant section.
- Earn genuine mentions and links from reputable Sri Lankan businesses and media.
- Keep contact details and brand spelling consistent everywhere.

No metadata change can guarantee immediate placement above Booking.com. A new
domain must first be online, crawled, indexed, and supported by independent brand
signals.

## Recommended listing SEO follow-up

When individual ads should rank in search:

1. Create a server-rendered `app/listings/[id]/page.tsx`.
2. Return 404 for expired, draft, suspended, or missing listings.
3. Generate a unique title, description, canonical URL, and truthful structured data.
4. Replace modal-only card actions with crawlable links to the permanent page.
5. Add only those active, public detail URLs to the sitemap, using their real
   `updated_at` values.

Do not generate thin district or filter pages unless each URL has enough inventory
and genuinely useful, unique content.
