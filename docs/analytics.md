# Google Tag Manager and GA4

Container: `GTM-TDPLT4ZS`. GA4 destination: `G-GFDN7SXCXR`.
The previous direct GA4 loader/config/event calls have been removed. The website
loads only GTM; the container must own the Google tag and GA4 event tag.

## Website behavior

`client/index.html` contains the official head loader inside a consent-gated
module callback. Vite bundles it into a local script, preserving the existing
Content Security Policy without enabling unsafe-inline. The only loader addition
is a no-referrer policy. The container loads once, only after opt-in and only on
production builds at wyztec.com, www.wyztec.com or wyztec-2-0.vercel.app.

The official body noscript iframe markup is retained inside an inert template.
It does NOT track JavaScript-disabled visitors. An unconditional iframe would
bypass consent and development/hostname checks. Activating it requires a
server-rendered consent/production check; do not unwrap it in static HTML.
This is a deliberate departure from an unconditional standard installation.

The existing consent controls and 180-day preference are preserved. Before GTM
loads, consent defaults deny analytics and all advertising storage/use; only
analytics is granted after opt-in. On withdrawal, the site disables the GA4
measurement ID, clears GA cookies and emits a consent update. The container
configuration below must honor consent for every tag, including future additions.

Each initial/SPA pathname visit emits `wyztec_page_view` with:

- `analytics_consent`: granted
- `page_location`: canonical, allowlisted URL without query or fragment
- `page_title`: controlled title (never the browser's possibly dynamic title)
- `page_referrer`: empty string

StrictMode effect replays and query/hash-only changes are deduplicated. Back and
forward visits are counted. Product URL aliases are canonicalized using
`client/src/analytics-product-paths.json`; update that allowlist when adding
products. Unknown URLs are reported as /not-found. No form, enquiry or search
values are forwarded. Existing enquiry tracking calls remain inactive.

## Required GTM workspace configuration (not performed by the code change)

Inspect existing tags first: remove/disable duplicate GA4 tags and automatic
page-view triggers. Do not publish a second Google tag through hosting settings.

1. Create Data Layer Variables (version 2) for `analytics_consent`,
   `page_location`, `page_title`, and `page_referrer`.
2. Configure a consent template using GTM's `setDefaultConsentState` and
   `updateConsentState` APIs. Run default state setup on Consent Initialization:
   all advertising consent denied, analytics based on `analytics_consent`
   (granted only for that exact value, otherwise denied). Handle the custom
   `wyztec_consent_update` event with updateConsentState using the same variable.
   Use a consent template, not a Custom HTML consent tag. The site also queues
   Google's basic-consent bootstrap before the container is downloaded.
3. Create one Custom Event trigger named `wyztec_page_view`, restricted to
   `analytics_consent` equals `granted`. Do NOT add a History Change trigger.
4. Create one Google tag for `G-GFDN7SXCXR`. Set `send_page_view` to boolean false,
   `allow_google_signals` false, `allow_ad_personalization_signals` false,
   `ignore_referrer` true, `cookie_expires` 15552000 and `cookie_update` false.
   Set page_location, page_title and page_referrer from the sanitized Data Layer
   Variables, including in shared event settings. Do not use built-in Page URL,
   Referrer, form variables, user IDs, user-provided data or automatic DOM capture.
5. Create one GA4 Event tag for `G-GFDN7SXCXR`, event name `page_view`, triggered
   only by `wyztec_page_view`. Map those same three page parameters from the
   Data Layer Variables. Use tag sequencing to run the Google tag as its setup
   tag, with the Google tag firing once per page and no separate All Pages
   trigger. This initializes GA before the first manual page view without
   creating an automatic page view.
6. Require analytics_storage consent for both tags. Add an exception when
   analytics_consent is not granted. Any other tags must also have appropriate
   consent checks; the site cannot enforce rules inside an arbitrary container.
7. Keep GA4 Enhanced Measurement OFF (previously confirmed off by the owner),
   including history, form and search tracking. Preview the container, verify
   one page_view per pathname visit, then publish only after review.

The GTM account/container contents have not been inspected or changed. Production
collection and privacy guarantees depend on these settings; an empty/unpublished
container will not collect GA4 page views. Google receives device/network data
after consent, so this is not a claim that analytics processes no personal data.

## Verification

- npm.cmd run build
- npm.cmd run test -w client
- node scripts/verify-analytics.mjs

The browser test uses the production build with Google requests intercepted;
it checks consent, SPA navigation, mobile layout, localhost exclusion and the
inactive noscript fallback. No test hits are sent to GA. Tag Assistant/Realtime
verification with the published container remains a post-configuration check.
Contact/quotation APIs, Supabase and email integrations are unchanged.

References:
- https://developers.google.com/tag-platform/tag-manager/datalayer
- https://developers.google.com/tag-platform/security/guides/consent
- https://developers.google.com/analytics/devguides/collection/ga4/views
