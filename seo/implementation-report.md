# WyZtec SEO / AEO / GEO implementation report

3 December 2026 — **local review ready; not committed, pushed or deployed**.

Branch: `feature/seo-aeo-geo`. Baseline: `1a749d6`. Explicit approvals cover Vite-compatible prerendering and the 16 existing documented legacy redirects. No framework migration, database migration, production writes, external messages, DNS changes or hosting changes were performed.

## Result

The existing React/TypeScript/Vite site now builds 53 indexable HTML pages: the original six main pages and 31 product pages, plus 16 new pages. Product descriptions, specifications, links, metadata and JSON-LD are present before JavaScript runs. The existing design components, imagery, animations, search/filter controls, enquiry basket and APIs remain in use. Product data was not edited.

Supabase and existing notification integrations remain intact. Prerendering reads only the published public catalogue. Existing product/API refresh still runs in the browser. No new npm packages were installed. Main browser bundle is approximately 249 kB (81 kB gzip); generated homepage HTML is approximately 115 kB uncompressed including its public catalogue snapshot.

### New pages (local only)

- `/brands`, `/brands/siemens`, `/brands/jumo`, `/brands/metal-work`, `/brands/marathon`, `/brands/premium-transmission`
- `/categories`, `/categories/electric-motors`, `/categories/gearboxes`, `/categories/pneumatics`, `/categories/instrumentation`, `/categories/industrial-fans`
- `/markets`, `/markets/uae`
- `/resources`, `/resources/motor-quotation-checklist`

Saudi Arabia, Qatar, Oman, Kuwait, Bahrain, Meknoid and Arabic entries remain drafts, without routes, navigation links or sitemap entries. No unreviewed regional claims or Arabic articles were published.

### Existing pages improved

All 31 product pages have unique metadata, a canonical, brand/category context links, scoped procurement answers and existing specification tables in initial HTML. Manufacturer references are available for 30 products; the ALTRA-family product lacks a corresponding external source in the supplied reference map and requires company documentation. No datasheet or certification was invented.

Homepage metadata and first headline identify the UAE equipment offering; navigation links expose the new hubs. The four content pages retain their sections with central metadata handling; industries and market-segments titles/headings are more descriptive. `/products` exposes all 31 cards rather than nine plus a load-more button, while preserving query-based filtering and search. New landing cards use a readable one-column phone layout.

## Issues and evidence

The original audit documents a CSR-only shell, www/non-www inconsistencies, 16 legacy duplicates, soft 404s and limited product discovery. Local fixes provide consistent www canonicals/sitemaps, approved redirects, proper 404 output and a complete link graph. See `technical-seo-audit.md` and `internal-linking-audit.md` for implementation details and limits.

SSR development uncovered a CommonJS metadata-library compatibility issue, a directory/HTML routing collision and a lazy hydration race. These were resolved by bundling the existing metadata library for SSR, resolving clean HTML before local directories and preloading the current route before hydration. Storage-dependent consent/basket state mounts after the initial render. Subsequent navigation remains split by route.

## Research deliverables

All 12 requested deliverables are in this directory. CSVs contain 634 distinct keyword hypotheses, 100 commercial priorities, 53 URL mappings, 30 editorial topics over 90 days and 124 untested GEO prompts. Arabic candidates are labelled for native technical review. No search volumes, difficulty, rankings, CPC or AI citations were fabricated. Competitor observations cite first-party supplier/manufacturer pages and distinguish observed content from unknown performance.

## Verification

| Check | Result |
|---|---|
| Production build | PASS — 53 indexable pages plus 404; 31 published products |
| TypeScript | PASS — client, server and scripts |
| ESLint | PASS |
| Automated suite | PASS — 45 tests: 24 server, 16 client, five image tests |
| Initial HTML | PASS — 53 pages, exactly one H1, unique titles/descriptions, expected canonical and structured graph |
| Product HTML | PASS — all 31 overviews and all existing specification values present without JavaScript |
| Sitemap / links | PASS — exact 53-page set, zero orphan pages, zero invalid internal page targets |
| Redirects | PASS locally — all 16 destinations; Vercel 308 behaviour awaits preview |
| Invalid routes | PASS locally — generic/product/draft-language/draft-country/document paths return 404 and noindex |
| Mobile | PASS — all 53 pages at 390px, no document overflow or uncaught runtime/hydration errors; quotation flow also checked at 375px and 1440px |
| Automated accessibility | PASS — no WCAG A/AA violations detected in eight representative templates; not a complete manual accessibility certification |
| Quote/contact browser regression | PASS — six checks against isolated PostgreSQL, including lost-response retry yielding one quotation, correct quantity and reference, separate contact receipt |
| Analytics browser regression | PASS — consent, production/localhost exclusion, SPA deduplication, privacy and no runtime errors; Google requests intercepted |
| Analytics allowlist test | PASS — published new routes accepted, draft/unknown routes redacted, query data excluded |
| Lighthouse performance | UNVERIFIED — three attempts returned NO_NAVSTART trace errors; no usable performance, LCP, CLS or TBT result |
| Lighthouse other categories | Accessibility and SEO reported 100 on three sampled pages; trace failure means these are not performance scores |
| Whitespace diff check | PASS; repository emits normal LF/CRLF conversion notices |

Ignored local evidence: `.qa/seo/verification.json`, `.qa/seo/performance.json`, `.qa/seo/category-desktop.png`, `.qa/seo/category-mobile.png`, `.qa/quote-workflow.json`. Test scripts are retained for reproduction. Tests never sent real email or submitted to the production database.

## Analytics scope

Actual existing container GTM-P3QXL4PJ and GA4 G-GFDN7SXCXR are preserved. No separate GA4 tag was added. Only approved route names were added to the privacy allowlist. Existing analytics page-location origin remains non-www for reporting continuity; SEO uses www. Submission/click conversion events remain inactive through the existing `track()` function. Future conversion tracking needs a separately reviewed consent-safe event and GTM configuration, not access to personal enquiry fields.

## Modified existing files

- `.gitignore` — ignore SSR build artefacts.
- `package.json`, `client/package.json`, `client/vite.config.ts` — approved prerender build pipeline and SSR library compatibility.
- `client/src/main.tsx` — shared app, public snapshot and current-route preload before hydration.
- `client/src/analytics.ts`, `client/src/analytics.test.ts` — SSR guard, published route allowlist and privacy regression.
- `client/src/components/AnalyticsConsent.tsx`, `client/src/context/Enquiry.tsx` — hydration-safe storage state.
- `client/src/components/Hero.tsx` — SSR-safe initial state and clearer first headline.
- `client/src/components/Layout.tsx`, `client/src/components/Sections.tsx` — hub/brand discovery links and initial public catalogue state.
- `client/src/components/SEO.tsx`, `client/src/config.ts` — central metadata/schema and www origin.
- `client/src/pages/Home.tsx`, `client/src/pages/ContentPage.tsx`, `client/src/pages/Products.tsx`, `client/src/pages/ProductDetail.tsx` — initial content, metadata and contextual links.
- `server/src/app.ts`, `server/src/config.ts` — sitemap routes, canonical origin, approved redirects and clean HTML/404 handling.
- `vercel.json` — static clean URLs, 404 function fallback and 16 permanent aliases.
- `scripts/verify-analytics.mjs`, `scripts/verify-quotes.mjs` — correct prerender route fixtures and updated catalogue/contact regression.

## New files

- `client/src/App.tsx`, `client/src/entry-server.tsx`, `client/src/context/CatalogSnapshot.tsx`
- `client/src/components/SeoContent.tsx`, `client/src/pages/LandingPage.tsx`, `client/src/seo.css`
- `client/src/data/seo.ts`, `client/src/data/manufacturer-references.json`, `server/src/data/seo-pages.json`
- `scripts/prerender.mjs`, `scripts/seo-research.mjs`, `scripts/verify-seo.mjs`, `scripts/seo-performance.mjs`
- `seo/SEO-MASTER-STRATEGY.md`, `seo/keyword-master.csv`, `seo/keyword-url-map.csv`, `seo/priority-keywords.csv`
- `seo/competitor-analysis.md`, `seo/content-calendar.csv`, `seo/internal-linking-audit.md`, `seo/technical-seo-audit.md`
- `seo/geo-monitoring.csv`, `seo/client-information-required.md`, `seo/implementation-report.md`, `seo/90-day-roadmap.md`

The existing untracked `WYZTEC-SEO-AEO-GEO-AUDIT.md`, `hostinger-static/` and `wyztec-hostinger-ready.zip` were preserved. No secret file was changed or included in generated HTML. Deployment outputs and local test evidence are ignored.

## Outstanding risks and release readiness

Ready for code/content review, not an assertion that production has been validated. A Vercel preview must confirm CDN clean URL precedence, redirects, fallback packaging and headers after approval. Catalogue changes require rebuilds for snapshot/sitemap parity; public API outage stops the build. Query-specific noindex relies on client rendering of shared catalogue HTML. External reference freshness, actual search indexing, live GTM dashboard configuration, Search Console data, bot/WAF logs and field Core Web Vitals remain unverified.

The company must verify model-specific specifications/datasheets, authorisation scope, unsupported legacy statistics and additional regional capabilities. No automatic article publication, outreach or translations are scheduled. See `client-information-required.md`.

Expected benefits are clearer search intent ownership, crawlable initial content, fewer duplicate/invalid URLs and easier product discovery and RFQ preparation. Organic traffic, enquiry quality and AI citations require post-release measurement; no ranking outcome is guaranteed.

Next step: review this report and the local pages, then approve a preview/release workflow separately. No commit, push or deployment has been performed.
