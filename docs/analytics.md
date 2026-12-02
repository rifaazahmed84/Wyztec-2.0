# Google Analytics 4

Measurement ID: `G-GFDN7SXCXR`. The module tag in `client/index.html` installs
the Google script only after opt-in, on a production build served at
`wyztec.com`, `www.wyztec.com` or `wyztec-2-0.vercel.app`.
Localhost, development and other preview hostnames do not track.

Keep Enhanced Measurement **off** for this GA4 web stream. The owner confirmed
it was off during implementation. History-based automatic page views are
independent of `send_page_view: false`; form/search tracking is also unwanted.
See https://developers.google.com/analytics/devguides/collection/ga4/views.
Do not install an additional GA/GTM tag through the hosting dashboard.

The footer's Analytics preferences control lets visitors opt in or withdraw.
No Google tag is requested before opt-in. Advertising consent remains denied.
The consent choice lasts 180 days. Withdrawal disables GA collection and clears
GA cookies for this site. Storage failure defaults to no tracking on the next load.

Only manual page views are implemented. Query strings, fragments, external
referrers, form values and arbitrary URL paths are never passed to GA by this
integration. Known routes have fixed titles; known product URLs are allowlisted
in `client/src/analytics-product-paths.json` (legacy aliases resolve to canonical
products). Update this list when adding catalog URLs; unlisted routes are reported
as `/not-found`. Existing enquiry tracking calls remain inactive.
Google still receives normal device/network information after consent; this is
not an assertion that analytics collects no personal data of any kind.

Verification:

- `npm.cmd run build`
- `npm.cmd run test -w client`
- `node scripts/verify-analytics.mjs` (requires installed Chrome; intercepts
  Google requests and serves the build locally through Playwright routing).

The offline checks do not verify delivery to GA4. After deployment, an owner can
opt in on the production site and check Realtime for a single page view per
navigation. This integration does not change contact or quotation APIs.
