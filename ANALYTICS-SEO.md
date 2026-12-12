# Production setup

- Set `NEXT_GA_MEASUREMENT_ID=G-TXSL6SPC61` in Vercel's Production environment and redeploy. The public variable is compiled into the build. Without a valid `G-…` ID, or in development, analytics does not load.
- This is a direct GA4 integration (`gtag/js`), not a GTM container (`gtm.js`). Do not add a second GA4/GTM installation.
- In GA4 → Admin → Data streams → this web stream → Enhanced measurement → Page views → advanced settings, disable **Page changes based on browser history events**. The app explicitly sends one page_view for each pathname, including language changes, and ignores query strings and fragment navigation. Disable enhanced outbound-click tracking if only the three requested contact events should be collected. Automatic GA lifecycle events can still occur.
- The custom events are `click_phone`, `click_email`, `click_facebook`, with `page`, `language`, and `link_location` (`contact` or `footer`). Link destinations and contact text are not sent as custom parameters. Page URLs omit query strings and hashes. The listener never cancels navigation.
- No existing consent mechanism was found. No consent UI was added.
- Optional URL-prefix Search Console verification: set `GOOGLE_SITE_VERIFICATION` to the HTML verification tag's **content value** and redeploy. The tag is generated for each localized page.
- Domain verification: add Google's exact TXT value at the apex (`@`) of `geoartconstruction.ge` in Vercel → Domains → domain → DNS Records, if Vercel hosts the authoritative DNS. Otherwise use the authoritative DNS provider. Then click Verify in Search Console. DNS verification does not require redeploy.
- Submit `https://www.geoartconstruction.ge/sitemap.xml` after deployment. Existing sitemap/robots implementations use the canonical www domain, include all three supported languages, exclude demo projects, and allow crawlers to read demo noindex directives.
- Local browser tests can verify the app's analytics commands using an intercepted Google script. Confirm actual event receipt separately in GA4 DebugView or the browser's Google Analytics collection network requests after deployment; local queue tests alone do not confirm receipt.

References:
- https://developers.google.com/analytics/devguides/collection/ga4/views?technology=websites
- https://vercel.com/docs/domains/managing-dns-records

Validation notes:
- Installed Next.js: 16.5.1. Read the installed script, metadata, pathname, robots and sitemap guides.
- `next build --webpack` succeeds. Default Turbopack build hits this environment's worker-port restriction (`Operation not permitted`), including an elevated attempt.
- Live `/`, `/en`, `/ru`, `/robots.txt`, and `/sitemap.xml` returned HTTP 200 without redirects during read-only checks. These checks describe the existing deployment; the local changes still require deployment.
- Browser queue tests intercept the Google script and verify initial/navigation/back/language page views, hash exclusion and all six contact/footer event combinations. A separate attempt using the real Google script observed no collection requests within the observation window; delivery remains unconfirmed.
- All eight current JSON projects are demos, so the generated sitemap currently contains 15 URLs: three homepages and four services in three languages.
- ESLint and `git diff --check` pass. Full Playwright suite: 95/96 passed on the first final run; the remaining mobile branding test timed out while taking a screenshot under parallel load, then passed in isolation (both mobile branding tests passed). No application change was needed for that retry.
