# WyZtec — SEO, AEO and GEO audit

**Audit date:** 3 December 2026 (Asia/Calcutta)  
**Primary public site:** https://www.wyztec.com/  
**Phase:** 1 — audit only; implementation requires approval.

## 1. Executive summary

WyZtec has a functional B2B enquiry website with 31 published products, useful product-specific descriptions, scoped specification tables, selection guidance, optimized local images, and a working public catalog API. The main obstacles are how that content is delivered and organized for discovery, rather than an absence of product content.

The highest priorities are:

1. Deliver meaningful product/category content, metadata and structured data in the initial HTML. All 41 audited document requests returned an app shell without an H1 or canonical; product content appeared after JavaScript and API execution.
2. Align canonical URLs and the sitemap with the actual preferred host. HTTPS non-www redirects to www, but rendered canonicals and all sitemap URLs use non-www.
3. Return real HTTP 404s and permanent legacy redirects. Unknown pages return HTTP 200; known product aliases serve duplicate content and self-canonicalize instead of redirecting.
4. Create useful indexable category/brand hubs and crawlable product pagination. Current hubs are filter URLs with noindex; the catalog exposes nine initial cards and a button for additional products.
5. Publish authoritative, model-scoped evidence and datasheets. All 31 records have specification caveats and `verified: false`; none contains a downloadable document. This is not proof the information is incorrect, but it limits procurement confidence and independent fact checking.
6. Investigate product-page layout shifts. One mobile Lighthouse run measured CLS 0.311 on the Siemens induction-motor page. Field Core Web Vitals have not been verified.

No confirmed site-wide outage or total crawl block was found. No issue is classified Critical on the available evidence. High-priority findings concern crawlability, canonical consistency, discovery and product evidence. Search rankings, traffic losses and AI citation share cannot be inferred from these checks.

**Analytics identity correction:** the request names `GTM-TDPLT4ZS`. The repository and public container now use **GTM-P3QXL4PJ**, matching the account/container the owner previously selected. GA4 remains **G-GFDN7SXCXR**. Do not revert to the old container based on the request text.

## 2. Scope, methods and verification limits

### Work performed

- Inspected application architecture, routes, UI components, SEO generation, product data/repository/database mapping, forms, analytics, Vercel routing, image components, responsive styles and existing audit/provenance scripts/documents.
- Read the complete public `/api/products` response: **31 published Supabase-backed records**. Production repository code selects Supabase records where `published = true` (`server/src/database.ts:103–117`). No database writes, quote submissions, migration commands or private enquiry reads were performed.
- Requested the six main routes, all 31 product document URLs, two nonexistent URLs and two filter/attribution variants: **41 rendered-document checks**. All returned HTTP 200, including the nonexistent routes. Product pages had one H1 after rendering; the two invalid routes displayed the site's not-found view.
- Compared raw HTML against rendered DOM. Raw documents had no route-specific H1 or canonical. Settled sample DOM contained titles, descriptions, canonical tags and Product/Organization JSON-LD. Some background-page metadata reads raced Helmet updates; the two affected product pages were rechecked in a foreground page and metadata was present. They are not reported as missing metadata.
- Read robots.txt, sitemap.xml, redirects, known legacy aliases, public images, and the published GTM JavaScript resource. Fetching that resource did not execute its tags.
- Ran mobile Lighthouse lab audits on home and one product page, plus axe WCAG 2 A/AA and 2.1 AA checks on home, catalog, contact and a product page. Checked page-width overflow at 320 and 390 CSS pixels on five page templates/examples.
- Browser audits blocked third-party analytics and did not opt in to tracking. Network checks were GET/read-only. No packages were installed; no production build, application source changes, deployment, commit or hosting changes were performed for this audit.

### Boundaries

- **Unpublished Supabase products are unverified.** The public API intentionally excludes them; no claim is made that 31 is the total number of database rows.
- No authenticated Search Console, Bing Webmaster Tools, GA4, GTM workspace, CrUX, Vercel logs or DNS-dashboard access was used. Index coverage, selected canonicals, query demand, real-user CWV, conversion totals and GA4 filter settings remain unverified.
- Manufacturer ratings, certifications, authorization documents, image licensing and business service territories were not independently certified. The owner previously confirmed dealer authorization, but supporting documents are not part of the public catalog.
- HTTP requests carrying crawler names test response behavior only; they are not requests from verified crawler IP ranges. Actual bot crawl logs and WAF treatment of those IPs remain unverified.
- The broad browser crawl initially stalled on network-idle waits and was stopped. The completed content-based crawl replaced it. Early loading-state link graphs were not used to claim orphan pages.
- Existing untracked `hostinger-static/` and `wyztec-hostinger-ready.zip` are separate deployment artifacts, not the active Vercel application. They were left untouched and are excluded from production findings.
- Only this report is created by the audit. Browser tools may use their normal temporary profiles; no extra project audit artifacts were saved.

## 3. Architecture and URL inventory

### Rendering and delivery

The active application is **CSR**, not SSR/SSG/prerendered HTML. `client/src/main.tsx` creates a React root, uses BrowserRouter and lazy-loaded route components. `client/index.html` contains the root mount point. Product/catalog pages fetch `/api/products` after mounting; Helmet injects metadata in the browser. There is no active build-time product-HTML generation in the Vite build.

Vercel serves `client/dist`; `api/index.mjs` exports the compiled Express app. `vercel.json` rewrites `/api`, `/api/*`, `/robots.txt` and `/sitemap.xml` to the server function and all remaining paths to `/index.html`. Static assets are served by the CDN. The wildcard also causes invalid document/asset paths to receive the app shell instead of a genuine 404.

The HTTP response is not evidence that a page is indexed. Google can render JavaScript, but API failures and rendering delays increase the dependence on a second processing step. Text-only fetchers cannot read product specifications from this response. See [Google's JavaScript SEO guidance](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics).

### Main public routes

The preferred URL column uses the actual www redirect destination. The current rendered canonical and sitemap use the corresponding `https://wyztec.com` URL instead.

| Route | Preferred URL | Component | HTTP / rendered index directive | Current title |
|---|---|---|---|---|
| Home | https://www.wyztec.com/ | `pages/Home.tsx` | 200 / no noindex | Your Partner in Reliable Industrial Solutions \| Wyztec |
| About | https://www.wyztec.com/about | `pages/ContentPage.tsx` | 200 / no noindex | About Wyztec \| Wyztec |
| Industries | https://www.wyztec.com/industries | `pages/ContentPage.tsx` | 200 / no noindex | Our Industries \| Wyztec |
| Market segments | https://www.wyztec.com/market-segments | `pages/ContentPage.tsx` | 200 / no noindex | Market Segments \| Wyztec |
| Catalog | https://www.wyztec.com/products | `pages/Products.tsx` | 200 / no noindex | Industrial Product Catalog \| Wyztec |
| Contact | https://www.wyztec.com/contact | `pages/ContentPage.tsx` | 200 / no noindex | Contact Wyztec \| Wyztec |
| Product detail | `/products/:slug` — 31 URLs listed in Appendix A | `pages/ProductDetail.tsx` | 200 / no noindex for published products | Brand + name + WyZtec |
| Unknown path/product | e.g. `/audit-missing-page-20261203` | `pages/NotFound.tsx` | **200** / client-injected noindex,follow | Page not found \| Wyztec |

There are **37 primary editorial/catalog URLs**, plus **16 known legacy product aliases**, and a variable number of query-string variants. Appendix A gives every published product URL; Appendix B gives all known aliases and all single-filter brand/category/industry destinations obtained from the public data. Arbitrary searches, sort/filter combinations and unknown paths are unbounded; their route grammar is inventoried rather than claiming an impossible finite enumeration.

### Query, fragment and non-editorial routes

| Pattern | Behavior / discoverability |
|---|---|
| `/products?brand=…` | Brand filter, not a standalone brand page; client noindex,follow; canonical strips query |
| `/products?category=…` | Category filter, same index behavior |
| `/products?industry=…` | Industry filter, same index behavior |
| `/products?q=…` | Free-text search; current noindex is appropriate for arbitrary internal searches |
| `/products?sort=featured`, `name-asc`, `name-desc`, `brand` | Sort variations; no separate content pages |
| `/products?utm_source=…` or any other query | **Also noindex** because the implementation checks any nonempty query string |
| Product `#features`, `#specifications`, `#applications`, `#request-quote` | In-page anchors, not separate indexable documents |
| Home `#brands`, `#industries`, `#market-segments`, `#contact` | Section anchors, not additional pages |
| `/robots.txt`, `/sitemap.xml` | Public crawl-control resources; both returned 200 |
| `/api/products`, `/api/products/:slug`, `/api/brands`, `/api/categories` | Public JSON data; not editorial landing pages |
| `/api/health` | Operational endpoint, not an SEO page; no health probe executed because it also queries private quote infrastructure |
| POST `/api/contact`, `/api/enquiries` | Submission APIs; not crawled or submitted |
| `/index.html`, `/about/` | Both returned 200; normalization needed |
| `/about-us`, `/contact-us` | Sample migration probes returned 200 app shell; not proven historical URLs |

No dedicated `/brands/:brand`, `/categories/:category`, article, guide, FAQ, Arabic or country-specific routes exist in the active React route table.

### Observed host and redirect behavior

| Request | Response |
|---|---|
| `http://www.wyztec.com/` | 308 → `https://www.wyztec.com/` |
| `https://wyztec.com/` | 308 → `https://www.wyztec.com/` |
| `http://wyztec.com/` | 308 → HTTPS non-www → 308 → HTTPS www (two hops) |
| `https://www.wyztec.com/` | 200 |
| Known `/products/marathon-ie2-motor` alias | 200 with old-path canonical, rather than 301/308 to the replacement |
| Unknown product API | Correct JSON 404 |
| Unknown product document / unknown asset | 200 HTML fallback |

The Vercel default-host API also returned the same catalog. The indexing/redirect policy for all preview and default-host HTML variants was not exhaustively verified; review it before declaring host consolidation complete.

## 4. Findings register and prioritized implementation backlog

Effort is an indicative estimate for an engineer/editor familiar with this codebase, not a quote. One day means roughly one working day. Tasks overlap; do not sum every row as an independent project. Approval is required before implementation.

| ID / priority | Issue and severity | Supporting evidence / affected file or URL | Business impact | Recommended solution | Estimated effort |
|---|---|---|---|---|---|
| F01 / P1 | Important content unavailable in initial HTML — **High** | 41 document responses had no H1/canonical; `client/index.html`, `client/src/main.tsx`, `pages/ProductDetail.tsx:31–65`, `vercel.json` | Weak extraction for non-rendering crawlers; indexing depends on JS/API execution | SSG/prerender the 37 known routes with hydrated interactions, or use SSR with caching; include product body and head metadata in the response | 4–8 days including freshness and regression QA |
| F02 / P1 | Canonical/sitemap host contradicts redirects — **High** | Live www DOM canonical points to non-www; robots advertises non-www sitemap; `components/SEO.tsx:16`, `client/src/config.ts`, `server/src/config.ts:12`, `server/src/app.ts:118–137` | Conflicting consolidation signals and unnecessary redirect hops | Choose www consistently for frontend canonical base, server sitemap, schema, OG and internal absolute references; rebuild only after approval | 0.5–1 day |
| F03 / P1 | Soft-404 behavior — **High** | `/audit-missing-page-20261203`, `/products/audit-missing-product-20261203`, `/missing-audit-image.webp` all 200; missing API product correctly 404; `vercel.json`, `NotFound.tsx` | Crawl waste, misleading success codes, possible soft-404 classification | Route valid pages deliberately; return HTTP 404 for unknown pages and missing assets, retaining helpful UI | 1–2 days |
| F04 / P1 | Legacy aliases are duplicate pages rather than redirects — **High** | `data/product-replacements.ts` lists 16 aliases; repository resolves content internally; sampled old URL remains 200 and self-canonical; `repositories/products.ts:37–39`, `SEO.tsx:16` | Old/new URLs can compete; link signals are not cleanly consolidated | Add explicit permanent redirects for all known aliases; canonicalize returned product identity; obtain old-site sitemap/logs before expanding migration map | 1–2 days plus historical inventory |
| F05 / P1 | No indexable category/brand landing pages — **High** | Six categories and five normalized brand groups are query filters; `Products.tsx:89–92`, `Sections.tsx:299–358` | Missed supplier/category purchase-intent searches in UAE/GCC | Build useful static hubs with brand/category scope, selection guidance and product links; keep arbitrary search/sort combinations noindex | 3–5 engineering days + 1–2 editorial hours per hub |
| F06 / P1 | Product discovery depends on Load more and filters — **High** | `Products.tsx:20,278` starts at nine cards, button increments by nine; settled browser confirms nine cards | Products outside initial subset have weaker navigational discovery | Crawlable paginated links or complete server-rendered listing; preserve Load more as enhancement; link all products from relevant hubs | 1–2 days alongside F01/F05 |
| F07 / P1 | No public datasheets / model-verification evidence — **High** | All 31 API records have empty document arrays and verified=false; source evidence is in repository-only `PRODUCT-CONTENT-SOURCES.txt` and `PRODUCT-SPECIFICATIONS-REVIEW.txt`; `ProductDetail.tsx` conditionally hides Documents | Buyers and answer engines cannot independently validate the technical claims from the page | Publish manufacturer links and approved downloads with revision/model scope; engineering review; retain caveats; do not invent ratings or availability | 0.5–1 day for support + 0.5–2 hours/product, manufacturer-dependent |
| F08 / P2 | Any catalog query triggers noindex — **Medium** | Live `/products?utm_source=audit` has noindex,follow; `Products.tsx:23,92` uses all params | Attribution-only URLs carry an unintended indexing instruction | Distinguish tracking params, pagination, curated hubs and arbitrary search; keep clean canonical and appropriate robots policy | 0.5 day |
| F09 / P2 | Family and model intent overlap — **Medium** | General JUMO flowmeters vs MAG H20; paperless recorders vs LOGOSCREEN 700; source review explicitly records two model gaps | Ambiguous pages may compete for the same search intent and confuse model selection | Position generic pages as family/category explainers with links to specific models; publish exact-model specifications only when verified | 1–2 editorial days + engineering review |
| F10 / P2 | Inconsistent brand/name entities and repetitive titles — **Medium** | Seven raw brand strings; Metal Work case variants, ALTRA normalized to Premium only in repository filter; titles include `ALTRA ALTRA GEARBOX`, `JUMO JUMO AQUIS Touch`; Siemens card says Siemens/INNOMOTICS while Product brand says Siemens | Confusing brand attribution, poorer snippets/entity consistency | Separate manufacturer, product family and display label; deduplicate title construction; confirm legacy Siemens vs current Innomotics context without silently relabeling models | 1–2 days + product-owner review |
| F11 / P2 | Generic headings and limited supplier-intent metadata — **Medium** | Hero rotates generic headlines; catalog H1 “Find your next industrial advantage”; metadata in `Home.tsx:34–36`, `ContentPage.tsx`, `Products.tsx:89–100` | Weak immediate relevance for industrial supplier/category queries | Retain design but make primary heading/category intent explicit; add factual UAE context where helpful; use unique descriptive metadata, not keyword stuffing | 1–2 editorial days |
| F12 / P2 | Product layout shift — **Medium** | Siemens induction page mobile lab CLS 0.311; `ProductDetail.tsx` loading skeleton → full layout; image dimensions already present | Unstable reading/interaction may reduce confidence and usability | Profile actual shift sources, reserve matching loading geometry and delayed content space; repeat tests across devices | 1–2 days |
| F13 / P2 | Sparse entity and breadcrumb structured data — **Medium** | Only Organization and Product observed; visual breadcrumbs lack BreadcrumbList; no stable entity @id/WebSite graph; `Home.tsx:37–50`, `ProductDetail.tsx:97–111` | Less explicit business/product hierarchy for consumers of structured data | Add stable Organization/WebSite identifiers and matching BreadcrumbList; render in initial HTML; enrich only with verified fields | 1–2 days alongside F01 |
| F14 / P2 | Technical provenance not visible to visitors — **Medium** | Manufacturer URLs and a supplied 14-page buyer guide exist in source-review documents but not public product source citations | Lower confidence and fewer attributable passages for AEO/GEO | Add reviewed source references, revision dates, responsible technical reviewer and distinction between family ranges vs exact order codes | 1–2 days + technical review |
| F15 / P2 | Business credibility claims need evidence — **Medium** | `Sections.tsx:167–170` claims 100+ brands, 500+ customers, 75 team members, 4 offices; one public address; authorization statement at line 322 | Unsupported-seeming claims can undermine trust; catalog size alone does not disprove them | Confirm dated evidence; substantiate office/service details and approved brand authorization wording; remove or qualify only after owner review | 0.5–1 day + owner input |
| F16 / P2 | Country/language expansion is not yet grounded in distinct content — **Medium** | English-only routes, `<html lang="en">`; UAE address and “Middle-East and adjacent markets” copy; no hreflang/Arabic/region pages | Limited relevance for Arabic and country-specific procurement intent | Verify operations first; commission reviewed Arabic and genuinely distinct supported regional pages, reciprocal hreflang and RTL QA | 3–5 infrastructure days + 1–3 days per substantial translated/regional page |
| F17 / P2 | No measured enquiry conversions in site analytics calls — **Medium** | `ContactForm.tsx:102` calls track; `analytics.ts` track is intentionally inactive | Cannot evaluate organic leads through these calls | In a separately approved analytics phase, send a consented non-PII success event only after confirmed API receipt; configure one GA4 key event, deduplicate retries | 1–2 days; analytics unchanged in this audit |
| F18 / P2 | Consent lifecycle / container settings not fully verified — **Medium** | Consent is read into module memory once; no storage-event synchronization or per-navigation expiry refresh; public GTM includes expected ID/event but full account setup not authenticated | A long-lived tab may retain stale consent; dashboard tags can introduce duplicate/unsafe collection independently | Audit live consent state transitions, expiry and cross-tab withdrawal; inspect GTM export and GA4 settings; use supported consent template APIs if needed | 1–2 days; audit/recommendation only |
| F19 / P3 | Blanket robots policy does not distinguish search vs training — **Low** | robots.txt is `User-agent: * / Allow: /`; named crawler-UA probes return 200 | Organization may be permitting broader use than intended | Obtain owner policy for search and training separately; retain desired search access; add explicit training restrictions only when authorized | 0.5 day + policy decision |
| F20 / P3 | Social metadata is generic and JS-only — **Low** | All pages use `/images/industrial-hero.webp`, og:type website; no dedicated product social image; `SEO.tsx:21–25`; raw HTML lacks OG | Less useful product sharing cards, especially for non-JS scrapers | Server-render route-specific OG metadata with real product images and appropriate image dimensions/alt; confirm cards via platform preview tools | 0.5–1 day alongside F01 |
| F21 / P3 | No dedicated accessible procurement knowledge hub — **Medium** | Selection paragraphs exist, but no article/guide/FAQ routes or comparison hub in `main.tsx` | Missed early procurement questions and citeable explanatory content | Publish reviewed question-led guides and comparison tables with source scope and relevant product links | 1–2 days/template + 1–3 days per reviewed guide |
| F22 / P3 | Field performance and indexing observability unavailable — **Medium** | No authenticated GSC/Bing/CrUX data reviewed; Lighthouse is lab-only | Cannot prioritize by actual impressions, coverage, user experience or lead quality | Obtain read access/reports; establish coverage, country/query and conversion baseline before implementation | 0.5–1 day once access exists |
| F23 / P3 | Minor accessible-name inconsistency flagged — **Low** | Home Lighthouse reports label-content-name-mismatch; separate sampled axe AA checks have no violations | Possible voice-control difficulty; not proof of a general accessibility failure | Inspect computed names on home links/buttons and align visible label words; keyboard/screen-reader review | 0.5 day |
| F24 / P3 | Trailing-slash/index aliases and default-host policy need consolidation — **Medium** | `/about/` and `/index.html` return 200; canonical derives directly from pathname; `SEO.tsx:16`; default-host catalog reachable | Extra duplicate URL forms and crawl paths | Choose one URL format; redirect index/trailing-slash alternatives; review production alias vs preview noindex policy | 0.5–1 day |
| F25 / P3 | Repeated full-catalog reads for navigation metadata and related products — **Medium** | Public catalog response was 71,625 decoded characters; `ProductDetail.tsx:43–55` fetches the selected product and then the entire catalog; repository brands/categories each call catalog() | Extra network/database work and more loading states as the catalog grows | Cache published catalog/metadata, return only needed related records, and avoid redundant full reads; measure before redesigning APIs | 1–2 days, potentially absorbed by F01 |

## 5. Technical SEO detail and existing functionality

### Robots and sitemap

Live robots.txt:

```text
User-agent: *
Allow: /
Sitemap: https://wyztec.com/sitemap.xml
```

The sitemap returned valid-looking XML with 37 `<loc>` entries, six main pages plus all 31 published products. It excludes retired aliases and uses the repository's published catalog. It has no `lastmod`, image extension, hreflang annotations or sitemap index. None is automatically mandatory at this size. Add honest `lastmod` only if a reliable content-update field is maintained. A database outage can prevent sitemap generation, because the endpoint calls `repo.list({})`; caching or build-time generation would reduce that dependency.

### Metadata, headings and duplication

Titles/descriptions/canonicals/OG are implemented centrally with Helmet. Product descriptions use each unique `tagline`; Product schema uses the longer `overview`. No exact duplicate overview or tagline was found across the 31 published records. This does not exclude semantic overlap between family/model pages. Footer/contact/section repetition is normal template reuse, not automatically a duplicate-content penalty.

One H1 was present on all 41 rendered checks, including not-found pages. Settled catalog headings follow H1, filter H2, supporting H3 and result-card H3 under Product results H2. Product details use H2 section headings and accessible table row headers. Generic headings should be improved for relevance, not because there is a universal keyword or character-count requirement.

The known legacy alias canonical conflicts with the Product JSON-LD URL: the alias canonical uses the requested old pathname, while schema uses `p.slug` for the replacement. This is a concrete normalization issue, not merely stylistic slug preference. Do not remove `meknoid-` prefixes just for aesthetics without a documented redirect plan.

### Linking, orphan risk and broken assets

Header/footer navigation provides real anchor links to all six main routes. Cards link to product details; breadcrumb category links and brand/industry links go to filters. Sitemaps list all 31 products. Therefore there is no evidence that the catalog contains completely undiscoverable orphan URLs.

A data/source graph restricted to the home featured products, the first nine unfiltered catalog cards and their related-product arrays reaches only 10 of 31 products; 21 require filters, Load more, or sitemap discovery through that restricted path. This is not a claim that those 21 have no links anywhere. Curated hubs and crawlable pagination address the weakness. Published related-slug references did not point to missing records in the catalog snapshot.

The 31 products reference **32 unique product images**; all those images and the shared OG image returned successful image responses. No product record had a missing image or empty image alt. The deliberately nonexistent asset returned HTML 200, confirming fallback behavior. Full external-link, mail deliverability, telephone and manufacturer-download availability are not certified by this audit.

### Performance, images and accessibility

Mobile Lighthouse, default simulated mobile configuration, one run per URL on 3 December 2026; third-party analytics blocked and not consented:

| URL | Performance | Accessibility | SEO checks | LCP | CLS | TBT | FCP | Total transfer reported |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` | 99 | 100 | 100 | 1.7 s | 0 | 60 ms | 1.4 s | 325 KiB |
| `/products/siemens-induction-motor` | 82 | 100 | 100 | 1.9 s | 0.311 | 130 ms | 1.5 s | 216 KiB |

These are not CrUX results, not a field INP measurement and not a promise of scores on other devices. Lighthouse SEO 100 does not validate indexing, content quality, migration redirects or international targeting. The consented experience additionally loads GTM and configured tags; the fetched public GTM resource was approximately 561,510 decoded characters, not a measured compressed transfer cost. Post-consent performance remains a separate measurement.

Existing build artifacts (read, not rebuilt): main JavaScript 230,832 bytes; CSS 44,249 bytes; shared Sections chunk 13,817 bytes; taxonomy 10,622 bytes; product-detail chunk 9,709 bytes. Route-level lazy imports already exist. Do not treat the main bundle as an emergency based on size alone.

Product images are WebP, locally hosted, with explicit 1200×1200 display dimensions, lazy loading for cards/thumbs and eager loading for the first detail image (`components/ProductImage.tsx`). There is a fallback placeholder and stable square geometry. The largest checked product image was the generic JUMO recorder image at 101,178 bytes; the others included LOGOSCREEN 700 at 65,294 bytes, exhaust fan at 64,390 bytes and Siemens IE4 at 57,862 bytes. Responsive `srcset`/`sizes` are not implemented in the shared product-image component; investigate only if measured savings justify the complexity. The self-hosted font is preloaded. The hero is text/CSS rather than a heavy photograph.

No horizontal document overflow was observed at 320 or 390 px on home, catalog, contact, JUMO thermocouples and Siemens induction motor. This is a viewport test, not full physical-device certification. axe sampled four routes with WCAG A/AA rules and found no violations. Existing positives include labels, required indicators, error associations, a skip link, modal focus handling, reduced-motion support, carousel pause controls and table semantics. Screen-reader, zoom, touch target and full keyboard task testing remain unverified; home Lighthouse flagged an additional visible-label/accessibility-name issue.

## 6. Product SEO assessment

Appendix A audits every published record individually: name, brand, category, URL, exact current overview and metadata, complete specification rows, scope caveat, image/document availability, keyword hypotheses and missing-information/overlap risks.

Global findings: 31/31 have descriptions, images, specification arrays and selection guidance; all 31 have `verified: false`; all 31 have no documents. Technical content is substantially more useful than empty catalog shells, and the pages appropriately distinguish family data and selected examples. Verification must attach to the exact model and document revision. No price, stock, approval, review, rating or certification has been invented in this report.

The supplied specification review records two particularly important gaps: general `jumo-flowmeters` is not equivalent to MAG H20, and general `jumo-paperless-recorders` is not equivalent to LOGOSCREEN 700. Those pages correctly avoid copying the specific model's numeric schedule into the generic listing. Preserve that distinction in any new comparison or schema.

Keyword suggestions are hypotheses based on product names and observed UAE identity, not volume/ranking research. Validate demand and lead quality in Search Console/Bing and with sales. Saudi/GCC supplier wording must be backed by actual fulfillment capabilities before publication.

## 7. Structured data

| Type | Current evidence | Appropriate next step |
|---|---|---|
| Organization | Home JSON-LD: legal name, URL, phone, email and UAE postal address | Preserve matching visible facts; add stable `@id`, logo and genuine official profiles if available; align URL host |
| WebSite | Not found | Optional explicit site identity linked to Organization; no fabricated search feature or ranking promise |
| BreadcrumbList | Not found despite visible product breadcrumbs | Add matching ordered breadcrumb URLs/names; link to new curated category hubs when available |
| Product | Present on product pages: name, description, brand, internal reference as sku, images, category, URL | Preserve truthful family scope; distinguish manufacturer code from internal SKU; consider verified additionalProperty values; include in initial HTML |
| Article | No article content/routes found | Use only for substantive authored/reviewed guides when published, with real author/date/source information |
| LocalBusiness | Not found | Consider only after confirming applicable business type and genuine public premises/service details; do not invent hours, coordinates, branches or offices |
| FAQPage | No dedicated FAQ implementation found | Visible procurement Q&A can be useful; markup only where it accurately describes eligible visible content; no rich-result or AI-ranking guarantee |

No reviews, aggregateRating, offers, prices or stock were found in Product schema. That is appropriate for the available enquiry-only data; do not manufacture Offer data merely to satisfy a rich-result validator. Product structured data alone does not guarantee enhanced search presentation. Only Organization and Product were observed in rendered DOM, and neither was present in the raw HTML. Schema.org syntax and visible-data consistency were inspected; a full external rich-result validation session was not performed.

## 8. AEO: answer-focused content opportunities

These opportunities implement F09/F14/F21 rather than adding unsupported claims. Use concise answers followed by conditions, a selection table, a source citation and a relevant product link. Have an engineer approve technical content.

| Opportunity | Evidence / affected section | Impact and recommended scope | Severity / effort |
|---|---|---|---|
| IE2 vs IE3 vs IE4 selection | Three Marathon family pages already have distinct descriptions and scoped examples | Explain efficiency class and total operating-cost inputs; compare equivalent rated conditions only; no universal savings percentage | Medium / 1–2 editorial days + review |
| B5 vs B14 mounting | Siemens flange page describes both interfaces | Direct definition, dimension checklist and matching-drawing requirement; avoid treating flange forms as interchangeable | Medium / 0.5–1 day |
| Crane-duty vs continuous-duty selection | Motor and gearbox listings contain intermittent-duty notes | Answer what starts/hour, duty factor, inertia, braking and load spectrum a buyer must provide | Medium / 1–2 days |
| Flowmeter model selection | General flowmeter and MAG H20 pages have distinct scopes | Compare media, conductivity, pipe size, accuracy terms, pressure/temperature and communications using verified model data | Medium / 1–2 days |
| FRL sizing and pneumatic fittings | Metal Work family selection fields exist | Define FRL and explain flow, pressure, filtration, tubing and material questions; no assumed compatibility | Medium / 1–2 days |
| Procurement FAQ | Contact/enquiry workflow exists, no Q&A hub | Ask sales to confirm RFQ inputs, document availability, delivery-area process and replacement identification; never invent lead times or stock | Medium / 1 day after owner answers |
| Definitions and application guides | Existing technical tables and selectionGuide fields | Short definitions for TEFC, slip ring, axial vs centrifugal fans and recorder channel types, with contextual internal links | Medium / 0.5–1 day per topic |

Clear HTML tables, definitions and source attribution help both people and extractive systems. Avoid generating hundreds of thin question pages or copying manufacturer specifications without permission, context or review.

## 9. GEO: crawler access, entities and credibility

Search-related crawler probes for Googlebot, bingbot, OAI-SearchBot and PerplexityBot returned HTTP 200, but each received the same 1,445-character HTML shell without an H1. GPTBot also received 200. robots.txt contains no differentiated policy. This establishes accessibility from the audit host with those user-agent strings, not proof of indexing or actual bot visits.

- **OAI-SearchBot** supports search discovery; **GPTBot** is associated with model-training crawling. These are separate policy choices. See [OpenAI crawler documentation](https://developers.openai.com/api/docs/bots).
- **PerplexityBot** is a search crawler, not a foundation-model training crawler according to [Perplexity's documentation](https://docs.perplexity.ai/docs/resources/perplexity-crawlers). Its user-triggered retrieval agent is a separate use case.
- Bingbot accessibility matters to Bing discovery and related search experiences, but does not guarantee Copilot inclusion. Google crawlability likewise does not guarantee Gemini or AI Overview citation.
- Do not automatically enable AI-training crawlers. Current blanket access is an observation, not a recommendation. Obtain an explicit owner policy before changing it.

The highest-value GEO work is ordinary crawlable, credible content: initial HTML, consistent legal/business/brand identities, manufacturer references, exact model scope, public contact details and original reviewed application guidance. No special AI schema or llms.txt is required by this audit. Neither is a substitute for indexed pages or authoritative evidence. Google's [AI/search guidance](https://developers.google.com/search/docs/appearance/ai-features) emphasizes foundational search/content practices; verify the current destination if that documentation is reorganized.

Maintain one approved legal name and business description. The site uses Wyztec Solutions FZ-LLC consistently in company configuration, but no official social profiles are configured (`socialLinks = []`). Add only verified profiles; absence is an opportunity, not a technical error. Clarify the brand/family issues in F10 and substantiate the figures in F15 before amplifying them through schema or regional content.

## 10. International SEO readiness

| Market/language | Evidence now | Recommendation / prerequisite |
|---|---|---|
| UAE / English | UAE phone/address, UAE copy, English catalog | Strengthen factual UAE procurement/supply context and Ras Al Khaimah identity; do not create separate city pages without distinct value |
| Saudi Arabia | No dedicated page or independently verified operation/fulfillment evidence | First confirm delivery coverage, invoicing/import responsibility, local support and any applicable model requirements; only then publish a substantial KSA guide/service page |
| Qatar, Oman, Kuwait, Bahrain | No dedicated routes or market-specific operational evidence | Same validation gate; a factual GCC coverage page may be better than five thin duplicates |
| Arabic | No translation routing, Arabic copy or RTL templates found | Professional technical translation, RTL layout/number/unit QA, Arabic enquiry support confirmation and equivalent product scope |
| Hreflang | Not implemented; only one language/version exists | Not currently a missing mandatory tag. Add reciprocal language/region annotations only after genuine alternate pages exist; self-canonicalize each alternate |

Potential future structure: `/en/` and `/ar/` for language versions, with country-specific pages only where substantively justified. This is an option, not an instruction to move current URLs. Prefer preserving stable English URLs if a language-directory migration is unnecessary. Use accurate BCP 47 language/region codes and reciprocal links; do not point all GCC hreflang entries to identical generic pages. See [Google's localized-version guidance](https://developers.google.com/search/docs/specialty/international/localized-versions).

Country-specific electrical, conformity and procurement guidance requires current manufacturer/regulatory review. This audit does not assert Saudi certification, import authorization, local stock or branch presence.

## 11. Analytics audit — no changes

- Active head loader is GTM **GTM-P3QXL4PJ**, wrapped by consent/production gating in `client/index.html` and `client/src/analytics.ts`. The old ID in the request is stale.
- The public container request returned 200 and contained **G-GFDN7SXCXR** and **wyztec_page_view**. This confirms those strings exist in the published resource, not that all tags/consent/GA4 administration settings are correct.
- No separate direct GA4 config or page-view event implementation is installed in application code. The gtag-compatible queue is used for consent commands, and the official GTM loader is invoked once.
- `AnalyticsConsent.tsx` watches pathname; `analytics.ts` emits sanitized `wyztec_page_view` objects and deduplicates identical canonical page locations. Queries/fragments are stripped, unknown paths collapse to `/not-found`, legacy aliases map to canonical product paths, and form tracking calls remain no-ops.
- Allowed production hosts: www, non-www and the named Vercel production alias. Localhost/development and arbitrary preview hosts are excluded. No Google request is made by this code before opt-in; advertising defaults remain denied. Body noscript markup is deliberately inert inside a template, not an active fallback.
- Consent choice is stored for 180 days, withdrawal sets the GA-disable flag and clears GA cookies. Current code does not listen for another tab changing consent and does not reevaluate saved expiry on each navigation. Full consent enforcement for arbitrary GTM tags requires a separate container audit.
- Hardcoded analytics page locations still use non-www, matching the canonical inconsistency. Product page titles in analytics are grouped as `Product | Wyztec`; individual products remain distinguishable by the sanitized URL.
- There are no working conversion events from `track('enquiry_submit', ...)` or `track('enquiry_add', ...)` because `track` is inactive. No enquiry was submitted to test conversion collection.
- Owner-provided earlier screenshots showed the base and GA4 event tags firing in Preview. They do not establish present GA4 Realtime data, published consent-template behavior, cross-tab withdrawal, automatic-event settings, or duplicate-free hits across every navigation. These remain account-level verification items.

Future analytics work should be separately approved. Keep one owner for page views (GTM), disable competing automatic/history events, use native consent APIs/templates as appropriate and never send names, email addresses, phone numbers, messages or quote identifiers as analytics payloads.

## 12. Recommended architecture and delivery plan

**Preferred starting option:** retain the current visual components and interaction model, but generate static HTML for the six main routes and 31 published product routes, plus curated hubs when added. Fetch only published public catalog data during an authorized build; ship no server credentials. Embed the page content and metadata, then hydrate filtering/enquiry controls. Create a controlled refresh/rebuild process for product publication changes and a failure policy that does not deploy an empty catalog.

**Alternative:** SSR with appropriate caching and genuine HTTP statuses if frequent catalog changes require request-time freshness. SSR should not make every page depend on an uncached database query. A framework migration is not automatically necessary; evaluate a focused Vite-compatible rendering pipeline first. Existing separate static-hosting artifacts are historical work, not proof that the active app already prerenders.

Acceptance criteria for an approved implementation:

1. A plain HTTP request to every indexable page contains its heading, substantive content, unique metadata, correct canonical and factual schema.
2. All preferred URLs agree on www; aliases redirect once; missing documents/assets return 404; sitemap contains only preferred valid published pages.
3. All products are reachable through crawlable category/listing links without needing a button click; search/filter combinations have deliberate index policies.
4. Product values preserve source scope; downloads/citations are model-appropriate and approved; no fabricated prices, stock or authorizations appear.
5. Product layout shifts improve in repeated mobile tests; field measurements and accessibility checks are reviewed before declaring success.
6. Existing quote/contact behavior, Supabase data boundaries, styling, responsiveness and consent are regression-tested in a separate approved implementation phase. No live test submissions without an agreed test plan.

Suggested sequence: F02–F04 normalization/status fixes; F01/F05/F06 rendering/discovery foundation; F07/F09/F10/F14 product evidence; F12/F13/F20 quality improvements; F16/F21 editorial/localization rollout after operational validation. Establish F22 baselines as soon as read-only account reports are available. Analytics findings remain recommendations only.

## 13. Evidence references and remaining approvals

Primary local evidence: `client/index.html`, `client/src/main.tsx`, `client/src/components/SEO.tsx`, `client/src/config.ts`, `client/src/pages/*`, `client/src/components/{Sections,ProductImage,ProductCard,ProductModelTable,Layout,Overlay,ContactForm}.tsx`, `client/src/styles.css`, `client/src/analytics.ts`, `client/src/components/AnalyticsConsent.tsx`, `server/src/{app,config,database,submissions}.ts`, `server/src/repositories/products.ts`, `server/src/data/*`, `api/index.mjs`, `vercel.json`, and the product content/specification review documents.

Live evidence: https://www.wyztec.com/, https://www.wyztec.com/api/products, https://www.wyztec.com/robots.txt, https://www.wyztec.com/sitemap.xml, every Appendix A product document, sample aliases and the deliberate nonexistent probes described above.

Additional authoritative guidance: [pagination and incremental loading](https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading), [GTM data layer](https://developers.google.com/tag-platform/tag-manager/datalayer), [Google consent mode](https://developers.google.com/tag-platform/security/guides/consent), and [manual GA4 page views](https://developers.google.com/analytics/devguides/collection/ga4/views). Guidance informs recommendations; it is not evidence of this site's rankings.

Before implementation, obtain approval for the chosen rendering approach and canonical host, read-only search/analytics reports, the historical URL export, confirmed GCC service coverage, approved manufacturer documents and technical reviewers. Do not automatically add AI-training permissions or publish location claims.

The appendices below are generated from the live published catalog snapshot and the checked-in alias map. Specifications are recorded as existing website content, not independently certified facts.


## Appendix A ? complete published product inventory and individual audits

All 31 product document URLs below returned HTTP 200 in the rendered-page audit. Each has a client-rendered Product schema and a non-www canonical, with no product-specific content in the initial HTML. Metadata below is derived from the live record and the checked-in SEO template, with settled sample DOM verification; it is not a claim that Google uses these exact search snippets.

| # | Product / brand | Category | Preferred URL | Spec rows | Images | Documents |
|---|---|---|---|---:|---:|---:|
| 1 | IE2 MOTOR / MARATHON | Marathon Motors | https://www.wyztec.com/products/meknoid-marathon-ie2-motor | 9 | 1 | 0 |
| 2 | IE3 MOTOR / MARATHON | Marathon Motors | https://www.wyztec.com/products/meknoid-marathon-ie3-motor | 10 | 1 | 0 |
| 3 | IE4 MOTOR / MARATHON | Marathon Motors | https://www.wyztec.com/products/meknoid-marathon-ie4-motor | 11 | 1 | 0 |
| 4 | CRANE DUTY MOTOR / MARATHON | Marathon Motors | https://www.wyztec.com/products/meknoid-marathon-crane-duty-motor | 6 | 1 | 0 |
| 5 | TEFC MOTOR / MARATHON | Marathon Motors | https://www.wyztec.com/products/meknoid-marathon-tefc-motor | 7 | 1 | 0 |
| 6 | SLIP RING MOTOR / MARATHON | Marathon Motors | https://www.wyztec.com/products/meknoid-marathon-slip-ring-motor | 6 | 1 | 0 |
| 7 | AXIAL FLOW FAN / MARATHON | Marathon Industrial Fans | https://www.wyztec.com/products/meknoid-marathon-axial-flow-fan | 6 | 1 | 0 |
| 8 | EXHAUST FAN / MARATHON | Marathon Industrial Fans | https://www.wyztec.com/products/meknoid-marathon-exhaust-fan | 6 | 1 | 0 |
| 9 | CENTRIFUGAL FAN / MARATHON | Marathon Industrial Fans | https://www.wyztec.com/products/meknoid-marathon-centrifugal-fan | 6 | 1 | 0 |
| 10 | Induction Motor / Siemens | Siemens Motors | https://www.wyztec.com/products/siemens-induction-motor | 6 | 1 | 0 |
| 11 | IE4 Motor / Siemens | Siemens Motors | https://www.wyztec.com/products/siemens-ie4-motor | 6 | 1 | 0 |
| 12 | Flange Mounting Motor / Siemens | Siemens Motors | https://www.wyztec.com/products/siemens-flange-mounting-motor | 6 | 1 | 0 |
| 13 | Flameproof Motors / Siemens | Siemens Motors | https://www.wyztec.com/products/siemens-flameproof-motors | 7 | 1 | 0 |
| 14 | HELICAL GEARBOX / PREMIUM TRANSMISSION | Premium Transmission Gearboxes | https://www.wyztec.com/products/meknoid-helical-gearbox | 10 | 1 | 0 |
| 15 | CRANE DUTY GEARBOX / PREMIUM TRANSMISSION | Premium Transmission Gearboxes | https://www.wyztec.com/products/meknoid-crane-duty-gearbox | 7 | 1 | 0 |
| 16 | ALTRA GEARBOX / ALTRA | Premium Transmission Gearboxes | https://www.wyztec.com/products/meknoid-altra-gearbox | 8 | 1 | 0 |
| 17 | BEVEL HELICAL GEARBOX / PREMIUM TRANSMISSION | Premium Transmission Gearboxes | https://www.wyztec.com/products/meknoid-bevel-helical-gearbox | 9 | 1 | 0 |
| 18 | PNEUMATIC CYLINDER / METAL WORK | Metal Work Pneumatics | https://www.wyztec.com/products/meknoid-metalwork-pneumatic-cylinder | 6 | 1 | 0 |
| 19 | FRL UNIT / METAL WORK | Metal Work Pneumatics | https://www.wyztec.com/products/meknoid-metalwork-frl-unit | 6 | 1 | 0 |
| 20 | PNEUMATIC FITTINGS / METAL WORK | Metal Work Pneumatics | https://www.wyztec.com/products/meknoid-metalwork-pneumatic-fittings | 6 | 1 | 0 |
| 21 | Valve Island / Metal Work | Metal Work Pneumatics | https://www.wyztec.com/products/metal-work-valve-island | 6 | 1 | 0 |
| 22 | Solenoid Valve / Metal Work | Metal Work Pneumatics | https://www.wyztec.com/products/metal-work-solenoid-valve | 9 | 1 | 0 |
| 23 | pH Sensor / JUMO | JUMO Instrumentation | https://www.wyztec.com/products/jumo-ph-sensor | 8 | 1 | 0 |
| 24 | JUMO AQUIS Touch / JUMO | JUMO Instrumentation | https://www.wyztec.com/products/jumo-jumo-aquis-touch | 9 | 1 | 0 |
| 25 | JUMO CTI 750 / JUMO | JUMO Instrumentation | https://www.wyztec.com/products/jumo-jumo-cti-750 | 9 | 1 | 0 |
| 26 | Flowmeters / JUMO | JUMO Instrumentation | https://www.wyztec.com/products/jumo-flowmeters | 5 | 1 | 0 |
| 27 | Paperless Recorders / JUMO | JUMO Instrumentation | https://www.wyztec.com/products/jumo-paperless-recorders | 5 | 1 | 0 |
| 28 | Electromagnetic Flowmeter - flowTRANS MAG H20 / JUMO | JUMO Instrumentation | https://www.wyztec.com/products/jumo-flowtrans-mag-h20 | 21 | 1 | 0 |
| 29 | Industrial Transmitter - JUMO dTRANS AS 02 / JUMO | JUMO Instrumentation | https://www.wyztec.com/products/jumo-dtrans-as-02 | 11 | 1 | 0 |
| 30 | Paperless Recorder - JUMO LOGOSCREEN 700 / JUMO | JUMO Instrumentation | https://www.wyztec.com/products/jumo-logoscreen-700 | 22 | 1 | 0 |
| 31 | Thermocouples - JUMO / JUMO | JUMO Instrumentation | https://www.wyztec.com/products/jumo-thermocouples | 5 | 2 | 0 |

### A1. MARATHON ? IE2 MOTOR

- **Record/reference:** WYZ-032; raw brand: MARATHON; category: Marathon Motors.
- **URL:** https://www.wyztec.com/products/meknoid-marathon-ie2-motor
- **Current canonical:** https://wyztec.com/products/meknoid-marathon-ie2-motor (F02).
- **Current title:** MARATHON IE2 MOTOR | Wyztec
- **Current meta description:** IE2 induction motors for everyday pumping, ventilation and conveying duties.
- **Current overview:** Keep essential plant equipment moving with Marathon IE2 motors. This range provides a practical drive option for pumps, fans and conveyors, with frame size, speed and mounting selected to match your machine.
- **Content depth:** 4 feature entries; 4 application entries; selection guide present; industry associations: Water Treatment, Material Handling, Packaging Industries.
- **Image availability:** https://www.wyztec.com/images/products/meknoid-marathon-ie2-motor/1.webp (alt: IE2 MOTOR). Image paths passed the live image check. Images are representative; exact-model identification is not certified.
- **Datasheet/document availability:** None exposed in the published record.
- **Specification verification:** verified=false; source caveat: TerraMAX SCA family data. The 15 kW figures describe one four-pole catalog example; confirm the data for your selected rating and supply.

**Existing technical specifications (recorded, not independently certified):**

| Field | Existing value |
|---|---|
| Reference series | Marathon TerraMAX SCA |
| Efficiency class | IE2 |
| Published family power range | 0.75–375 kW |
| 15 kW example: poles / speed | 4 poles / 1,465 rpm |
| 15 kW example: full-load efficiency | 90.6% |
| 15 kW example: IEC frame | 160L |
| 15 kW example: mass | 140 kg |
| 15 kW example: locked-rotor current | 6.5 times rated current |
| Order selection | Confirm winding, supply, mounting dimensions and applicable efficiency requirements. |

**Individual finding and recommendation:** Public source/download evidence is missing and the record is not model-verified (F07/F14, **High**). This can delay technical evaluation and makes independent citation harder. Add the applicable approved manufacturer document and revision, verify the order/configuration scope and preserve the caveat above. Estimated effort: **0.5?2 technical-review hours for this record**, excluding manufacturer response time and shared implementation. Affected evidence: this URL, live /api/products record, server/src/data/product-specifications.ts and PRODUCT-SPECIFICATIONS-REVIEW.txt.

**Missing information to resolve:** Exact offered configuration/order code and current manufacturer document, plus the model-specific conditions described in the scope note. Prices, stock, certification and lead times are not asserted here; their absence is not permission to invent them.

**Duplicate/entity risk:** Motor family/duty intent overlaps with adjacent listings. Differentiate efficiency, duty and mounting using the existing scope note instead of repeating generic supplier copy. Relevant F09/F10/F11 editorial review is **Medium**, approximately **0.5?1 hour per record** after technical facts are confirmed.

**Keyword hypotheses:** ?marathon ie2 motor supplier UAE?; ?marathon ie2 motor specifications?; ?marathon ie2 motor selection?. Validate phrasing/demand before use. Saudi/GCC variants require confirmed service coverage.

### A2. MARATHON ? IE3 MOTOR

- **Record/reference:** WYZ-033; raw brand: MARATHON; category: Marathon Motors.
- **URL:** https://www.wyztec.com/products/meknoid-marathon-ie3-motor
- **Current canonical:** https://wyztec.com/products/meknoid-marathon-ie3-motor (F02).
- **Current title:** MARATHON IE3 MOTOR | Wyztec
- **Current meta description:** Premium-efficiency motors for production lines with long operating hours.
- **Current overview:** Marathon IE3 motors combine industrial induction-motor operation with the IE3 premium-efficiency class. They are a useful choice when upgrading regularly operated pumps, fans or conveyors and evaluating energy use over the life of the equipment.
- **Content depth:** 4 feature entries; 4 application entries; selection guide present; industry associations: Water Treatment, Food & Beverages, Material Handling.
- **Image availability:** https://www.wyztec.com/images/products/meknoid-marathon-ie3-motor/1.webp (alt: IE3 MOTOR). Image paths passed the live image check. Images are representative; exact-model identification is not certified.
- **Datasheet/document availability:** None exposed in the published record.
- **Specification verification:** verified=false; source caveat: TerraMAX TCA family data. The schedule contains selected four-pole examples with current stated at 415 V; each line is a different motor rating.

**Existing technical specifications (recorded, not independently certified):**

| Field | Existing value |
|---|---|
| Reference series | Marathon TerraMAX TCA |
| Efficiency class | IE3 |
| Published family power range | 0.75–375 kW |
| 7.5 kW example (4-pole) | Frame 132M; 1,470 rpm; 13.9 A at 415 V; 90.4% full-load efficiency; 93 kg |
| 15 kW example (4-pole) | Frame 160L; 1,476 rpm; 26.7 A at 415 V; 92.1% full-load efficiency; 178 kg |
| 30 kW example (4-pole) | Frame 200L; 1,479 rpm; 52 A at 415 V; 93.6% full-load efficiency; 271 kg |
| 55 kW example (4-pole) | Frame 250M; 1,487 rpm; 94 A at 415 V; 94.6% full-load efficiency; 535 kg |
| 90 kW example (4-pole) | Frame 280M; 1,489 rpm; 151 A at 415 V; 95.2% full-load efficiency; 755 kg |
| 132 kW example (4-pole) | Frame 315M; 1,488 rpm; 218 A at 415 V; 95.6% full-load efficiency; 1,016 kg |
| 15 kW example: locked-rotor current | 7.6 times rated current |

**Individual finding and recommendation:** Public source/download evidence is missing and the record is not model-verified (F07/F14, **High**). This can delay technical evaluation and makes independent citation harder. Add the applicable approved manufacturer document and revision, verify the order/configuration scope and preserve the caveat above. Estimated effort: **0.5?2 technical-review hours for this record**, excluding manufacturer response time and shared implementation. Affected evidence: this URL, live /api/products record, server/src/data/product-specifications.ts and PRODUCT-SPECIFICATIONS-REVIEW.txt.

**Missing information to resolve:** Exact offered configuration/order code and current manufacturer document, plus the model-specific conditions described in the scope note. Prices, stock, certification and lead times are not asserted here; their absence is not permission to invent them.

**Duplicate/entity risk:** Motor family/duty intent overlaps with adjacent listings. Differentiate efficiency, duty and mounting using the existing scope note instead of repeating generic supplier copy. Relevant F09/F10/F11 editorial review is **Medium**, approximately **0.5?1 hour per record** after technical facts are confirmed.

**Keyword hypotheses:** ?marathon ie3 motor supplier UAE?; ?marathon ie3 motor specifications?; ?marathon ie3 motor selection?. Validate phrasing/demand before use. Saudi/GCC variants require confirmed service coverage.

### A3. MARATHON ? IE4 MOTOR

- **Record/reference:** WYZ-034; raw brand: MARATHON; category: Marathon Motors.
- **URL:** https://www.wyztec.com/products/meknoid-marathon-ie4-motor
- **Current canonical:** https://wyztec.com/products/meknoid-marathon-ie4-motor (F02).
- **Current title:** MARATHON IE4 MOTOR | Wyztec
- **Current meta description:** Super-premium efficiency for industrial drives that work throughout the day.
- **Current overview:** Marathon IE4 motors bring super-premium efficiency to frequently operated industrial equipment. Select this range for a new drive or an efficiency upgrade, with the final motor matched to the real load rather than nameplate power alone.
- **Content depth:** 4 feature entries; 4 application entries; selection guide present; industry associations: Water Treatment, Packaging Industries, Material Handling.
- **Image availability:** https://www.wyztec.com/images/products/meknoid-marathon-ie4-motor/1.webp (alt: IE4 MOTOR). Image paths passed the live image check. Images are representative; exact-model identification is not certified.
- **Datasheet/document availability:** None exposed in the published record.
- **Specification verification:** verified=false; source caveat: TerraMAX QCA catalog-family data. Limits and mounting depend on the order code; the 15 kW example must not be applied to other ratings.

**Existing technical specifications (recorded, not independently certified):**

| Field | Existing value |
|---|---|
| Reference series | Marathon TerraMAX QCA |
| Efficiency class | IE4 |
| Published family power range | 0.75–315 kW |
| Pole range | 2–8 poles, according to rating |
| IEC frame range | 80–355 |
| Base-design protection | IP55 |
| Insulation / temperature rise | Class F insulation / class B rise |
| Base-design ambient | 40 °C |
| 15 kW, four-pole example | 93.9% full-load efficiency; frame 160L; 192 kg |
| 15 kW example: locked-rotor current | 8.5 times rated current |
| Supply and drive selection | Specify winding, frequency, VFD speed range and load torque curve. |

**Individual finding and recommendation:** Public source/download evidence is missing and the record is not model-verified (F07/F14, **High**). This can delay technical evaluation and makes independent citation harder. Add the applicable approved manufacturer document and revision, verify the order/configuration scope and preserve the caveat above. Estimated effort: **0.5?2 technical-review hours for this record**, excluding manufacturer response time and shared implementation. Affected evidence: this URL, live /api/products record, server/src/data/product-specifications.ts and PRODUCT-SPECIFICATIONS-REVIEW.txt.

**Missing information to resolve:** Exact offered configuration/order code and current manufacturer document, plus the model-specific conditions described in the scope note. Prices, stock, certification and lead times are not asserted here; their absence is not permission to invent them.

**Duplicate/entity risk:** Motor family/duty intent overlaps with adjacent listings. Differentiate efficiency, duty and mounting using the existing scope note instead of repeating generic supplier copy. Relevant F09/F10/F11 editorial review is **Medium**, approximately **0.5?1 hour per record** after technical facts are confirmed.

**Keyword hypotheses:** ?marathon ie4 motor supplier UAE?; ?marathon ie4 motor specifications?; ?marathon ie4 motor selection?. Validate phrasing/demand before use. Saudi/GCC variants require confirmed service coverage.

### A4. MARATHON ? CRANE DUTY MOTOR

- **Record/reference:** WYZ-035; raw brand: MARATHON; category: Marathon Motors.
- **URL:** https://www.wyztec.com/products/meknoid-marathon-crane-duty-motor
- **Current canonical:** https://wyztec.com/products/meknoid-marathon-crane-duty-motor (F02).
- **Current title:** MARATHON CRANE DUTY MOTOR | Wyztec
- **Current meta description:** Motor selection built around repeated lifting, travel and reversing cycles.
- **Current overview:** Crane movement places different demands on a motor from a continuously running pump. Marathon crane-duty motors address intermittent lifting and travel duties, where starts, stops, reversals and load inertia are central to selection.
- **Content depth:** 4 feature entries; 4 application entries; selection guide present; industry associations: Material Handling, Shipbuilding, Concrete Industries.
- **Image availability:** https://www.wyztec.com/images/products/meknoid-marathon-crane-duty-motor/1.webp (alt: CRANE DUTY MOTOR). Image paths passed the live image check. Images are representative; exact-model identification is not certified.
- **Datasheet/document availability:** None exposed in the published record.
- **Specification verification:** verified=false; source caveat: SCV / TCV family ranges for intermittent crane service. Thermal suitability depends on the complete operating cycle, not shaft power alone.

**Existing technical specifications (recorded, not independently certified):**

| Field | Existing value |
|---|---|
| Reference series | Marathon SCV / TCV |
| Operating duty | Intermittent crane duty |
| Four-pole family power range | 0.37–375 kW |
| Six-pole family power range | 0.37–315 kW |
| Movement to specify | Hoist, cross travel or long travel |
| Duty inputs required | Starts per hour, duty factor, reflected inertia, braking and reversals |

**Individual finding and recommendation:** Public source/download evidence is missing and the record is not model-verified (F07/F14, **High**). This can delay technical evaluation and makes independent citation harder. Add the applicable approved manufacturer document and revision, verify the order/configuration scope and preserve the caveat above. Estimated effort: **0.5?2 technical-review hours for this record**, excluding manufacturer response time and shared implementation. Affected evidence: this URL, live /api/products record, server/src/data/product-specifications.ts and PRODUCT-SPECIFICATIONS-REVIEW.txt.

**Missing information to resolve:** Exact offered configuration/order code and current manufacturer document, plus the model-specific conditions described in the scope note. Prices, stock, certification and lead times are not asserted here; their absence is not permission to invent them.

**Duplicate/entity risk:** Motor family/duty intent overlaps with adjacent listings. Differentiate efficiency, duty and mounting using the existing scope note instead of repeating generic supplier copy. Relevant F09/F10/F11 editorial review is **Medium**, approximately **0.5?1 hour per record** after technical facts are confirmed.

**Keyword hypotheses:** ?marathon crane duty motor supplier UAE?; ?marathon crane duty motor specifications?; ?marathon crane duty motor selection?. Validate phrasing/demand before use. Saudi/GCC variants require confirmed service coverage.

### A5. MARATHON ? TEFC MOTOR

- **Record/reference:** WYZ-036; raw brand: MARATHON; category: Marathon Motors.
- **URL:** https://www.wyztec.com/products/meknoid-marathon-tefc-motor
- **Current canonical:** https://wyztec.com/products/meknoid-marathon-tefc-motor (F02).
- **Current title:** MARATHON TEFC MOTOR | Wyztec
- **Current meta description:** Enclosed motor construction with external fan cooling for plant machinery.
- **Current overview:** A totally enclosed fan-cooled motor uses an external fan to carry heat away from the motor housing. Marathon TEFC motors serve industrial pump, fan and conveyor duties where this enclosure and cooling arrangement suit the installation.
- **Content depth:** 4 feature entries; 4 application entries; selection guide present; industry associations: Water Treatment, Concrete Industries, Sugar Industries.
- **Image availability:** https://www.wyztec.com/images/products/meknoid-marathon-tefc-motor/1.webp (alt: TEFC MOTOR). Image paths passed the live image check. Images are representative; exact-model identification is not certified.
- **Datasheet/document availability:** None exposed in the published record.
- **Specification verification:** verified=false; source caveat: Flowpak family reference. Maximum power and voltage describe available family options and are not a single motor rating.

**Existing technical specifications (recorded, not independently certified):**

| Field | Existing value |
|---|---|
| Reference series | Marathon Flowpak |
| Motor construction | Cage induction motor |
| Cooling / enclosure | Totally enclosed, fan-cooled (TEFC) |
| Published family output | Up to 800 kW |
| Published family voltage | Up to 6.6 kV |
| Mounting arrangements | Horizontal or vertical builds |
| Installation selection | Confirm enclosure, cooling-air clearance, supply voltage and motor protection. |

**Individual finding and recommendation:** Public source/download evidence is missing and the record is not model-verified (F07/F14, **High**). This can delay technical evaluation and makes independent citation harder. Add the applicable approved manufacturer document and revision, verify the order/configuration scope and preserve the caveat above. Estimated effort: **0.5?2 technical-review hours for this record**, excluding manufacturer response time and shared implementation. Affected evidence: this URL, live /api/products record, server/src/data/product-specifications.ts and PRODUCT-SPECIFICATIONS-REVIEW.txt.

**Missing information to resolve:** Exact offered configuration/order code and current manufacturer document, plus the model-specific conditions described in the scope note. Prices, stock, certification and lead times are not asserted here; their absence is not permission to invent them.

**Duplicate/entity risk:** Motor family/duty intent overlaps with adjacent listings. Differentiate efficiency, duty and mounting using the existing scope note instead of repeating generic supplier copy. Relevant F09/F10/F11 editorial review is **Medium**, approximately **0.5?1 hour per record** after technical facts are confirmed.

**Keyword hypotheses:** ?marathon tefc motor supplier UAE?; ?marathon tefc motor specifications?; ?marathon tefc motor selection?. Validate phrasing/demand before use. Saudi/GCC variants require confirmed service coverage.

### A6. MARATHON ? SLIP RING MOTOR

- **Record/reference:** WYZ-037; raw brand: MARATHON; category: Marathon Motors.
- **URL:** https://www.wyztec.com/products/meknoid-marathon-slip-ring-motor
- **Current canonical:** https://wyztec.com/products/meknoid-marathon-slip-ring-motor (F02).
- **Current title:** MARATHON SLIP RING MOTOR | Wyztec
- **Current meta description:** Wound-rotor motors for controlled starting of demanding mechanical loads.
- **Current overview:** Marathon slip-ring motors use a wound rotor with accessible rotor connections for an external starting circuit. They suit duties where starting torque, acceleration and repeated movement need to be coordinated with the driven machine.
- **Content depth:** 4 feature entries; 4 application entries; selection guide present; industry associations: Material Handling, Shipbuilding, Concrete Industries.
- **Image availability:** https://www.wyztec.com/images/products/meknoid-marathon-slip-ring-motor/1.webp (alt: SLIP RING MOTOR). Image paths passed the live image check. Images are representative; exact-model identification is not certified.
- **Datasheet/document availability:** None exposed in the published record.
- **Specification verification:** verified=false; source caveat: KS construction and selection data. The guide does not give a power or voltage schedule for this family; supply the motor and rotor nameplates for a rated selection.

**Existing technical specifications (recorded, not independently certified):**

| Field | Existing value |
|---|---|
| Reference series | Marathon KS |
| Rotor construction | Wound rotor with slip rings |
| Starting arrangement | External rotor resistance for controlled acceleration |
| Rotor electrical data | Specify rotor voltage and current for the selected motor. |
| Starting-duty inputs | Resistor stages, starting time and driven-load inertia |
| Maintenance provision | Access for slip-ring and brush maintenance |

**Individual finding and recommendation:** Public source/download evidence is missing and the record is not model-verified (F07/F14, **High**). This can delay technical evaluation and makes independent citation harder. Add the applicable approved manufacturer document and revision, verify the order/configuration scope and preserve the caveat above. Estimated effort: **0.5?2 technical-review hours for this record**, excluding manufacturer response time and shared implementation. Affected evidence: this URL, live /api/products record, server/src/data/product-specifications.ts and PRODUCT-SPECIFICATIONS-REVIEW.txt.

**Missing information to resolve:** Exact offered configuration/order code and current manufacturer document, plus the model-specific conditions described in the scope note. Prices, stock, certification and lead times are not asserted here; their absence is not permission to invent them.

**Duplicate/entity risk:** Motor family/duty intent overlaps with adjacent listings. Differentiate efficiency, duty and mounting using the existing scope note instead of repeating generic supplier copy. Relevant F09/F10/F11 editorial review is **Medium**, approximately **0.5?1 hour per record** after technical facts are confirmed.

**Keyword hypotheses:** ?marathon slip ring motor supplier UAE?; ?marathon slip ring motor specifications?; ?marathon slip ring motor selection?. Validate phrasing/demand before use. Saudi/GCC variants require confirmed service coverage.

### A7. MARATHON ? AXIAL FLOW FAN

- **Record/reference:** WYZ-038; raw brand: MARATHON; category: Marathon Industrial Fans.
- **URL:** https://www.wyztec.com/products/meknoid-marathon-axial-flow-fan
- **Current canonical:** https://wyztec.com/products/meknoid-marathon-axial-flow-fan (F02).
- **Current title:** MARATHON AXIAL FLOW FAN | Wyztec
- **Current meta description:** Direct airflow for industrial ventilation and air circulation.
- **Current overview:** Marathon axial-flow fans move air along the axis of the impeller, making them useful for ventilation routes with a relatively direct airflow path. Match the fan to both the required air volume and the resistance of the complete system.
- **Content depth:** 4 feature entries; 4 application entries; selection guide present; industry associations: Concrete Industries, Sugar Industries, Shipbuilding.
- **Image availability:** https://www.wyztec.com/images/products/meknoid-marathon-axial-flow-fan/1.webp (alt: AXIAL FLOW FAN). Image paths passed the live image check. Images are representative; exact-model identification is not certified.
- **Datasheet/document availability:** None exposed in the published record.
- **Specification verification:** verified=false; source caveat: Published Marathon axial-fan family limits. Maximum air delivery, diameter and motor power may belong to different selections; request the fan curve at your duty point.

**Existing technical specifications (recorded, not independently certified):**

| Field | Existing value |
|---|---|
| Fan arrangement | Axial flow |
| Published diameter range | 12–75 in |
| Family motor-power range | 0.37–110 kW |
| Motor pole options | 2 / 4 / 6 / 8 poles |
| Family air-delivery limit | Up to 300,000 m³/h |
| Duty-point inputs | Required airflow, system static pressure and air density |

**Individual finding and recommendation:** Public source/download evidence is missing and the record is not model-verified (F07/F14, **High**). This can delay technical evaluation and makes independent citation harder. Add the applicable approved manufacturer document and revision, verify the order/configuration scope and preserve the caveat above. Estimated effort: **0.5?2 technical-review hours for this record**, excluding manufacturer response time and shared implementation. Affected evidence: this URL, live /api/products record, server/src/data/product-specifications.ts and PRODUCT-SPECIFICATIONS-REVIEW.txt.

**Missing information to resolve:** Exact offered configuration/order code and current manufacturer document, plus the model-specific conditions described in the scope note. Prices, stock, certification and lead times are not asserted here; their absence is not permission to invent them.

**Duplicate/entity risk:** No exact duplicate description or tagline detected. Shared template text is normal; maintain the product-specific definition, selection criteria and source scope. Relevant F09/F10/F11 editorial review is **Medium**, approximately **0.5?1 hour per record** after technical facts are confirmed.

**Keyword hypotheses:** ?marathon axial flow fan supplier UAE?; ?marathon axial flow fan specifications?; ?marathon axial flow fan selection?. Validate phrasing/demand before use. Saudi/GCC variants require confirmed service coverage.

### A8. MARATHON ? EXHAUST FAN

- **Record/reference:** WYZ-039; raw brand: MARATHON; category: Marathon Industrial Fans.
- **URL:** https://www.wyztec.com/products/meknoid-marathon-exhaust-fan
- **Current canonical:** https://wyztec.com/products/meknoid-marathon-exhaust-fan (F02).
- **Current title:** MARATHON EXHAUST FAN | Wyztec
- **Current meta description:** Ventilate work areas by removing warm, stale air at the source.
- **Current overview:** Marathon exhaust fans support everyday air exchange in workshops, utility rooms and production spaces. Propeller-style fans are particularly useful for short, low-resistance exhaust paths, with fresh make-up air included in the ventilation plan.
- **Content depth:** 4 feature entries; 4 application entries; selection guide present; industry associations: Packaging Industries, Material Handling, Concrete Industries.
- **Image availability:** https://www.wyztec.com/images/products/meknoid-marathon-exhaust-fan/1.webp (alt: EXHAUST FAN). Image paths passed the live image check. Images are representative; exact-model identification is not certified.
- **Datasheet/document availability:** None exposed in the published record.
- **Specification verification:** verified=false; source caveat: The guide lists individual propeller-fan examples and a separate roof-extractor range. These figures do not describe one interchangeable fan.

**Existing technical specifications (recorded, not independently certified):**

| Field | Existing value |
|---|---|
| Reference family | Marathon exhaust / propeller fans |
| GPN30061 example | 300 mm diameter; single phase; 900 rpm |
| GPN45063 example | 450 mm diameter; three phase; 900 rpm |
| Roof-extractor family diameter | 19–60 in |
| System allowances | Louver, guard, backdraft shutter and make-up air path |
| Installation conditions | Specify wall or roof mounting and weather exposure. |

**Individual finding and recommendation:** Public source/download evidence is missing and the record is not model-verified (F07/F14, **High**). This can delay technical evaluation and makes independent citation harder. Add the applicable approved manufacturer document and revision, verify the order/configuration scope and preserve the caveat above. Estimated effort: **0.5?2 technical-review hours for this record**, excluding manufacturer response time and shared implementation. Affected evidence: this URL, live /api/products record, server/src/data/product-specifications.ts and PRODUCT-SPECIFICATIONS-REVIEW.txt.

**Missing information to resolve:** Exact offered configuration/order code and current manufacturer document, plus the model-specific conditions described in the scope note. Prices, stock, certification and lead times are not asserted here; their absence is not permission to invent them.

**Duplicate/entity risk:** No exact duplicate description or tagline detected. Shared template text is normal; maintain the product-specific definition, selection criteria and source scope. Relevant F09/F10/F11 editorial review is **Medium**, approximately **0.5?1 hour per record** after technical facts are confirmed.

**Keyword hypotheses:** ?marathon exhaust fan supplier UAE?; ?marathon exhaust fan specifications?; ?marathon exhaust fan selection?. Validate phrasing/demand before use. Saudi/GCC variants require confirmed service coverage.

### A9. MARATHON ? CENTRIFUGAL FAN

- **Record/reference:** WYZ-040; raw brand: MARATHON; category: Marathon Industrial Fans.
- **URL:** https://www.wyztec.com/products/meknoid-marathon-centrifugal-fan
- **Current canonical:** https://wyztec.com/products/meknoid-marathon-centrifugal-fan (F02).
- **Current title:** MARATHON CENTRIFUGAL FAN | Wyztec
- **Current meta description:** Air movement for ductwork, filtration and process ventilation systems.
- **Current overview:** Marathon centrifugal fans move air through an impeller and casing to serve systems with duct or filter resistance. A choice of impeller designs allows selection around the airflow, pressure and characteristics of the air being handled.
- **Content depth:** 4 feature entries; 4 application entries; selection guide present; industry associations: Concrete Industries, Sugar Industries, Packaging Industries.
- **Image availability:** https://www.wyztec.com/images/products/meknoid-marathon-centrifugal-fan/1.webp (alt: CENTRIFUGAL FAN). Image paths passed the live image check. Images are representative; exact-model identification is not certified.
- **Datasheet/document availability:** None exposed in the published record.
- **Specification verification:** verified=false; source caveat: Published family maxima are separate limits, not a simultaneous operating point. Confirm airflow, pressure, shaft power and material suitability on the selected fan curve.

**Existing technical specifications (recorded, not independently certified):**

| Field | Existing value |
|---|---|
| Fan arrangement | Centrifugal |
| Impeller families | Backward-curved, forward-curved and radial |
| Family air-delivery limit | Up to 300,000 m³/h |
| Family static-pressure limit | Up to 800 mm water gauge (approximately 7.85 kPa) |
| Process inputs | Dust loading, erosion risk, air temperature and density |
| Required performance data | Plotted duty point, efficiency, shaft power, sound conditions and stable operating region |

**Individual finding and recommendation:** Public source/download evidence is missing and the record is not model-verified (F07/F14, **High**). This can delay technical evaluation and makes independent citation harder. Add the applicable approved manufacturer document and revision, verify the order/configuration scope and preserve the caveat above. Estimated effort: **0.5?2 technical-review hours for this record**, excluding manufacturer response time and shared implementation. Affected evidence: this URL, live /api/products record, server/src/data/product-specifications.ts and PRODUCT-SPECIFICATIONS-REVIEW.txt.

**Missing information to resolve:** Exact offered configuration/order code and current manufacturer document, plus the model-specific conditions described in the scope note. Prices, stock, certification and lead times are not asserted here; their absence is not permission to invent them.

**Duplicate/entity risk:** No exact duplicate description or tagline detected. Shared template text is normal; maintain the product-specific definition, selection criteria and source scope. Relevant F09/F10/F11 editorial review is **Medium**, approximately **0.5?1 hour per record** after technical facts are confirmed.

**Keyword hypotheses:** ?marathon centrifugal fan supplier UAE?; ?marathon centrifugal fan specifications?; ?marathon centrifugal fan selection?. Validate phrasing/demand before use. Saudi/GCC variants require confirmed service coverage.

### A10. Siemens ? Induction Motor

- **Record/reference:** WYZ-010; raw brand: Siemens; category: Siemens Motors.
- **URL:** https://www.wyztec.com/products/siemens-induction-motor
- **Current canonical:** https://wyztec.com/products/siemens-induction-motor (F02).
- **Current title:** Siemens Induction Motor | Wyztec
- **Current meta description:** Versatile induction drives for pumps, fans and production machinery.
- **Current overview:** Siemens industrial induction motors convert electrical power into the rotary motion that keeps plant equipment running. Choose the appropriate motor family for your load, installation and supply, whether fitting new machinery or replacing an existing drive.
- **Content depth:** 4 feature entries; 4 application entries; selection guide present; industry associations: Water Treatment, Material Handling, Packaging Industries.
- **Image availability:** https://www.wyztec.com/images/products/siemens-induction-motor/1.webp (alt: Siemens Induction Motor — efficient three-phase industrial drive systems). Image paths passed the live image check. Images are representative; exact-model identification is not certified.
- **Datasheet/document availability:** None exposed in the published record.
- **Specification verification:** verified=false; source caveat: GP asynchronous-motor selection reference for Siemens SIMOTICS replacement enquiries. Exact electrical and mechanical ratings require the installed nameplate and a current order code.

**Existing technical specifications (recorded, not independently certified):**

| Field | Existing value |
|---|---|
| Reference family | Innomotics GP / Siemens SIMOTICS enquiry |
| Motor principle | Asynchronous induction motor |
| Pole selections discussed | 2 / 4 / 6 poles; verify loaded speed |
| Drive method | Direct-on-line or converter duty, selected by model |
| Electrical selection | Specify rated output, voltage and required operating speed. |
| Mechanical selection | Confirm IEC frame, shaft height and installation drawing. |

**Individual finding and recommendation:** Public source/download evidence is missing and the record is not model-verified (F07/F14, **High**). This can delay technical evaluation and makes independent citation harder. Add the applicable approved manufacturer document and revision, verify the order/configuration scope and preserve the caveat above. Estimated effort: **0.5?2 technical-review hours for this record**, excluding manufacturer response time and shared implementation. Affected evidence: this URL, live /api/products record, server/src/data/product-specifications.ts and PRODUCT-SPECIFICATIONS-REVIEW.txt.

**Missing information to resolve:** Exact offered configuration/order code and current manufacturer document, plus the model-specific conditions described in the scope note. Prices, stock, certification and lead times are not asserted here; their absence is not permission to invent them.

**Duplicate/entity risk:** Clarify Siemens legacy-product vs Innomotics current-family identity; overlapping motor duties are not proof that the products are interchangeable. Relevant F09/F10/F11 editorial review is **Medium**, approximately **0.5?1 hour per record** after technical facts are confirmed.

**Keyword hypotheses:** ?siemens induction motor supplier UAE?; ?siemens induction motor specifications?; ?siemens induction motor selection?. Validate phrasing/demand before use. Saudi/GCC variants require confirmed service coverage.

### A11. Siemens ? IE4 Motor

- **Record/reference:** WYZ-011; raw brand: Siemens; category: Siemens Motors.
- **URL:** https://www.wyztec.com/products/siemens-ie4-motor
- **Current canonical:** https://wyztec.com/products/siemens-ie4-motor (F02).
- **Current title:** Siemens IE4 Motor | Wyztec
- **Current meta description:** Super-premium-efficiency drive options for frequently operated equipment.
- **Current overview:** Siemens IE4 motor selections focus on reducing motor losses in applications with substantial operating hours. Evaluate this efficiency class alongside the actual duty, installation dimensions and control system when planning a new drive or replacement.
- **Content depth:** 4 feature entries; 4 application entries; selection guide present; industry associations: Water Treatment, Food & Beverages, Material Handling.
- **Image availability:** https://www.wyztec.com/images/products/siemens-ie4-motor/1.webp (alt: Siemens IE4 Motor — efficient three-phase industrial drive systems). Image paths passed the live image check. Images are representative; exact-model identification is not certified.
- **Datasheet/document availability:** None exposed in the published record.
- **Specification verification:** verified=false; source caveat: GP / SD IE4 configuration reference. The guide supplies selection criteria rather than a fixed power, voltage or frame schedule for this listing.

**Existing technical specifications (recorded, not independently certified):**

| Field | Existing value |
|---|---|
| Reference families | Innomotics GP / SD |
| Efficiency class | IE4 configurations |
| Efficiency comparison | Use full-load and partial-load values for the selected rating. |
| Electrical checks | Power factor and acceleration current |
| Converter-duty checks | Cooling performance at the minimum required VFD speed |
| Replacement identification | Match the installed Siemens SIMOTICS nameplate and drawing. |

**Individual finding and recommendation:** Public source/download evidence is missing and the record is not model-verified (F07/F14, **High**). This can delay technical evaluation and makes independent citation harder. Add the applicable approved manufacturer document and revision, verify the order/configuration scope and preserve the caveat above. Estimated effort: **0.5?2 technical-review hours for this record**, excluding manufacturer response time and shared implementation. Affected evidence: this URL, live /api/products record, server/src/data/product-specifications.ts and PRODUCT-SPECIFICATIONS-REVIEW.txt.

**Missing information to resolve:** Exact offered configuration/order code and current manufacturer document, plus the model-specific conditions described in the scope note. Prices, stock, certification and lead times are not asserted here; their absence is not permission to invent them.

**Duplicate/entity risk:** Clarify Siemens legacy-product vs Innomotics current-family identity; overlapping motor duties are not proof that the products are interchangeable. Relevant F09/F10/F11 editorial review is **Medium**, approximately **0.5?1 hour per record** after technical facts are confirmed.

**Keyword hypotheses:** ?siemens ie4 motor supplier UAE?; ?siemens ie4 motor specifications?; ?siemens ie4 motor selection?. Validate phrasing/demand before use. Saudi/GCC variants require confirmed service coverage.

### A12. Siemens ? Flange Mounting Motor

- **Record/reference:** WYZ-012; raw brand: Siemens; category: Siemens Motors.
- **URL:** https://www.wyztec.com/products/siemens-flange-mounting-motor
- **Current canonical:** https://wyztec.com/products/siemens-flange-mounting-motor (F02).
- **Current title:** Siemens Flange Mounting Motor | Wyztec
- **Current meta description:** A direct mechanical interface for pumps, gear units and machine assemblies.
- **Current overview:** A flange-mounted Siemens motor connects to the driven equipment through a defined mounting face. It is a practical arrangement for pump assemblies, gearbox inputs and machinery where the flange locates the motor and supports alignment.
- **Content depth:** 4 feature entries; 4 application entries; selection guide present; industry associations: Water Treatment, Packaging Industries, Food & Beverages.
- **Image availability:** https://www.wyztec.com/images/products/siemens-flange-mounting-motor/1.webp (alt: Siemens Flange Mounting Motor — direct coupling to pumps and compact machinery). Image paths passed the live image check. Images are representative; exact-model identification is not certified.
- **Datasheet/document availability:** None exposed in the published record.
- **Specification verification:** verified=false; source caveat: Mounting-selection information. B5 and B14 are different interfaces; confirm every dimension on the selected motor and driven-machine drawings.

**Existing technical specifications (recorded, not independently certified):**

| Field | Existing value |
|---|---|
| Mounting selection | B5 or B14, as required by the machine |
| B5 flange form | Generally a through-hole flange |
| B14 flange form | Smaller tapped-face mounting |
| Flange dimensions to match | Pilot diameter, bolt circle and thread |
| Shaft interface | Confirm shaft extension and coupling dimensions. |
| Load check | Verify permissible axial load for the selected bearing arrangement. |

**Individual finding and recommendation:** Public source/download evidence is missing and the record is not model-verified (F07/F14, **High**). This can delay technical evaluation and makes independent citation harder. Add the applicable approved manufacturer document and revision, verify the order/configuration scope and preserve the caveat above. Estimated effort: **0.5?2 technical-review hours for this record**, excluding manufacturer response time and shared implementation. Affected evidence: this URL, live /api/products record, server/src/data/product-specifications.ts and PRODUCT-SPECIFICATIONS-REVIEW.txt.

**Missing information to resolve:** Exact offered configuration/order code and current manufacturer document, plus the model-specific conditions described in the scope note. Prices, stock, certification and lead times are not asserted here; their absence is not permission to invent them.

**Duplicate/entity risk:** Clarify Siemens legacy-product vs Innomotics current-family identity; overlapping motor duties are not proof that the products are interchangeable. Relevant F09/F10/F11 editorial review is **Medium**, approximately **0.5?1 hour per record** after technical facts are confirmed.

**Keyword hypotheses:** ?siemens flange mounting motor supplier UAE?; ?siemens flange mounting motor specifications?; ?siemens flange mounting motor selection?. Validate phrasing/demand before use. Saudi/GCC variants require confirmed service coverage.

### A13. Siemens ? Flameproof Motors

- **Record/reference:** WYZ-013; raw brand: Siemens; category: Siemens Motors.
- **URL:** https://www.wyztec.com/products/siemens-flameproof-motors
- **Current canonical:** https://wyztec.com/products/siemens-flameproof-motors (F02).
- **Current title:** Siemens Flameproof Motors | Wyztec
- **Current meta description:** Application-specific motor selection for classified hazardous locations.
- **Current overview:** Siemens flameproof motor selections serve projects where the motor must match a defined hazardous-area classification. The precise protection concept, gas group, temperature class and certificate belong to the selected model and must align with the site specification.
- **Content depth:** 4 feature entries; 4 application entries; selection guide present; industry associations: Oil & Gas, Shipbuilding.
- **Image availability:** https://www.wyztec.com/images/products/siemens-flameproof-motors/1.webp (alt: Siemens Flameproof Motors — drives in classified hazardous areas, subject to project approval). Image paths passed the live image check. Images are representative; exact-model identification is not certified.
- **Datasheet/document availability:** None exposed in the published record.
- **Specification verification:** verified=false; source caveat: D81.1 example for XP 1MB1553 / 1MB1563, not a blanket rating for every flameproof motor. The selected certificate must match the site classification and drive method.

**Existing technical specifications (recorded, not independently certified):**

| Field | Existing value |
|---|---|
| Example series | Innomotics XP 1MB1553 / 1MB1563 |
| Example efficiency class | IE3 |
| Example family power range | 0.09–90 kW |
| Example housing | Cast iron |
| Example application zone | Zone 1, subject to the selected certification |
| Protection markings to confirm | Ex db or Ex db eb, according to the model certificate |
| Certificate selection | Gas group, temperature class, ambient limits and permitted drive method |

**Individual finding and recommendation:** Public source/download evidence is missing and the record is not model-verified (F07/F14, **High**). This can delay technical evaluation and makes independent citation harder. Add the applicable approved manufacturer document and revision, verify the order/configuration scope and preserve the caveat above. Estimated effort: **0.5?2 technical-review hours for this record**, excluding manufacturer response time and shared implementation. Affected evidence: this URL, live /api/products record, server/src/data/product-specifications.ts and PRODUCT-SPECIFICATIONS-REVIEW.txt.

**Missing information to resolve:** Exact offered configuration/order code and current manufacturer document, plus the model-specific conditions described in the scope note. Prices, stock, certification and lead times are not asserted here; their absence is not permission to invent them.

**Duplicate/entity risk:** Clarify Siemens legacy-product vs Innomotics current-family identity; overlapping motor duties are not proof that the products are interchangeable. Relevant F09/F10/F11 editorial review is **Medium**, approximately **0.5?1 hour per record** after technical facts are confirmed.

**Keyword hypotheses:** ?siemens flameproof motors supplier UAE?; ?siemens flameproof motors specifications?; ?siemens flameproof motors selection?. Validate phrasing/demand before use. Saudi/GCC variants require confirmed service coverage.

### A14. PREMIUM TRANSMISSION ? HELICAL GEARBOX

- **Record/reference:** WYZ-044; raw brand: PREMIUM TRANSMISSION; category: Premium Transmission Gearboxes.
- **URL:** https://www.wyztec.com/products/meknoid-helical-gearbox
- **Current canonical:** https://wyztec.com/products/meknoid-helical-gearbox (F02).
- **Current title:** PREMIUM TRANSMISSION HELICAL GEARBOX | Wyztec
- **Current meta description:** Reduce speed and transmit torque to industrial conveying and processing equipment.
- **Current overview:** Premium Transmission helical gearboxes adapt motor speed to the needs of the driven machine. Their helical gear arrangement supports power transmission across a range of conveyor, mixer and bulk-handling duties when the ratio and load capacity are correctly selected.
- **Content depth:** 4 feature entries; 4 application entries; selection guide present; industry associations: Material Handling, Sugar Industries, Concrete Industries.
- **Image availability:** https://www.wyztec.com/images/products/meknoid-helical-gearbox/1.webp (alt: HELICAL GEARBOX). Image paths passed the live image check. Images are representative; exact-model identification is not certified.
- **Datasheet/document availability:** None exposed in the published record.
- **Specification verification:** verified=false; source caveat: Premium SMH parallel-helical series ranges. Each stage arrangement has its own ratio and torque range; use the chosen size and service duty for final selection.

**Existing technical specifications (recorded, not independently certified):**

| Field | Existing value |
|---|---|
| Reference family | Premium SMH parallel helical |
| SMH1 ratio range | 2–5.6:1 |
| SMH1 torque range | 3.4–257 kNm |
| SMH2 ratio range | 6.3–22.4:1 |
| SMH2 torque range | 3.2–357 kNm |
| SMH3 ratio range | 22.4–112:1 |
| SMH3 torque range | 3.6–792 kNm |
| SMH4 ratio range | 112–630:1 |
| SMH4 torque range | 9–796 kNm |
| Sizing inputs | Input/output rpm, design torque, service factor and allowable overhung load |

**Individual finding and recommendation:** Public source/download evidence is missing and the record is not model-verified (F07/F14, **High**). This can delay technical evaluation and makes independent citation harder. Add the applicable approved manufacturer document and revision, verify the order/configuration scope and preserve the caveat above. Estimated effort: **0.5?2 technical-review hours for this record**, excluding manufacturer response time and shared implementation. Affected evidence: this URL, live /api/products record, server/src/data/product-specifications.ts and PRODUCT-SPECIFICATIONS-REVIEW.txt.

**Missing information to resolve:** Exact offered configuration/order code and current manufacturer document, plus the model-specific conditions described in the scope note. Prices, stock, certification and lead times are not asserted here; their absence is not permission to invent them.

**Duplicate/entity risk:** Differentiate geometry, service duty and family limits from adjacent gearbox pages; do not merge ratings across series. Relevant F09/F10/F11 editorial review is **Medium**, approximately **0.5?1 hour per record** after technical facts are confirmed.

**Keyword hypotheses:** ?premium transmission helical gearbox supplier UAE?; ?premium transmission helical gearbox specifications?; ?premium transmission helical gearbox selection?. Validate phrasing/demand before use. Saudi/GCC variants require confirmed service coverage.

### A15. PREMIUM TRANSMISSION ? CRANE DUTY GEARBOX

- **Record/reference:** WYZ-045; raw brand: PREMIUM TRANSMISSION; category: Premium Transmission Gearboxes.
- **URL:** https://www.wyztec.com/products/meknoid-crane-duty-gearbox
- **Current canonical:** https://wyztec.com/products/meknoid-crane-duty-gearbox (F02).
- **Current title:** PREMIUM TRANSMISSION CRANE DUTY GEARBOX | Wyztec
- **Current meta description:** Gear reduction selected around crane loads, movement and duty cycles.
- **Current overview:** Crane-duty gearboxes connect the motor to lifting or travel machinery while delivering the required output speed and torque. Selection must consider suspended loads, acceleration, braking and repeated cycles as part of the complete crane drive.
- **Content depth:** 4 feature entries; 4 application entries; selection guide present; industry associations: Material Handling, Shipbuilding, Concrete Industries.
- **Image availability:** https://www.wyztec.com/images/products/meknoid-crane-duty-gearbox/1.webp (alt: CRANE DUTY GEARBOX). Image paths passed the live image check. Images are representative; exact-model identification is not certified.
- **Datasheet/document availability:** None exposed in the published record.
- **Specification verification:** verified=false; source caveat: Published Premium crane-range limits. Maximum power, ratio and center distance are family limits; selection must use the actual lifting or travel load spectrum.

**Existing technical specifications (recorded, not independently certified):**

| Field | Existing value |
|---|---|
| Reference family | Premium crane-duty gearboxes |
| Family power limit | Up to 950 kW |
| Family reduction-ratio limit | Up to 380:1 |
| Center-distance range | 125–1,000 mm |
| Hoist geometry inputs | Drum diameter, reeving and required lift speed |
| Duty inputs | Hours per day, starts per hour and load spectrum |
| Drive interfaces | Brake torque, coupling and shaft arrangement |

**Individual finding and recommendation:** Public source/download evidence is missing and the record is not model-verified (F07/F14, **High**). This can delay technical evaluation and makes independent citation harder. Add the applicable approved manufacturer document and revision, verify the order/configuration scope and preserve the caveat above. Estimated effort: **0.5?2 technical-review hours for this record**, excluding manufacturer response time and shared implementation. Affected evidence: this URL, live /api/products record, server/src/data/product-specifications.ts and PRODUCT-SPECIFICATIONS-REVIEW.txt.

**Missing information to resolve:** Exact offered configuration/order code and current manufacturer document, plus the model-specific conditions described in the scope note. Prices, stock, certification and lead times are not asserted here; their absence is not permission to invent them.

**Duplicate/entity risk:** Differentiate geometry, service duty and family limits from adjacent gearbox pages; do not merge ratings across series. Relevant F09/F10/F11 editorial review is **Medium**, approximately **0.5?1 hour per record** after technical facts are confirmed.

**Keyword hypotheses:** ?premium transmission crane duty gearbox supplier UAE?; ?premium transmission crane duty gearbox specifications?; ?premium transmission crane duty gearbox selection?. Validate phrasing/demand before use. Saudi/GCC variants require confirmed service coverage.

### A16. ALTRA ? ALTRA GEARBOX

- **Record/reference:** WYZ-046; raw brand: ALTRA; category: Premium Transmission Gearboxes.
- **URL:** https://www.wyztec.com/products/meknoid-altra-gearbox
- **Current canonical:** https://wyztec.com/products/meknoid-altra-gearbox (F02).
- **Current title:** ALTRA ALTRA GEARBOX | Wyztec
- **Current meta description:** Gearbox sourcing matched to your existing drive and installation.
- **Current overview:** The ALTRA gearbox listing supports enquiries for a replacement or application-matched reduction drive. Share the series or nameplate details so Wyztec can identify the gear arrangement, mechanical interface and operating requirements before preparing an offer.
- **Content depth:** 4 feature entries; 4 application entries; selection guide present; industry associations: Material Handling, Packaging Industries.
- **Image availability:** https://www.wyztec.com/images/products/meknoid-altra-gearbox/1.webp (alt: ALTRA GEARBOX). Image paths passed the live image check. Images are representative; exact-model identification is not certified.
- **Datasheet/document availability:** None exposed in the published record.
- **Specification verification:** verified=false; source caveat: The supplied guide identifies the Premium Altra ALM worm-gearbox family. Confirm the actual ALM size and nameplate before applying these family ranges to a replacement.

**Existing technical specifications (recorded, not independently certified):**

| Field | Existing value |
|---|---|
| Reference family | Premium Altra ALM worm gearbox |
| Size range | ALM25–ALM130 |
| Family input-power range | 0.1–7.5 kW |
| Reduction-ratio range | 7.5–100:1 |
| Housing through size 90 | Aluminium |
| Housing from size 110 | Cast iron |
| Drive arrangement | Compact right-angle drive |
| Duty checks | Confirm efficiency and thermal rating; use an independent holding brake when required. |

**Individual finding and recommendation:** Public source/download evidence is missing and the record is not model-verified (F07/F14, **High**). This can delay technical evaluation and makes independent citation harder. Add the applicable approved manufacturer document and revision, verify the order/configuration scope and preserve the caveat above. Estimated effort: **0.5?2 technical-review hours for this record**, excluding manufacturer response time and shared implementation. Affected evidence: this URL, live /api/products record, server/src/data/product-specifications.ts and PRODUCT-SPECIFICATIONS-REVIEW.txt.

**Missing information to resolve:** Exact offered configuration/order code and current manufacturer document, plus the model-specific conditions described in the scope note. Prices, stock, certification and lead times are not asserted here; their absence is not permission to invent them.

**Duplicate/entity risk:** Brand/title conflict: ALTRA ALTRA GEARBOX, while filter normalization groups it under Premium Transmission. Source note identifies Premium Altra ALM; verify and separate manufacturer/family fields. Relevant F09/F10/F11 editorial review is **Medium**, approximately **0.5?1 hour per record** after technical facts are confirmed.

**Keyword hypotheses:** ?altra gearbox supplier UAE?; ?altra gearbox specifications?; ?altra gearbox selection?. Validate phrasing/demand before use. Saudi/GCC variants require confirmed service coverage.

### A17. PREMIUM TRANSMISSION ? BEVEL HELICAL GEARBOX

- **Record/reference:** WYZ-047; raw brand: PREMIUM TRANSMISSION; category: Premium Transmission Gearboxes.
- **URL:** https://www.wyztec.com/products/meknoid-bevel-helical-gearbox
- **Current canonical:** https://wyztec.com/products/meknoid-bevel-helical-gearbox (F02).
- **Current title:** PREMIUM TRANSMISSION BEVEL HELICAL GEARBOX | Wyztec
- **Current meta description:** Right-angle power transmission for machinery with a compact drive layout.
- **Current overview:** Bevel-helical gearboxes combine a change in shaft direction with speed reduction. This arrangement helps position the motor alongside the driven machine, making it useful where conveyor, mixer or handling equipment needs a right-angle drive.
- **Content depth:** 4 feature entries; 4 application entries; selection guide present; industry associations: Material Handling, Packaging Industries, Sugar Industries.
- **Image availability:** https://www.wyztec.com/images/products/meknoid-bevel-helical-gearbox/1.webp (alt: BEVEL HELICAL GEARBOX). Image paths passed the live image check. Images are representative; exact-model identification is not certified.
- **Datasheet/document availability:** None exposed in the published record.
- **Specification verification:** verified=false; source caveat: Premium SMB right-angle series ranges. Ratio and torque limits vary by stage arrangement and size; confirm mounting orientation and lubrication for the selected gearbox.

**Existing technical specifications (recorded, not independently certified):**

| Field | Existing value |
|---|---|
| Reference family | Premium SMB bevel helical |
| Shaft arrangement | Right angle |
| SMB2 ratio range | 5.6–16:1 |
| SMB2 torque range | 3.2–200 kNm |
| SMB3 ratio range | 14–90:1 |
| SMB3 torque range | 3.4–785 kNm |
| SMB4 ratio range | 90–400:1 |
| SMB4 torque range | 3.4–788 kNm |
| Installation selection | Shaft hand, mounting orientation, oil level, fill and drain access |

**Individual finding and recommendation:** Public source/download evidence is missing and the record is not model-verified (F07/F14, **High**). This can delay technical evaluation and makes independent citation harder. Add the applicable approved manufacturer document and revision, verify the order/configuration scope and preserve the caveat above. Estimated effort: **0.5?2 technical-review hours for this record**, excluding manufacturer response time and shared implementation. Affected evidence: this URL, live /api/products record, server/src/data/product-specifications.ts and PRODUCT-SPECIFICATIONS-REVIEW.txt.

**Missing information to resolve:** Exact offered configuration/order code and current manufacturer document, plus the model-specific conditions described in the scope note. Prices, stock, certification and lead times are not asserted here; their absence is not permission to invent them.

**Duplicate/entity risk:** Differentiate geometry, service duty and family limits from adjacent gearbox pages; do not merge ratings across series. Relevant F09/F10/F11 editorial review is **Medium**, approximately **0.5?1 hour per record** after technical facts are confirmed.

**Keyword hypotheses:** ?premium transmission bevel helical gearbox supplier UAE?; ?premium transmission bevel helical gearbox specifications?; ?premium transmission bevel helical gearbox selection?. Validate phrasing/demand before use. Saudi/GCC variants require confirmed service coverage.

### A18. METAL WORK ? PNEUMATIC CYLINDER

- **Record/reference:** WYZ-041; raw brand: METAL WORK; category: Metal Work Pneumatics.
- **URL:** https://www.wyztec.com/products/meknoid-metalwork-pneumatic-cylinder
- **Current canonical:** https://wyztec.com/products/meknoid-metalwork-pneumatic-cylinder (F02).
- **Current title:** METAL WORK PNEUMATIC CYLINDER | Wyztec
- **Current meta description:** Linear motion for clamping, pushing and positioning on automated machinery.
- **Current overview:** Metal Work pneumatic cylinders turn compressed air into linear movement. From compact machine functions to longer travel, the cylinder is selected around the required force, stroke and cycle so it fits the motion task and installation space.
- **Content depth:** 4 feature entries; 4 application entries; selection guide present; industry associations: Packaging Industries, Material Handling, Food & Beverages.
- **Image availability:** https://www.wyztec.com/images/products/meknoid-metalwork-pneumatic-cylinder/1.webp (alt: PNEUMATIC CYLINDER). Image paths passed the live image check. Images are representative; exact-model identification is not certified.
- **Datasheet/document availability:** None exposed in the published record.
- **Specification verification:** verified=false; source caveat: The guide distinguishes ISO 15552 profile cylinders from ISO 6432 mini cylinders. The stated pressure limit applies to the mini-cylinder variants described, not every cylinder.

**Existing technical specifications (recorded, not independently certified):**

| Field | Existing value |
|---|---|
| Profile-cylinder reference | ISO 15552 mounting interchangeability |
| Mini-cylinder reference | ISO 6432 variants |
| Mini-cylinder pressure limit | Up to 10 bar, according to variant |
| Dimensions to specify | Bore, rod diameter and stroke |
| Configuration to specify | Mounting, cushioning, seals and magnetic switches |
| Force selection | Use the lowest available cylinder pressure and account for side loads and rod buckling. |

**Individual finding and recommendation:** Public source/download evidence is missing and the record is not model-verified (F07/F14, **High**). This can delay technical evaluation and makes independent citation harder. Add the applicable approved manufacturer document and revision, verify the order/configuration scope and preserve the caveat above. Estimated effort: **0.5?2 technical-review hours for this record**, excluding manufacturer response time and shared implementation. Affected evidence: this URL, live /api/products record, server/src/data/product-specifications.ts and PRODUCT-SPECIFICATIONS-REVIEW.txt.

**Missing information to resolve:** Exact offered configuration/order code and current manufacturer document, plus the model-specific conditions described in the scope note. Prices, stock, certification and lead times are not asserted here; their absence is not permission to invent them.

**Duplicate/entity risk:** No exact duplicate description or tagline detected. Shared template text is normal; maintain the product-specific definition, selection criteria and source scope. Relevant F09/F10/F11 editorial review is **Medium**, approximately **0.5?1 hour per record** after technical facts are confirmed.

**Keyword hypotheses:** ?metal work pneumatic cylinder supplier UAE?; ?metal work pneumatic cylinder specifications?; ?metal work pneumatic cylinder selection?. Validate phrasing/demand before use. Saudi/GCC variants require confirmed service coverage.

### A19. METAL WORK ? FRL UNIT

- **Record/reference:** WYZ-042; raw brand: METAL WORK; category: Metal Work Pneumatics.
- **URL:** https://www.wyztec.com/products/meknoid-metalwork-frl-unit
- **Current canonical:** https://wyztec.com/products/meknoid-metalwork-frl-unit (F02).
- **Current title:** METAL WORK FRL UNIT | Wyztec
- **Current meta description:** Prepare compressed air and set working pressure at the point of use.
- **Current overview:** Metal Work air-preparation units help condition compressed air before it reaches valves and actuators. Select filtration and pressure regulation for the circuit, adding a lubricator only when the downstream equipment requires lubricated air.
- **Content depth:** 4 feature entries; 4 application entries; selection guide present; industry associations: Packaging Industries, Material Handling, Concrete Industries.
- **Image availability:** https://www.wyztec.com/images/products/meknoid-metalwork-frl-unit/1.webp (alt: FRL UNIT). Image paths passed the live image check. Images are representative; exact-model identification is not certified.
- **Datasheet/document availability:** None exposed in the published record.
- **Specification verification:** verified=false; source caveat: Syntesi filter/regulator reference. Element size is a selectable option; pressure range, rated flow and drain arrangement depend on the ordered assembly.

**Existing technical specifications (recorded, not independently certified):**

| Field | Existing value |
|---|---|
| Reference series | Metal Work Syntesi |
| Filter-element options | 5 / 20 / 50 µm |
| Pressure regulation | Multiple regulating ranges; specify the required outlet pressure. |
| Flow selection | Size to the required circuit flow at operating conditions. |
| Assembly options to specify | Drain type, pressure gauge and bowl material |
| Lubrication selection | Only where accepted by downstream components and the process |

**Individual finding and recommendation:** Public source/download evidence is missing and the record is not model-verified (F07/F14, **High**). This can delay technical evaluation and makes independent citation harder. Add the applicable approved manufacturer document and revision, verify the order/configuration scope and preserve the caveat above. Estimated effort: **0.5?2 technical-review hours for this record**, excluding manufacturer response time and shared implementation. Affected evidence: this URL, live /api/products record, server/src/data/product-specifications.ts and PRODUCT-SPECIFICATIONS-REVIEW.txt.

**Missing information to resolve:** Exact offered configuration/order code and current manufacturer document, plus the model-specific conditions described in the scope note. Prices, stock, certification and lead times are not asserted here; their absence is not permission to invent them.

**Duplicate/entity risk:** No exact duplicate description or tagline detected. Shared template text is normal; maintain the product-specific definition, selection criteria and source scope. Relevant F09/F10/F11 editorial review is **Medium**, approximately **0.5?1 hour per record** after technical facts are confirmed.

**Keyword hypotheses:** ?metal work frl unit supplier UAE?; ?metal work frl unit specifications?; ?metal work frl unit selection?. Validate phrasing/demand before use. Saudi/GCC variants require confirmed service coverage.

### A20. METAL WORK ? PNEUMATIC FITTINGS

- **Record/reference:** WYZ-043; raw brand: METAL WORK; category: Metal Work Pneumatics.
- **URL:** https://www.wyztec.com/products/meknoid-metalwork-pneumatic-fittings
- **Current canonical:** https://wyztec.com/products/meknoid-metalwork-pneumatic-fittings (F02).
- **Current title:** METAL WORK PNEUMATIC FITTINGS | Wyztec
- **Current meta description:** Build practical air connections between tubing, valves and actuators.
- **Current overview:** Metal Work pneumatic fittings connect the air circuit across your machine. Straight, elbow, tee and adapter arrangements help route tubing neatly, with the fitting material, thread and tube size selected for the operating conditions.
- **Content depth:** 4 feature entries; 4 application entries; selection guide present; industry associations: Packaging Industries, Material Handling, Food & Beverages.
- **Image availability:** https://www.wyztec.com/images/products/meknoid-metalwork-pneumatic-fittings/1.webp (alt: PNEUMATIC FITTINGS). Image paths passed the live image check. Images are representative; exact-model identification is not certified.
- **Datasheet/document availability:** None exposed in the published record.
- **Specification verification:** verified=false; source caveat: R-series push-in fitting ranges are separated by material. The permissible assembly pressure also depends on the tubing and operating temperature.

**Existing technical specifications (recorded, not independently certified):**

| Field | Existing value |
|---|---|
| Reference family | Metal Work R-series push-in fittings |
| Brass fitting pressure range | −0.99 to 16 bar |
| Technopolymer fitting pressure range | −0.99 to 12 bar |
| Connection selection | Tube outside diameter, compatible tube material and port thread |
| Operating checks | Pressure/temperature duty and chemical resistance |
| Moving-line checks | Tube bending radius and routing in cable carriers |

**Individual finding and recommendation:** Public source/download evidence is missing and the record is not model-verified (F07/F14, **High**). This can delay technical evaluation and makes independent citation harder. Add the applicable approved manufacturer document and revision, verify the order/configuration scope and preserve the caveat above. Estimated effort: **0.5?2 technical-review hours for this record**, excluding manufacturer response time and shared implementation. Affected evidence: this URL, live /api/products record, server/src/data/product-specifications.ts and PRODUCT-SPECIFICATIONS-REVIEW.txt.

**Missing information to resolve:** Exact offered configuration/order code and current manufacturer document, plus the model-specific conditions described in the scope note. Prices, stock, certification and lead times are not asserted here; their absence is not permission to invent them.

**Duplicate/entity risk:** No exact duplicate description or tagline detected. Shared template text is normal; maintain the product-specific definition, selection criteria and source scope. Relevant F09/F10/F11 editorial review is **Medium**, approximately **0.5?1 hour per record** after technical facts are confirmed.

**Keyword hypotheses:** ?metal work pneumatic fittings supplier UAE?; ?metal work pneumatic fittings specifications?; ?metal work pneumatic fittings selection?. Validate phrasing/demand before use. Saudi/GCC variants require confirmed service coverage.

### A21. Metal Work ? Valve Island

- **Record/reference:** WYZ-021; raw brand: Metal Work; category: Metal Work Pneumatics.
- **URL:** https://www.wyztec.com/products/metal-work-valve-island
- **Current canonical:** https://wyztec.com/products/metal-work-valve-island (F02).
- **Current title:** Metal Work Valve Island | Wyztec
- **Current meta description:** Group pneumatic control valves into a coordinated machine-level assembly.
- **Current overview:** Metal Work valve islands bring multiple directional valves together around a shared air supply. They help organize machines with several actuators, with electrical connections and communication options selected to suit the control architecture.
- **Content depth:** 4 feature entries; 4 application entries; selection guide present; industry associations: Packaging Industries, Material Handling, Food & Beverages.
- **Image availability:** https://www.wyztec.com/images/products/metal-work-valve-island/1.webp (alt: Metal Work Valve Island — centralised control of multiple pneumatic actuators). Image paths passed the live image check. Images are representative; exact-model identification is not certified.
- **Datasheet/document availability:** None exposed in the published record.
- **Specification verification:** verified=false; source caveat: EB 80 reference data. Holding power is specified after the switching pulse; confirm protection and electrical requirements for the complete configured assembly.

**Existing technical specifications (recorded, not independently certified):**

| Field | Existing value |
|---|---|
| Reference series | Metal Work EB 80 |
| Assembly type | Modular valve manifold |
| Published protection | IP65, subject to the selected assembly |
| Solenoid holding power | 0.3 W per solenoid after the switching pulse |
| Configuration inputs | I/O, fieldbus, pilot supply, exhaust zones and spare stations |
| Control integration | Confirm PLC compatibility and diagnostic mapping for the chosen bus. |

**Individual finding and recommendation:** Public source/download evidence is missing and the record is not model-verified (F07/F14, **High**). This can delay technical evaluation and makes independent citation harder. Add the applicable approved manufacturer document and revision, verify the order/configuration scope and preserve the caveat above. Estimated effort: **0.5?2 technical-review hours for this record**, excluding manufacturer response time and shared implementation. Affected evidence: this URL, live /api/products record, server/src/data/product-specifications.ts and PRODUCT-SPECIFICATIONS-REVIEW.txt.

**Missing information to resolve:** Exact offered configuration/order code and current manufacturer document, plus the model-specific conditions described in the scope note. Prices, stock, certification and lead times are not asserted here; their absence is not permission to invent them.

**Duplicate/entity risk:** No exact duplicate description or tagline detected. Shared template text is normal; maintain the product-specific definition, selection criteria and source scope. Relevant F09/F10/F11 editorial review is **Medium**, approximately **0.5?1 hour per record** after technical facts are confirmed.

**Keyword hypotheses:** ?metal work valve island supplier UAE?; ?metal work valve island specifications?; ?metal work valve island selection?. Validate phrasing/demand before use. Saudi/GCC variants require confirmed service coverage.

### A22. Metal Work ? Solenoid Valve

- **Record/reference:** WYZ-022; raw brand: Metal Work; category: Metal Work Pneumatics.
- **URL:** https://www.wyztec.com/products/metal-work-solenoid-valve
- **Current canonical:** https://wyztec.com/products/metal-work-solenoid-valve (F02).
- **Current title:** Metal Work Solenoid Valve | Wyztec
- **Current meta description:** Electrical switching of compressed air for automated machine movements.
- **Current overview:** Metal Work solenoid valves direct compressed air in response to an electrical control signal. Choose the valve function and flow capacity to operate the connected actuator, then match the coil and connection arrangement to the machine controls.
- **Content depth:** 4 feature entries; 4 application entries; selection guide present; industry associations: Packaging Industries, Material Handling, Concrete Industries.
- **Image availability:** https://www.wyztec.com/images/products/metal-work-solenoid-valve/1.webp (alt: Metal Work Solenoid Valve — electrically switched directional control of compressed air). Image paths passed the live image check. Images are representative; exact-model identification is not certified.
- **Datasheet/document availability:** None exposed in the published record.
- **Specification verification:** verified=false; source caveat: Series 70 flow figures apply at 6 bar supply with a 1 bar pressure drop. The operating-pressure range below applies to monostable differential versions only.

**Existing technical specifications (recorded, not independently certified):**

| Field | Existing value |
|---|---|
| Reference series | Metal Work Series 70 |
| Valve-function choices | 3/2, 5/2 or 5/3, according to version |
| Flow test conditions | 6 bar supply; 1 bar pressure drop |
| 1/8 in port: nominal flow | 550 Nl/min |
| 1/4 in port: nominal flow | 1,100 Nl/min |
| 3/8 in port: nominal flow | 2,150 Nl/min |
| 1/2 in port: nominal flow | 4,600 Nl/min |
| Monostable differential pressure range | 2.5–10 bar |
| Electrical selection | Specify coil voltage, connector and required de-energized state. |

**Individual finding and recommendation:** Public source/download evidence is missing and the record is not model-verified (F07/F14, **High**). This can delay technical evaluation and makes independent citation harder. Add the applicable approved manufacturer document and revision, verify the order/configuration scope and preserve the caveat above. Estimated effort: **0.5?2 technical-review hours for this record**, excluding manufacturer response time and shared implementation. Affected evidence: this URL, live /api/products record, server/src/data/product-specifications.ts and PRODUCT-SPECIFICATIONS-REVIEW.txt.

**Missing information to resolve:** Exact offered configuration/order code and current manufacturer document, plus the model-specific conditions described in the scope note. Prices, stock, certification and lead times are not asserted here; their absence is not permission to invent them.

**Duplicate/entity risk:** No exact duplicate description or tagline detected. Shared template text is normal; maintain the product-specific definition, selection criteria and source scope. Relevant F09/F10/F11 editorial review is **Medium**, approximately **0.5?1 hour per record** after technical facts are confirmed.

**Keyword hypotheses:** ?metal work solenoid valve supplier UAE?; ?metal work solenoid valve specifications?; ?metal work solenoid valve selection?. Validate phrasing/demand before use. Saudi/GCC variants require confirmed service coverage.

### A23. JUMO ? pH Sensor

- **Record/reference:** WYZ-023; raw brand: JUMO; category: JUMO Instrumentation.
- **URL:** https://www.wyztec.com/products/jumo-ph-sensor
- **Current canonical:** https://wyztec.com/products/jumo-ph-sensor (F02).
- **Current title:** JUMO pH Sensor | Wyztec
- **Current meta description:** Measure acidity and alkalinity in water and aqueous process liquids.
- **Current overview:** JUMO pH sensors provide the measurement input for monitoring water chemistry and process conditions. Electrode glass, reference system and process mounting are selected together so the sensor suits the liquid and can be maintained and calibrated effectively.
- **Content depth:** 4 feature entries; 4 application entries; selection guide present; industry associations: Water Treatment, Food & Beverages, Sugar Industries.
- **Image availability:** https://www.wyztec.com/images/products/jumo-ph-sensor/1.webp (alt: JUMO pH Sensor — monitoring acidity and alkalinity in water and process liquids). Image paths passed the live image check. Images are representative; exact-model identification is not certified.
- **Datasheet/document availability:** None exposed in the published record.
- **Specification verification:** verified=false; source caveat: tecLine pH type 201020 family limits. Temperature, pressure and chemical resistance depend on the chosen glass, diaphragm and connection; maxima are not automatically simultaneous.

**Existing technical specifications (recorded, not independently certified):**

| Field | Existing value |
|---|---|
| Reference family | JUMO tecLine pH |
| Basic type | 201020 |
| Family temperature envelope | −5 to +135 °C |
| Published pressure limit | Up to 10 bar at 50 °C |
| Glass choices | UW for water; HA for strong alkali; HT for higher temperature |
| Diaphragm / junction variants | Ceramic, PTFE ring and open-junction options |
| Process selection | Specify pH range, temperature, pressure, fouling and solids. |
| Installation and calibration | Confirm head, cable, holder, cleaning limits and calibration buffers. |

**Individual finding and recommendation:** Public source/download evidence is missing and the record is not model-verified (F07/F14, **High**). This can delay technical evaluation and makes independent citation harder. Add the applicable approved manufacturer document and revision, verify the order/configuration scope and preserve the caveat above. Estimated effort: **0.5?2 technical-review hours for this record**, excluding manufacturer response time and shared implementation. Affected evidence: this URL, live /api/products record, server/src/data/product-specifications.ts and PRODUCT-SPECIFICATIONS-REVIEW.txt.

**Missing information to resolve:** Exact offered configuration/order code and current manufacturer document, plus the model-specific conditions described in the scope note. Prices, stock, certification and lead times are not asserted here; their absence is not permission to invent them.

**Duplicate/entity risk:** No exact duplicate description or tagline detected. Shared template text is normal; maintain the product-specific definition, selection criteria and source scope. Relevant F09/F10/F11 editorial review is **Medium**, approximately **0.5?1 hour per record** after technical facts are confirmed.

**Keyword hypotheses:** ?jumo ph sensor supplier UAE?; ?jumo ph sensor specifications?; ?jumo ph sensor selection?. Validate phrasing/demand before use. Saudi/GCC variants require confirmed service coverage.

### A24. JUMO ? JUMO AQUIS Touch

- **Record/reference:** WYZ-024; raw brand: JUMO; category: JUMO Instrumentation.
- **URL:** https://www.wyztec.com/products/jumo-jumo-aquis-touch
- **Current canonical:** https://wyztec.com/products/jumo-jumo-aquis-touch (F02).
- **Current title:** JUMO JUMO AQUIS Touch | Wyztec
- **Current meta description:** Bring liquid-analysis measurements and control functions into one interface.
- **Current overview:** JUMO AQUIS touch is a modular platform for liquid-analysis measurement and control. It can bring several water-quality signals into one operator interface, with input modules, sensors and outputs configured around the process.
- **Content depth:** 4 feature entries; 4 application entries; selection guide present; industry associations: Water Treatment, Food & Beverages, Sugar Industries.
- **Image availability:** https://www.wyztec.com/images/products/jumo-jumo-aquis-touch/1.webp (alt: JUMO JUMO AQUIS Touch — multi-parameter liquid analysis and coordinated process control). Image paths passed the live image check. Images are representative; exact-model identification is not certified.
- **Datasheet/document availability:** None exposed in the published record.
- **Specification verification:** verified=false; source caveat: These figures apply to AQUIS touch S type 202581. Other AQUIS touch variants may differ; the installed modules determine the available channels and interfaces.

**Existing technical specifications (recorded, not independently certified):**

| Field | Existing value |
|---|---|
| Reference model | JUMO AQUIS touch S |
| Basic type | 202581 |
| Surface-housing protection | IP67 |
| Display | 5.5 in touchscreen |
| Analysis inputs | Up to 4 |
| Standard inputs/outputs | 14 |
| Module slots | 13 |
| Interface options | Ethernet, USB, RS422/485 Modbus and PROFIBUS DP, according to configuration |
| Channel configuration | Specify sensor technologies, measurement channels, control loops, relays and outputs. |

**Individual finding and recommendation:** Public source/download evidence is missing and the record is not model-verified (F07/F14, **High**). This can delay technical evaluation and makes independent citation harder. Add the applicable approved manufacturer document and revision, verify the order/configuration scope and preserve the caveat above. Estimated effort: **0.5?2 technical-review hours for this record**, excluding manufacturer response time and shared implementation. Affected evidence: this URL, live /api/products record, server/src/data/product-specifications.ts and PRODUCT-SPECIFICATIONS-REVIEW.txt.

**Missing information to resolve:** Exact offered configuration/order code and current manufacturer document, plus the model-specific conditions described in the scope note. Prices, stock, certification and lead times are not asserted here; their absence is not permission to invent them.

**Duplicate/entity risk:** Repeated JUMO in title and slug; preserve URL unless a redirect migration is justified. Keep AQUIS touch S type 202581 distinct from other AQUIS variants. Relevant F09/F10/F11 editorial review is **Medium**, approximately **0.5?1 hour per record** after technical facts are confirmed.

**Keyword hypotheses:** ?jumo aquis touch supplier UAE?; ?jumo aquis touch specifications?; ?jumo aquis touch selection?. Validate phrasing/demand before use. Saudi/GCC variants require confirmed service coverage.

### A25. JUMO ? JUMO CTI 750

- **Record/reference:** WYZ-025; raw brand: JUMO; category: JUMO Instrumentation.
- **URL:** https://www.wyztec.com/products/jumo-jumo-cti-750
- **Current canonical:** https://wyztec.com/products/jumo-jumo-cti-750 (F02).
- **Current title:** JUMO JUMO CTI 750 | Wyztec
- **Current meta description:** Inductive conductivity measurement for liquid concentration and cleaning processes.
- **Current overview:** JUMO CTI-750 measures conductivity or concentration in liquid media using an inductive sensor. Integrated temperature measurement supports compensation, while its process functions make it useful for monitoring cleaning solutions and changes between liquid phases.
- **Content depth:** 4 feature entries; 4 application entries; selection guide present; industry associations: Food & Beverages, Water Treatment, Sugar Industries.
- **Image availability:** https://www.wyztec.com/images/products/jumo-jumo-cti-750/1.webp (alt: JUMO JUMO CTI 750 — inductive conductivity monitoring in cleaning and concentration processes). Image paths passed the live image check. Images are representative; exact-model identification is not certified.
- **Datasheet/document availability:** None exposed in the published record.
- **Specification verification:** verified=false; source caveat: CTI-750 type 202756 data. Range selection, compensation and concentration curves depend on the application; the highest conductivity range is uncompensated.

**Existing technical specifications (recorded, not independently certified):**

| Field | Existing value |
|---|---|
| Reference model | JUMO CTI-750 |
| Basic type | 202756 |
| Measured variables | Inductive conductivity and temperature |
| Typical application threshold | Around 100 µS/cm |
| Selectable conductivity ranges | Extend to 2,000 mS/cm; highest range uncompensated |
| Output signals | 4–20 mA and other configurable current or voltage signals |
| Built-in NaOH concentration curves | 0–15% or 25–50% by weight |
| NaOH curve temperature range | 0–90 °C |
| Chemical-mixture check | Verify concentration calibration for the actual process mixture. |

**Individual finding and recommendation:** Public source/download evidence is missing and the record is not model-verified (F07/F14, **High**). This can delay technical evaluation and makes independent citation harder. Add the applicable approved manufacturer document and revision, verify the order/configuration scope and preserve the caveat above. Estimated effort: **0.5?2 technical-review hours for this record**, excluding manufacturer response time and shared implementation. Affected evidence: this URL, live /api/products record, server/src/data/product-specifications.ts and PRODUCT-SPECIFICATIONS-REVIEW.txt.

**Missing information to resolve:** Exact offered configuration/order code and current manufacturer document, plus the model-specific conditions described in the scope note. Prices, stock, certification and lead times are not asserted here; their absence is not permission to invent them.

**Duplicate/entity risk:** Repeated JUMO in title and slug; preserve URL unless a redirect migration is justified. Do not apply concentration/range conditions to all configurations. Relevant F09/F10/F11 editorial review is **Medium**, approximately **0.5?1 hour per record** after technical facts are confirmed.

**Keyword hypotheses:** ?jumo cti 750 supplier UAE?; ?jumo cti 750 specifications?; ?jumo cti 750 selection?. Validate phrasing/demand before use. Saudi/GCC variants require confirmed service coverage.

### A26. JUMO ? Flowmeters

- **Record/reference:** WYZ-026; raw brand: JUMO; category: JUMO Instrumentation.
- **URL:** https://www.wyztec.com/products/jumo-flowmeters
- **Current canonical:** https://wyztec.com/products/jumo-flowmeters (F02).
- **Current title:** JUMO Flowmeters | Wyztec
- **Current meta description:** Track liquid movement across process lines and plant utilities.
- **Current overview:** JUMO flowmeters turn liquid flow into information that operators and control systems can use. Select the measuring principle, wetted materials and connection for the medium, whether monitoring a water circuit or a production process.
- **Content depth:** 4 feature entries; 4 application entries; selection guide present; industry associations: Water Treatment, Food & Beverages, Sugar Industries.
- **Image availability:** https://www.wyztec.com/images/products/jumo-flowmeters/1.webp (alt: JUMO Flowmeters — flow monitoring and totalisation in liquid process lines). Image paths passed the live image check. Images are representative; exact-model identification is not certified.
- **Datasheet/document availability:** None exposed in the published record.
- **Specification verification:** verified=false; source caveat: Exact model required. This is a general flowmeter listing; MAG H20 figures belong to its separate product page. The entries below are selection requirements, not certified ratings.

**Existing technical specifications (recorded, not independently certified):**

| Field | Existing value |
|---|---|
| Catalog scope | JUMO flowmeter family enquiry |
| Model identification | Provide the model or basic type and complete order code. |
| Flow duty to specify | Minimum, normal and maximum flow with pipe size |
| Process conditions to specify | Medium, conductivity, temperature and pressure |
| Integration to specify | Process connection, output signal and communication interface |

**Individual finding and recommendation:** Public source/download evidence is missing and the record is not model-verified (F07/F14, **High**). This can delay technical evaluation and makes independent citation harder. Add the applicable approved manufacturer document and revision, verify the order/configuration scope and preserve the caveat above. Estimated effort: **0.5?2 technical-review hours for this record**, excluding manufacturer response time and shared implementation. Affected evidence: this URL, live /api/products record, server/src/data/product-specifications.ts and PRODUCT-SPECIFICATIONS-REVIEW.txt.

**Missing information to resolve:** Exact offered configuration/order code and current manufacturer document, plus the model-specific conditions described in the scope note. Prices, stock, certification and lead times are not asserted here; their absence is not permission to invent them.

**Duplicate/entity risk:** Family/model intent overlaps with flowTRANS MAG H20; keep this a general selection/family page and verify the pictured model before adding ratings. Relevant F09/F10/F11 editorial review is **Medium**, approximately **0.5?1 hour per record** after technical facts are confirmed.

**Keyword hypotheses:** ?jumo flowmeters supplier UAE?; ?jumo flowmeters specifications?; ?jumo flowmeters selection?. Validate phrasing/demand before use. Saudi/GCC variants require confirmed service coverage.

### A27. JUMO ? Paperless Recorders

- **Record/reference:** WYZ-027; raw brand: JUMO; category: JUMO Instrumentation.
- **URL:** https://www.wyztec.com/products/jumo-paperless-recorders
- **Current canonical:** https://wyztec.com/products/jumo-paperless-recorders (F02).
- **Current title:** JUMO Paperless Recorders | Wyztec
- **Current meta description:** Make process trends visible and retain measurement history digitally.
- **Current overview:** JUMO paperless recorders collect process signals and display their history without paper chart consumables. They help operators follow changing conditions, investigate deviations and retrieve records, with the recorder configuration matched to the signals and reporting needs.
- **Content depth:** 4 feature entries; 4 application entries; selection guide present; industry associations: Food & Beverages, Water Treatment, Sugar Industries.
- **Image availability:** https://www.wyztec.com/images/products/jumo-paperless-recorders/1.webp (alt: JUMO Paperless Recorders — digital visualisation and recording of industrial process measurements). Image paths passed the live image check. Images are representative; exact-model identification is not certified.
- **Datasheet/document availability:** None exposed in the published record.
- **Specification verification:** verified=false; source caveat: Exact model required. This is a general recorder listing; LOGOSCREEN 700 capabilities belong to its separate product page. The entries below are selection requirements, not certified ratings.

**Existing technical specifications (recorded, not independently certified):**

| Field | Existing value |
|---|---|
| Catalog scope | JUMO paperless-recorder family enquiry |
| Model identification | Provide the model or basic type and complete order code. |
| Acquisition to specify | Physical input types and channel count |
| Recording to specify | Recording interval, storage retention and export requirements |
| Integration to specify | Supply, mounting, network interface and software options |

**Individual finding and recommendation:** Public source/download evidence is missing and the record is not model-verified (F07/F14, **High**). This can delay technical evaluation and makes independent citation harder. Add the applicable approved manufacturer document and revision, verify the order/configuration scope and preserve the caveat above. Estimated effort: **0.5?2 technical-review hours for this record**, excluding manufacturer response time and shared implementation. Affected evidence: this URL, live /api/products record, server/src/data/product-specifications.ts and PRODUCT-SPECIFICATIONS-REVIEW.txt.

**Missing information to resolve:** Exact offered configuration/order code and current manufacturer document, plus the model-specific conditions described in the scope note. Prices, stock, certification and lead times are not asserted here; their absence is not permission to invent them.

**Duplicate/entity risk:** Family/model intent overlaps with LOGOSCREEN 700; do not reuse its specification schedule for this generic listing. Relevant F09/F10/F11 editorial review is **Medium**, approximately **0.5?1 hour per record** after technical facts are confirmed.

**Keyword hypotheses:** ?jumo paperless recorders supplier UAE?; ?jumo paperless recorders specifications?; ?jumo paperless recorders selection?. Validate phrasing/demand before use. Saudi/GCC variants require confirmed service coverage.

### A28. JUMO ? Electromagnetic Flowmeter - flowTRANS MAG H20

- **Record/reference:** WYZ-028; raw brand: JUMO; category: JUMO Instrumentation.
- **URL:** https://www.wyztec.com/products/jumo-flowtrans-mag-h20
- **Current canonical:** https://wyztec.com/products/jumo-flowtrans-mag-h20 (F02).
- **Current title:** JUMO Electromagnetic Flowmeter - flowTRANS MAG H20 | Wyztec
- **Current meta description:** Compact electromagnetic measurement of conductive-liquid flow and temperature.
- **Current overview:** JUMO flowTRANS MAG H20 combines electromagnetic flow measurement with temperature measurement in a compact instrument. It is designed for conductive liquids in process and auxiliary circuits, with display, connection and communication choices to suit the installation.
- **Content depth:** 4 feature entries; 4 application entries; selection guide present; industry associations: Water Treatment, Food & Beverages, Packaging Industries.
- **Image availability:** https://www.wyztec.com/images/products/jumo-flowtrans-mag-h20/1.webp (alt: Electromagnetic Flowmeter - flowTRANS MAG H20). Image paths passed the live image check. Images are representative; exact-model identification is not certified.
- **Datasheet/document availability:** None exposed in the published record.
- **Specification verification:** verified=false; source caveat: Type 406065 data is separated by nominal size and communication variant. Accuracy includes a fixed velocity term; confirm the allowable pressure/temperature combination and keep the measuring pipe full.

**Existing technical specifications (recorded, not independently certified):**

| Field | Existing value |
|---|---|
| Model | JUMO flowTRANS MAG H20 |
| Basic type | 406065 |
| Measuring principle | Electromagnetic, for conductive liquids |
| DN 6 flow range | 0.005–5 L/min |
| DN 15 flow range | 0.05–35 L/min |
| DN 20 flow range | 0.1–75 L/min |
| DN 25 flow range | 0.2–150 L/min |
| Reference-condition accuracy | 0.5% of measured value ±1.5 mm/s |
| Application-condition accuracy | 0.8% of measured value ±1.5 mm/s |
| Reference test conditions | Water; medium and ambient 23 ±5 °C; 1–4 bar; horizontal measuring pipe |
| Reference response time (t90) | ≤250 ms |
| Medium temperature | −20 to +90 °C |
| Maximum viscosity | 70 mPa·s |
| Minimum conductivity | 20 µS/cm |
| Nominal pressure | PN16 |
| Standard insertion length | 110 mm, except DN 25 Tri-Clamp |
| Process connections | G external thread or clamp, according to order code |
| IO-Link variant | IO-Link with analog/digital I/O |
| SPE variant | Single Pair Ethernet with Power over Data Line (PoDL) and Modbus TCP |
| Display / configuration | Specify display and Bluetooth configuration access where offered. |
| Protection options | IP65 / IP67 / IP69, according to the selected configuration |

**Individual finding and recommendation:** Public source/download evidence is missing and the record is not model-verified (F07/F14, **High**). This can delay technical evaluation and makes independent citation harder. Add the applicable approved manufacturer document and revision, verify the order/configuration scope and preserve the caveat above. Estimated effort: **0.5?2 technical-review hours for this record**, excluding manufacturer response time and shared implementation. Affected evidence: this URL, live /api/products record, server/src/data/product-specifications.ts and PRODUCT-SPECIFICATIONS-REVIEW.txt.

**Missing information to resolve:** Exact offered configuration/order code and current manufacturer document, plus the model-specific conditions described in the scope note. Prices, stock, certification and lead times are not asserted here; their absence is not permission to invent them.

**Duplicate/entity risk:** Separate the exact type/model intent from the general flowmeter listing; use explicit cross-links and model-scoped claims. Relevant F09/F10/F11 editorial review is **Medium**, approximately **0.5?1 hour per record** after technical facts are confirmed.

**Keyword hypotheses:** ?jumo electromagnetic flowmeter - flowtrans mag h20 supplier UAE?; ?jumo electromagnetic flowmeter - flowtrans mag h20 specifications?; ?jumo electromagnetic flowmeter - flowtrans mag h20 selection?. Validate phrasing/demand before use. Saudi/GCC variants require confirmed service coverage.

### A29. JUMO ? Industrial Transmitter - JUMO dTRANS AS 02

- **Record/reference:** WYZ-029; raw brand: JUMO; category: JUMO Instrumentation.
- **URL:** https://www.wyztec.com/products/jumo-dtrans-as-02
- **Current canonical:** https://wyztec.com/products/jumo-dtrans-as-02 (F02).
- **Current title:** JUMO Industrial Transmitter - JUMO dTRANS AS 02 | Wyztec
- **Current meta description:** Combine standard-signal measurement and process control in one configurable device.
- **Current overview:** JUMO dTRANS AS 02 processes standard analog signals and temperature measurements for industrial monitoring and control. Its configurable controller functions and optional input/output modules allow the instrument to be adapted to a defined process task.
- **Content depth:** 4 feature entries; 4 application entries; selection guide present; industry associations: Water Treatment, Food & Beverages, Sugar Industries.
- **Image availability:** https://www.wyztec.com/images/products/jumo-dtrans-as-02/1.webp (alt: Industrial Transmitter - JUMO dTRANS AS 02). Image paths passed the live image check. Images are representative; exact-model identification is not certified.
- **Datasheet/document availability:** None exposed in the published record.
- **Specification verification:** verified=false; source caveat: dTRANS AS 02 type 202553 base and optional capabilities. Maximum output counts depend on the build and must not be assumed to be available together.

**Existing technical specifications (recorded, not independently certified):**

| Field | Existing value |
|---|---|
| Reference model | JUMO dTRANS AS 02 |
| Basic type | 202553 |
| Base standard-signal inputs | 1 |
| Base binary inputs | 2 |
| I/O expansion | Optional input/output boards |
| Analog outputs | Up to 3, depending on build |
| Relay outputs | Up to 7, depending on build |
| Controller functions | P / PI / PD / PID |
| Additional functions | Wash timer and calibration log |
| Sensor interface | Use a compatible transmitter or input module; specify input scaling and output action. |
| Order selection | Confirm controller mode, supply and mounting variant. |

**Individual finding and recommendation:** Public source/download evidence is missing and the record is not model-verified (F07/F14, **High**). This can delay technical evaluation and makes independent citation harder. Add the applicable approved manufacturer document and revision, verify the order/configuration scope and preserve the caveat above. Estimated effort: **0.5?2 technical-review hours for this record**, excluding manufacturer response time and shared implementation. Affected evidence: this URL, live /api/products record, server/src/data/product-specifications.ts and PRODUCT-SPECIFICATIONS-REVIEW.txt.

**Missing information to resolve:** Exact offered configuration/order code and current manufacturer document, plus the model-specific conditions described in the scope note. Prices, stock, certification and lead times are not asserted here; their absence is not permission to invent them.

**Duplicate/entity risk:** No exact duplicate description or tagline detected. Shared template text is normal; maintain the product-specific definition, selection criteria and source scope. Relevant F09/F10/F11 editorial review is **Medium**, approximately **0.5?1 hour per record** after technical facts are confirmed.

**Keyword hypotheses:** ?jumo industrial transmitter - jumo dtrans as 02 supplier UAE?; ?jumo industrial transmitter - jumo dtrans as 02 specifications?; ?jumo industrial transmitter - jumo dtrans as 02 selection?. Validate phrasing/demand before use. Saudi/GCC variants require confirmed service coverage.

### A30. JUMO ? Paperless Recorder - JUMO LOGOSCREEN 700

- **Record/reference:** WYZ-030; raw brand: JUMO; category: JUMO Instrumentation.
- **URL:** https://www.wyztec.com/products/jumo-logoscreen-700
- **Current canonical:** https://wyztec.com/products/jumo-logoscreen-700 (F02).
- **Current title:** JUMO Paperless Recorder - JUMO LOGOSCREEN 700 | Wyztec
- **Current meta description:** Touchscreen process recording with configurable channels and operator views.
- **Current overview:** JUMO LOGOSCREEN 700 combines digital process recording with an icon-based touchscreen interface. Configurable signal acquisition and process views help operators follow production conditions and review measurement history from a single panel-mounted instrument.
- **Content depth:** 4 feature entries; 4 application entries; selection guide present; industry associations: Food & Beverages, Water Treatment, Sugar Industries.
- **Image availability:** https://www.wyztec.com/images/products/jumo-logoscreen-700/1.webp (alt: Paperless Recorder - JUMO LOGOSCREEN 700). Image paths passed the live image check. Images are representative; exact-model identification is not certified.
- **Datasheet/document availability:** None exposed in the published record.
- **Specification verification:** verified=false; source caveat: LOGOSCREEN 700 type 706530 capabilities depend on the installed hardware and options. Recorded signals received through interfaces do not increase the number of physical input terminals.

**Existing technical specifications (recorded, not independently certified):**

| Field | Existing value |
|---|---|
| Model | JUMO LOGOSCREEN 700 |
| Basic type | 706530 |
| Display | 5.7 in resistive color touchscreen; 640 × 480 pixels |
| Mounting | Panel mounting |
| Front / rear protection | IP65 front / IP20 rear |
| Physical analog inputs | Up to 18 universal inputs |
| Physical analog outputs | Up to 3 |
| Physical digital inputs | Up to 18 |
| Configurable digital I/O | Up to 24 individually configurable channels, according to the module combination |
| Relay outputs | Up to 7, according to configuration |
| Recorded analog signals | Up to 60 |
| Recorded digital signals | Up to 60 |
| Alarm signals | Up to 120 |
| Internal counter channels | Up to 30 |
| Measuring groups | Up to 10 |
| Internal memory | 1 GB |
| Recording interval | From 125 ms |
| Standard interfaces | Ethernet Modbus TCP, RS232/485, USB host and USB device |
| Optional network interface | PROFINET IO device |
| AC supply option | 110–240 V AC (+10/−15%), 48–63 Hz |
| Low-voltage supply option | 20–30 V AC/DC, according to order code |
| Optional extra code 888 | Functions for regulated recording applications; access roles, audit trail, signatures and site validation must be specified. |

**Individual finding and recommendation:** Public source/download evidence is missing and the record is not model-verified (F07/F14, **High**). This can delay technical evaluation and makes independent citation harder. Add the applicable approved manufacturer document and revision, verify the order/configuration scope and preserve the caveat above. Estimated effort: **0.5?2 technical-review hours for this record**, excluding manufacturer response time and shared implementation. Affected evidence: this URL, live /api/products record, server/src/data/product-specifications.ts and PRODUCT-SPECIFICATIONS-REVIEW.txt.

**Missing information to resolve:** Exact offered configuration/order code and current manufacturer document, plus the model-specific conditions described in the scope note. Prices, stock, certification and lead times are not asserted here; their absence is not permission to invent them.

**Duplicate/entity risk:** Separate LOGOSCREEN 700 intent from the generic paperless-recorder page; distinguish physical inputs from recorded/interface signals. Relevant F09/F10/F11 editorial review is **Medium**, approximately **0.5?1 hour per record** after technical facts are confirmed.

**Keyword hypotheses:** ?jumo paperless recorder - jumo logoscreen 700 supplier UAE?; ?jumo paperless recorder - jumo logoscreen 700 specifications?; ?jumo paperless recorder - jumo logoscreen 700 selection?. Validate phrasing/demand before use. Saudi/GCC variants require confirmed service coverage.

### A31. JUMO ? Thermocouples - JUMO

- **Record/reference:** WYZ-031; raw brand: JUMO; category: JUMO Instrumentation.
- **URL:** https://www.wyztec.com/products/jumo-thermocouples
- **Current canonical:** https://wyztec.com/products/jumo-thermocouples (F02).
- **Current title:** JUMO Thermocouples - JUMO | Wyztec
- **Current meta description:** Temperature probes selected for the process, mounting and response needed.
- **Current overview:** JUMO thermocouples measure temperature through a thermoelectric sensing junction. Screw-in, push-in and mineral-insulated constructions offer different ways to position the sensor in ovens, process equipment and machinery, with sheath and junction choices matched to the environment.
- **Content depth:** 4 feature entries; 4 application entries; selection guide present; industry associations: Packaging Industries, Food & Beverages, Sugar Industries.
- **Image availability:** https://www.wyztec.com/images/products/jumo-thermocouples/1.webp (alt: Thermocouples - JUMO); https://www.wyztec.com/images/products/jumo-thermocouples/2.webp (alt: Thermocouples - JUMO). Image paths passed the live image check. Images are representative; exact-model identification is not certified.
- **Datasheet/document availability:** None exposed in the published record.
- **Specification verification:** verified=false; source caveat: Family envelopes are shown by thermocouple type. Actual limits depend on the alloy, sheath, diameter and atmosphere; specify sensing-tip and head/cable temperatures separately.

**Existing technical specifications (recorded, not independently certified):**

| Field | Existing value |
|---|---|
| Product family | JUMO thermocouples |
| Types covered | 901020 / 901030 / 901110 / 901120 / 901250 |
| Dimensional selection | Specify sheath diameter, insertion depth and process connection. |
| 901250 junction selection | Specify grounded or insulated junction, bend allowance, cable and connector. |
| Calibration requirements | Specify temperature points, tolerance class, traceability and calibration interval. |

**Existing model/construction table:**

| Model | Construction / options | Family temperature range |
|---|---|---|
| 901020 | Screw-in; replaceable insert and extension tube; 1.4571 stainless fitting; IP65; J/K/L; one or two circuits | −200 to +800 °C |
| 901030 | Thread or union-nut connection; 1.4571 stainless; IP65; J/K/L | −200 to +800 °C |
| 901110 | Straight push-in; steel or ceramic protection tube; flange or compression fitting; IP54 | −200 to +1,600 °C across variants |
| 901120 | Straight assembly; flange or compression fitting; IP65; one or two circuits | −200 to +1,600 °C across variants |
| 901250 | Flexible mineral-insulated assembly; limits depend on sheath and diameter | Type K: −200 to +1,200 °C; J/L: up to +800 °C |

**Individual finding and recommendation:** Public source/download evidence is missing and the record is not model-verified (F07/F14, **High**). This can delay technical evaluation and makes independent citation harder. Add the applicable approved manufacturer document and revision, verify the order/configuration scope and preserve the caveat above. Estimated effort: **0.5?2 technical-review hours for this record**, excluding manufacturer response time and shared implementation. Affected evidence: this URL, live /api/products record, server/src/data/product-specifications.ts and PRODUCT-SPECIFICATIONS-REVIEW.txt.

**Missing information to resolve:** Exact offered configuration/order code and current manufacturer document, plus the model-specific conditions described in the scope note. Prices, stock, certification and lead times are not asserted here; their absence is not permission to invent them.

**Duplicate/entity risk:** No exact duplicate description or tagline detected. Shared template text is normal; maintain the product-specific definition, selection criteria and source scope. Relevant F09/F10/F11 editorial review is **Medium**, approximately **0.5?1 hour per record** after technical facts are confirmed.

**Keyword hypotheses:** ?jumo thermocouples - jumo supplier UAE?; ?jumo thermocouples - jumo specifications?; ?jumo thermocouples - jumo selection?. Validate phrasing/demand before use. Saudi/GCC variants require confirmed service coverage.

## Appendix B ? legacy aliases, filter URLs and bounded URL grammar

### Known legacy product aliases

All 16 mappings come from server/src/data/product-replacements.ts. They resolve content internally; no permanent redirect rules exist in vercel.json. The Marathon IE2 example was verified live as 200 with an old-path canonical. Other mappings are source-confirmed, not individually browser-tested aliases.

| Existing legacy URL | Intended current product URL |
|---|---|
| https://www.wyztec.com/products/marathon-ie2-motor | https://www.wyztec.com/products/meknoid-marathon-ie2-motor |
| https://www.wyztec.com/products/marathon-ie3-motor | https://www.wyztec.com/products/meknoid-marathon-ie3-motor |
| https://www.wyztec.com/products/marathon-ie4-motor | https://www.wyztec.com/products/meknoid-marathon-ie4-motor |
| https://www.wyztec.com/products/marathon-crane-duty-motor | https://www.wyztec.com/products/meknoid-marathon-crane-duty-motor |
| https://www.wyztec.com/products/marathon-tefc-motor | https://www.wyztec.com/products/meknoid-marathon-tefc-motor |
| https://www.wyztec.com/products/marathon-slip-ring-motor | https://www.wyztec.com/products/meknoid-marathon-slip-ring-motor |
| https://www.wyztec.com/products/marathon-axial-flow-fan | https://www.wyztec.com/products/meknoid-marathon-axial-flow-fan |
| https://www.wyztec.com/products/marathon-exhaust-fan | https://www.wyztec.com/products/meknoid-marathon-exhaust-fan |
| https://www.wyztec.com/products/marathon-centrifugal-fan | https://www.wyztec.com/products/meknoid-marathon-centrifugal-fan |
| https://www.wyztec.com/products/metal-work-pneumatic-cylinder | https://www.wyztec.com/products/meknoid-metalwork-pneumatic-cylinder |
| https://www.wyztec.com/products/metal-work-frl-unit | https://www.wyztec.com/products/meknoid-metalwork-frl-unit |
| https://www.wyztec.com/products/metal-work-pneumatic-fittings | https://www.wyztec.com/products/meknoid-metalwork-pneumatic-fittings |
| https://www.wyztec.com/products/premium-transmission-helical-gearbox | https://www.wyztec.com/products/meknoid-helical-gearbox |
| https://www.wyztec.com/products/premium-transmission-crane-duty-gearbox | https://www.wyztec.com/products/meknoid-crane-duty-gearbox |
| https://www.wyztec.com/products/premium-transmission-altra-gearbox | https://www.wyztec.com/products/meknoid-altra-gearbox |
| https://www.wyztec.com/products/premium-transmission-bevel-helical-gearbox | https://www.wyztec.com/products/meknoid-bevel-helical-gearbox |

### Single-filter destinations

These are existing filtered catalog views, not independent indexable hubs. URL encoding below is standard percent-encoding; URLSearchParams may encode spaces as +, which is equivalent. Raw brand case variants may produce equivalent content. Combined filters follow the same parameter grammar and are not separately enumerated.

| Type | Value | URL |
|---|---|---|
| brand | MARATHON | https://www.wyztec.com/products?brand=MARATHON |
| brand | Siemens | https://www.wyztec.com/products?brand=Siemens |
| brand | PREMIUM TRANSMISSION | https://www.wyztec.com/products?brand=PREMIUM%20TRANSMISSION |
| brand | METAL WORK | https://www.wyztec.com/products?brand=METAL%20WORK |
| brand | Metal Work | https://www.wyztec.com/products?brand=Metal%20Work |
| brand | JUMO | https://www.wyztec.com/products?brand=JUMO |
| category | Marathon Motors | https://www.wyztec.com/products?category=Marathon%20Motors |
| category | Marathon Industrial Fans | https://www.wyztec.com/products?category=Marathon%20Industrial%20Fans |
| category | Siemens Motors | https://www.wyztec.com/products?category=Siemens%20Motors |
| category | Premium Transmission Gearboxes | https://www.wyztec.com/products?category=Premium%20Transmission%20Gearboxes |
| category | Metal Work Pneumatics | https://www.wyztec.com/products?category=Metal%20Work%20Pneumatics |
| category | JUMO Instrumentation | https://www.wyztec.com/products?category=JUMO%20Instrumentation |
| industry | Material Handling | https://www.wyztec.com/products?industry=Material%20Handling |
| industry | Water Treatment | https://www.wyztec.com/products?industry=Water%20Treatment |
| industry | Oil & Gas | https://www.wyztec.com/products?industry=Oil%20%26%20Gas |
| industry | Shipbuilding | https://www.wyztec.com/products?industry=Shipbuilding |
| industry | Food & Beverages | https://www.wyztec.com/products?industry=Food%20%26%20Beverages |
| industry | Sugar Industries | https://www.wyztec.com/products?industry=Sugar%20Industries |
| industry | Concrete Industries | https://www.wyztec.com/products?industry=Concrete%20Industries |
| industry | Packaging Industries | https://www.wyztec.com/products?industry=Packaging%20Industries |
| Linked segment search | Motor | https://www.wyztec.com/products?q=Motor |
| Linked segment search | Valve | https://www.wyztec.com/products?q=Valve |
| Linked segment search | Sensor | https://www.wyztec.com/products?q=Sensor |
| Linked segment search | JUMO | https://www.wyztec.com/products?q=JUMO |
| Linked segment search | Fittings | https://www.wyztec.com/products?q=Fittings |
| Linked segment search | Pneumatic | https://www.wyztec.com/products?q=Pneumatic |
| Sort | featured | https://www.wyztec.com/products?sort=featured |
| Sort | name-asc | https://www.wyztec.com/products?sort=name-asc |
| Sort | name-desc | https://www.wyztec.com/products?sort=name-desc |
| Sort | brand | https://www.wyztec.com/products?sort=brand |

Grammar: /products accepts q, brand, category, industry and sort, individually or combined. Arbitrary q values, parameter orderings, tracking parameters, hash anchors and invalid routes are unlimited. The inventory is complete for the defined route families, all published product records and checked-in aliases, not for every possible query-string permutation. No historical URL export was available to certify every legacy-website URL.

## Final audit status

Audit complete within the stated public/source scope. Application source, database, analytics, DNS, hosting, separate Hostinger artifacts and deployments were not modified. Implementation remains pending owner approval.
