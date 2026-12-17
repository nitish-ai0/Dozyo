# Dozyo frontend audit

Branch `fix/frontend-audit` · Local verification · No production deployment

## Release decision

Hold production sign-off. Customer browsing and the single-service booking journey have local coverage. Pricing, availability and duplicate protection still need server enforcement. No live bookings, OTPs, payments or profile writes were made.

The application uses React 19, TypeScript, Vite 8, React Router 7, Lucide and plain CSS. BrowserRouter uses the existing marketplace Vercel rewrite to index.html. The layout provides catalog, city, cart and direct booking state. The configured API supplies services, OTP authentication, bookings and account data. An empty or unavailable catalog displays labelled examples that cannot be submitted. The app requires a reachable API base in deployment. The static SPA fallback alone cannot supply an API.

## Findings

24 issues grouped by root cause. Browser evidence uses mocked endpoints in Edge. Review indicates inspection without a dedicated interaction test.

| Severity | Issue and affected files | Root cause and change | Evidence |
|---|---|---|---|
| Critical | Startup failure in Checkout.tsx | Stray shell text ran on module import. Removed it and split routes. | Build and browser |
| Critical | False checkout success in Checkout.tsx | A link skipped submission. Require authenticated POST and a matching receipt. | Mock error and success |
| High | Incorrect amounts in Checkout.tsx, shop.ts, Summary.tsx | Hardcoded totals ignored service selection. Share integer paise calculations and check refreshed prices. | Unit and browser |
| High | Lost orders in Header.tsx, App.tsx, Layout.tsx | Missing cart route and fixed badge. Persist validated lines and isolate direct orders. | Browser refresh, quantity and removal |
| High | Wrong service in ServiceDetail.tsx | Unknown IDs fell back to the first record. Render a missing page with recovery links. | Direct URL and invalid ID |
| High | Invalid appointments in ServiceDetail.tsx, shop.ts | Uncontrolled date and time fields allowed expired slots. Validate in IST and recheck on submit. | Unit and browser |
| High | Duplicate requests in Checkout.tsx | No submission lock. Lock before asynchronous price checks and disable pending fields. | Two immediate submissions produced one additional POST |
| High | Missing customer route guards in App.tsx, Auth.tsx | Login status depended on URL. Use session state, protected routes and restricted return paths. | Mock OTP, logout and redirect |
| High | Fictional account data in Dashboard.tsx, Profile.tsx, account.ts | Static identities and orders. Fetch protected records, handle expiration and connect profile updates. | Mock reads and logout. Save reviewed only |
| High | Incomplete address in Checkout.tsx | Unvalidated inputs. Check name, mobile, PIN, address and payment choice. | Valid mock submission and review |
| Medium | Inert search in Home.tsx, Header.tsx, SearchBox.tsx | No submit handler. Share keyboard search and debounced native suggestions. | Browser and unit |
| Medium | Incorrect listing in Services.tsx, shop.ts | Unfiltered array. Combine URL filters, aliases and sorting. Deduplicate by ID. | Browser and unit |
| Medium | Generic descriptions in mockData.ts, Home.tsx, ServiceDetail.tsx | Fixed copy ignored selected service. Prefer catalog details and category fallbacks. | Review |
| Medium | Reset city in Header.tsx, Layout.tsx, cities.ts | Uncontrolled select. Persist validated preferences and reuse in checkout. | Browser refresh |
| Medium | Broken links in Footer.tsx, Home.tsx, App.tsx | Unsupported destinations, fake offer and inert actions. Use reachable routes and a catch-all page. | Review and navigation tests |
| Medium | Narrow layouts in responsive.css | Fixed grids and card heights. Wrap controls and stack content. | Width checks below |
| Medium | Misleading portal controls in AdminDashboard.tsx, ProfessionalDashboard.tsx | Mock screens presented as live. Label previews, disable unavailable actions and use deterministic request IDs. | Review and lint |
| Low | Initial bundle and discoverability in App.tsx, index.html, Layout.tsx | Eager page imports and generic metadata. Lazy routes, failure boundary, titles, canonical links and sitemap. | Build and review |

| High | Missing public service links in mockData.ts and Layout.tsx | The local fallback recognized only a few service IDs. Added 44 published listings, preserved older links and isolated preview records from API submission. | All 44 direct routes in local Edge |
| High | Incomplete add-ons in addons.ts, shop.ts and ServiceDetail.tsx | One boolean represented a single spare part. Validate selections against each service, migrate old carts and calculate all published options. | Unit coverage and browser toggle |
| High | Hidden expensive service in Services.tsx | The public slider stopped at ₹3,000. Derive the maximum from the catalog, including the ₹7,999 painting service. | ₹8,448 estimate verified |
| Medium | Search suggestions in SearchBox.tsx | Native suggestions did not consistently match partial keywords. Added debounced results, arrow keys, Escape and an empty state. | Edge |
| Medium | Mobile filters in Filters.tsx | Inline filters pushed results far down the page. Use a native modal drawer on narrow screens with keyboard dismissal. | Edge mobile navigation |
| Medium | Ambiguous cart edits in ServiceDetail.tsx and Checkout.tsx | Revisiting a service could pick a different appointment. Select the specific cart line when editing and preserve quantity. | Browser update after reload |

## Public site comparison

Read-only checks of [the public Dozyo homepage](https://dozyoin.vercel.app/) and its in-app catalog identified 44 service detail pages, 10 categories and 53 optional extras. Direct external GETs of [the listing](https://dozyoin.vercel.app/services) and [tap repair](https://dozyoin.vercel.app/services/s-pl-1) returned HTTP 404, while in-app navigation rendered them. All 44 detail pages displayed the same fee and tax rule. The local preview data is a snapshot. No service IDs were guessed for database writes.

The existing `marketplace/vercel.json` already provides an SPA rewrite. The deployed homepage differs from this checkout. Verify the deployment source, Vercel project root (`marketplace` for this repository), built output (`dist`), API routing and direct GETs on a preview deployment before promotion. No Vercel settings were changed.

## Verification

- npm run lint passed. npm test passed all nine Node tests. npm run build passed TypeScript and Vite. npm run preview served the built app on localhost. No application dependency was added.
- The ₹129 example plus ₹49 platform fee and ₹6 tax totals ₹184. Adding the ₹149 spindle changes the supplied tax to ₹14 and the total to ₹341. For published previews only, the displayed 5% tax on the service and selected options is rounded to whole rupees. Live estimates use catalog price plus the existing ₹49 fee pending approved pricing rules.
- Edge checked document width on home, listings, service detail, login and cart at 320, 360, 375, 390, 412, 430, 768, 820, 1024, 1280, 1366, 1440 and 1920 pixels. No horizontal page overflow detected. This check does not measure clipping, physical keyboards, assistive technology or every portal layout.
- A separate Edge run loaded all 44 published detail paths directly from local preview at 320 px. All base totals matched the observed published amounts and no document overflow was detected. The build reported a 194.18 kB entry bundle, 61.93 kB gzip, and a 22.98 kB shop chunk, 7.35 kB gzip. These are transfer size estimates.
- Browser coverage includes search, history, combined filters, sorting, empty results, direct navigation, unavailable IDs, city persistence, add-ons, cart refresh and removal, mock OTP return, failed request, double submission, receipt, account reads and sign-out. External image traffic was blocked in automated tests. The separate homepage screenshot loaded 21 images. No Lighthouse, field performance or live Vercel measurements.
- To reproduce, run npm test, npm run lint and npm run build from marketplace. Serve with npm run preview -- --host 127.0.0.1 --port 4183. Run node tests/browser.mjs with Edge and playwright-core available. The optional PLAYWRIGHT_CORE variable points to an external installation.

## File inventory

Modified index.html, package.json, src/App.tsx, src/main.tsx, src/data/mockData.ts, src/components/{Header,Footer,Layout}.tsx and src/pages/{AdminDashboard,Auth,Checkout,Dashboard,Home,ProfessionalDashboard,Profile,ServiceDetail,Services}.tsx. Existing backend changes and Auth.css edits were outside this audit.

Created src/account.ts, src/shop.ts, src/data/{cities,addons}.ts, src/components/{SearchBox,Summary,Filters}.tsx, src/pages/Missing.tsx, src/responsive.css, public/robots.txt, public/sitemap.xml, tests/shop.test.mjs, tests/browser.mjs and this report. Refreshed ../Dozyo-preview.png outside the application directory.

## Remaining work

1. The booking controller accepts a client amount and one service ID. Add server quotes, slot reservation, city coverage and idempotency before release. Support quantity, parts and multiple lines atomically. Checkout currently permits one live service at quantity one. Cash on service is the only offered mode. No card, UPI, coupon or payment integration was verified.
2. Confirm contact field mapping. The existing booking schema has one address field, so checkout combines name, phone, address and PIN there. Review access and retention. Verify the configured API, CORS, role permissions and live catalog IDs on staging.
3. Connect professional and admin workflows to approved APIs. Provide verified business links, legal pages, store URLs and policies. Restore unsupported links only when destinations exist. Review the tracked backend environment file separately without publishing its contents.
4. Verify real images, visual accessibility, browser compatibility, mobile keyboards, production deep links and performance on the target host. Expand automated coverage for expired sessions, invalid forms, unavailable locations and portal layouts.
