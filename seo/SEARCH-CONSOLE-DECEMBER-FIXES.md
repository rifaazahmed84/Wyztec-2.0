# Search Console report follow-up — 16 December 2026

Source: the owner's three-page `Wyztec Search Console Findings – December 2026.pdf`, prepared 14 December using Search Console data through 11 December. Its traffic figures and eight inspected-URL statuses are supplied evidence, not a fresh authenticated Search Console export. Work is on `fix/search-console-december`. The owner authorised push and deployment on 16 December; production confirmation follows the release checks.

## Findings and action

| PDF finding | Current evidence and action |
|---|---|
| Product rich-results failure | Live Product nodes have no offers, review or aggregateRating. Google's documented product-snippet requirements need at least one of those. Retained truthful Product markup for context; did not fabricate pricing, ratings or reviews or remove useful schema to hide the warning. The exact Search Console/Rich Results Test error was not retrieved, so eligibility diagnosis is an inference from live markup and Google's requirements. |
| Products discovered via filter URLs | 34 live pages contained query-filter anchors. Replaced segment discovery links with canonical category/brand links. Industry filtering remains available through buttons, with an additional clean category link; product industry chips retain interactive filtering. Local raw HTML contains no `/products?…` anchors. Historical external links may still lead Google to old query URLs. Existing filter noindex/canonical behaviour remains. |
| Five priority guides missing | Already resolved by deployed commit `bfd0565`; the resource hub now has the old checklist and five priority guides. No duplicate guides or URLs created. |
| JUMO model casing | Central display/SEO names now preserve `JUMO AQUIS touch`, `JUMO CTI-750`, `JUMO LOGOSCREEN 700`, `flowTRANS` and `dTRANS`. Manufacturer references confirm the first three. Original slugs, catalogue records, specifications and Supabase data remain unchanged. Google may rewrite its displayed title and must recrawl to see changes. |
| Siemens search opportunity | Added a UAE motor/drive-enquiry section with links to induction/IE4 motors and the replacement guide. It explicitly distinguishes the listed motors from any unconfirmed drive supply and asks for drive compatibility details; no stock, authorisation or drive-range claim added. |
| Pneumatics, solenoid-valve and gearbox opportunities | Added concrete selection/RFQ sections linking to the relevant valve, cylinder, FRL and gearbox pages and guides. No new thin city landing pages. |
| Long metadata | Live audit found 28 descriptions over 160 characters and eight titles over 60, versus the historical report's nine titles. All 64 local indexable pages now fit these editorial limits. These are project guardrails, not Google's fixed display limits or ranking guarantees. |
| Generic informational-page descriptions | About, Industries, Market Segments and Contact now have separate, purpose-specific descriptions and concise titles. |
| Company-name casing and redundant titles | SEO title/OG/Twitter formatting consistently uses WyZtec and avoids appending the name when already present. Visible navigation/section labels were normalised. Legal company-name spelling is preserved. |
| Brand misspellings / alternateName | Added only the established legal company name as the Organization alternateName, with WyZtec as the display name and the legalName preserved. Did not assert `Wyztech`, `Wytec` or `Wyz Technologies` are official aliases. Search-query typos alone are insufficient evidence of a company identity; owner confirmation is needed before presenting them as names in About copy/schema. |
| Repetitive market pages | Added distinct procurement guidance for all seven destinations without invented local offices, projects, certifications or transit promises. Replaced repetition of the entire catalogue on each market page with one representative per existing equipment category; the complete catalogue remains linked and unchanged. More persuasive local project evidence requires real company examples. |
| Armenia geography | Added an explicit statement that Armenia is outside the GCC. Its secondary listing and exclusion from the GCC hreflang cluster remain intact. |
| Suspicious backlink | No disavow performed. A single reported backlink does not justify one; even a higher count is not the sole criterion. Review link-scheme evidence/manual-action risk against Google's guidance. No authenticated backlink/manual-actions report was accessed. |
| IndexNow key / first submission | The site's key file and deployment-gated notification workflow already exist. A first submission does not itself create and host the key. No duplicate key or notification was generated; validate the existing workflow after a separately approved deployment. IndexNow does not guarantee indexing or substitute for Google URL Inspection. |

## Files changed

- `client/src/components/SEO.tsx`: brand/title formatting and truthful Organization identity.
- `client/src/pages/ContentPage.tsx`, `Home.tsx`, `NotFound.tsx`, `client/src/components/Layout.tsx`: concise and distinct page metadata / display casing.
- `client/src/data/seo.ts`, `product-buying.ts`, `product-buying.test.ts`: precise model names, concise product metadata, representative market families and metadata length regressions.
- `client/src/components/Sections.tsx`, `client/src/pages/ProductDetail.tsx`, `client/src/styles.css`: clean discovery links and preserved interactive industry filters.
- `server/src/data/seo-pages.json`, `client/src/pages/LandingPage.tsx`: destination-specific guidance and stronger existing Siemens/pneumatic/gearbox sections with contextual links; editorial modification dates updated.
- `scripts/verify-seo.mjs`: checks for metadata length, absence of crawlable filter links and preserved interactive filtering.
- `client/src/context/Enquiry.tsx`: restore the saved basket in a React transition, allowing the prerendered Suspense boundary to hydrate without an urgent context update. Basket persistence and loaded state stay coordinated.

No changes to product slugs, database records, contact/quotation APIs, mail settings, analytics configuration, DNS or deployment ownership. No new website packages. A PDF reader was installed only under ignored `.qa/pdf-reader/` to read the attachment. The separate Hostinger copy and ZIP are untouched.

## Validation and evidence

- Current live baseline: 64 HTTP 200 pages; evidence `.qa/search-console/live-before.json`.
- Local after-change metadata/link audit: `.qa/search-console/local-after.json`.
- Lint, workspace/script TypeScript checks and 22 client tests passed; production build prerenders 64 routes plus 404.
- SEO verification passed across 64 routes, including mobile layout, sampled accessibility, redirects, real 404s, sitemap, metadata and interactive industry filters. Five guide raw-HTML checks and ten mobile/desktop accessibility checks passed, with calculator, PDF, consent and intercepted quotation coverage.
- An initial quotation run reported intermittent React hydration error 421; a retry passed. After deferring basket restoration with a transition, two consecutive isolated quotation runs passed all six checks, including response-loss retry, persisted quantities and contact receipts, without browser errors. This removes the observed urgent provider update; passing runs do not prove that every possible hydration race is eliminated.
- Analytics/consent regressions passed against production-host interception and localhost. No real customer submissions or emails were sent.
- No new Lighthouse scores are claimed for this content/metadata change. The earlier guide TBT shortfall remains documented separately.

## Primary references

- Google product snippet requirements: https://developers.google.com/search/docs/appearance/structured-data/product-snippet
- Google Organization identity: https://developers.google.com/search/docs/appearance/structured-data/organization
- Google site names: https://developers.google.com/search/docs/appearance/site-names
- Google disavow guidance: https://support.google.com/webmasters/answer/2648487
- JUMO LOGOSCREEN 700: https://www.jumo.group/us/en/products/productdetails/706530
- JUMO official catalogue showing AQUIS touch and CTI-750: https://www.jumo.net/attachments/JUMO/attachmentdownload?id=1189129

## After an approved deployment

Verify the deployed revision and sitemap, inspect the changed priority pages in Google/Bing and confirm IndexNow workflow execution. Inspect the three named product pages in Google's Rich Results Test to retain the exact diagnostic, while accepting lack of product-snippet eligibility until genuine qualifying data exists. Monitor queries and indexed pages over the next two to four weeks; the supplied small sample does not establish a trend or support a promised CTR/ranking lift.
