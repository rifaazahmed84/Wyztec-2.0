# Wyztec SEO follow-up plan

Prepared from **Wyztec SEO Priorities – Search Console and Bing Findings** (22 December 2026).

## Implemented in the site

- Added direct category discovery from the primary navigation, home page and footer.
- Kept product links on category landing pages as canonical `/products/{slug}` URLs.
- Removed product-detail links that created `/products?...` filter URLs; application links now point to the Industries page.
- Expanded the Siemens landing page links to all four Siemens product pages and made its UAE delivery/quotation copy more explicit.
- Returned HTTP `410 Gone` for `/feed/`, `/comments/feed/`, and `/search/{search_term_string}/feed/rss2/` legacy feed patterns.
- Existing sitemap, canonical URL, prerendering and IndexNow support remain in place.

## Backlink and outreach targets

Prioritise relevant, editorial or profile links rather than bulk link packages:

1. **Meknoid** — publish the planned group/company pages and link to the relevant Wyztec brand and category pages.
2. **GCC B2B directories** — submit or update the Wyztec business profile on REACH UAE, Yellow Pages UAE and comparable UAE/GCC industrial directories. Use the real business details consistently.
3. **Manufacturer and supplier directories** — request inclusion on Siemens/Innomotics, JUMO, Metal Work, Marathon and Premium Transmission “where to buy”, distributor or partner pages where Wyztec qualifies. Do not imply authorisation unless confirmed.
4. **Google Business Profile** — complete the profile, verify the Ras Al Khaimah address and add the website, phone, categories, services and current business hours.
5. **LinkedIn** — complete the company page and publish the five technical guides. Link each guide to the most relevant category or product page.
6. **Engineering communities and industry groups** — share useful technical guides in places where industrial engineers and procurement teams already participate; avoid promotional-only posts.

Do not purchase link packages or use automated directory submissions. Record the referring domain, target URL, date, link status and whether the listing is editorial or paid.

## Search Console follow-up

The PDF says the third screenshot's report title was not visible. Before acting on item 1, identify whether it was **Discovered – currently not indexed**, **Crawled – currently not indexed**, or another report. The distinction affects whether the next action should focus on crawl discovery/internal links or on content quality/indexing eligibility.

After deployment:

1. Confirm the canonical `www` sitemap is submitted in Google Search Console and Bing Webmaster Tools.
2. Inspect the category pages first, then the top ten product pages, and request indexing where appropriate.
3. Run the existing IndexNow dry run, then submit only after the deployment is live and verified.
4. Check Bing Webmaster Tools → Backlinks and record the baseline before outreach.
