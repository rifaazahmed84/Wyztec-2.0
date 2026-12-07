# Internal linking audit

Local generated HTML, 3 December 2026. The automated crawl reads links with JavaScript disabled, so this is not a loading-state graph.

## Implemented graph

- Homepage and footer link to brand, category, market and resource hubs.
- Hubs link to their published children; draft countries, Meknoid and Arabic are excluded.
- Brand pages list matching products; category pages list matching products and link from comparison rows.
- All 31 product pages link to their relevant category and brand, with related products and motor-resource links where applicable.
- UAE procurement page lists catalogue products; the motor resource links to motor families.
- `/products` exposes all 31 cards in initial HTML, preserving search/filter controls. The previous nine-card/load-more limit is removed so all products can be discovered without pressing a button.

`scripts/verify-seo.mjs` validates every internal page destination in all 53 initial HTML documents and requires at least one incoming link from another page. Current result: zero orphan pages and zero invalid page targets. Existing filter URLs remain usable; their base catalogue owner is canonical. The test deliberately excludes mail, phone, off-site references and fragment-only links from the page graph.

## Cannibalisation decisions

All 53 initial titles and descriptions are unique. Uniqueness alone does not prove absence of semantic competition. `keyword-url-map.csv` assigns explicit intent ownership: homepage broad supplier, market page actual UAE enquiry logistics, catalogue browsing, category selection, brand-wide discovery, product family/model and resource RFQ preparation. Known aliases redirect instead of creating additional owners. Search/filter combinations are not new editorial landing pages.

## Remaining opportunities

Add contextual links from future reviewed engineering articles to the specific family they discuss. Add industry-specific links only after documented application review; do not multiply near-identical industry pages. Validate external manufacturer document freshness and model scope during technical review. Repeat the crawl in a Vercel preview after approval: local Express routing does not prove deployed CDN behaviour. Search Console is needed to assess real query cannibalisation and Google's selected canonicals.
