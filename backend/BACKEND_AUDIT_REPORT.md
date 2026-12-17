# Dozyo backend audit

Branch `fix/backend-audit`. Ready for isolated staging integration after configuration and credential rotation. Production sign-off is pending. No production connection, deployment, account update, booking, OTP delivery, payment or refund was performed.

## Scope and architecture

The repository uses Express 5, CommonJS, MongoDB, Mongoose, JWT and a webhook-based OTP flow. It has no PostgreSQL or Prisma implementation. The existing API used controller functions, auth middleware and User, Service and Booking models. server.js now separates connection and listener lifecycle from the app factory. Shared modules implement validation, scheduling, pricing and index operations.

22 confirmed issues grouped by root cause. Totals are 4 P0, 9 P1, 7 P2 and 2 P3. Missing modules are listed separately.

| ID | Priority and issue | Affected files | Root cause and implemented change | Verification |
|---|---|---|---|---|
| B01 | P0 tracked configuration | .env, .gitignore, .vercelignore | Environment file was in the repository index. Staged removal from tracking and added exclusion patterns. Local file retained. | Local file and ignore checks passed. Rotation and historical remediation outstanding |
| B02 | P0 default signing key | authController.js, authMiddleware.js, settings.js | A constant fallback signed and verified sessions. Require a production secret and use an ephemeral development key if needed. | Configuration and JWT tests passed |
| B03 | P0 client pricing | bookingController.js, pricing.js | Caller controlled totalAmount. Load service and options, calculate integer paise, reject mismatched amounts and client payment state. | Price and tampering tests passed |
| B04 | P0 cross-account status writes | bookingController.js, bookingRoutes.js | Lookup used only the booking ID. Scope by assignment or customer and enforce roles. | Wrong professional and foreign cancellation tests passed |
| B05 | P1 OTP handling | authController.js, Challenge.js | Codes lived in a local map and development logs. Store keyed digests and consume atomically in MongoDB. | Concurrent verify, expiry, reuse and delivery failure tests passed |
| B06 | P1 authentication volume | authRoutes.js, Throttle.js | Process-local cooldown could not coordinate instances. Use shared cooldown, attempt limits and expiring IP and phone windows. | Repeated sends and invalid codes tested. Proxy identity needs staging verification |
| B07 | P1 stale accounts and sessions | User.js, authMiddleware.js, authController.js | No deleted-user check or logout revocation. Enforce account state and session version. | Missing, suspended, expired and logged-out sessions rejected |
| B08 | P1 duplicate orders | Booking.js, bookingController.js | Unconditional insert on retries. Add customer-scoped unique request keys, payload comparison and occupied-slot constraint. | Concurrent replay and conflict tests passed |
| B09 | P1 overlapping assignments | appointments.js, Booking.js | No duration or reservation constraint. Generate occupied IST starts and enforce a unique professional index within transactional assignment. | Overlapping 09:00 and 11:00 requests yielded one creation and one conflict |
| B10 | P1 invalid lifecycle | bookingController.js | Arbitrary enum updates and lost updates. Compare previous state, require eligibility and embed history in one write. | Invalid transitions, premature start, completion and cancellation passed |
| B11 | P1 public contact exposure | userController.js | Password exclusion still exposed phone and email. Allowlist directory fields and verified available profiles. | Public projection tests passed |
| B12 | P1 unvalidated relationships | bookingController.js, userController.js | Unchecked service and professional IDs. Require active records, skill, city, availability and verification. | Inactive service, unsupported city, unavailable professional and assignment tests passed |
| B13 | P1 dependency advisories | package.json, package-lock.json | Old transitive versions and development tools. Update compatible lock resolutions, use Node watch and the patched test helper. | Clean install and npm audit passed. Use clean installs instead of legacy tracked dependencies |
| B14 | P2 unsafe request handling | app.js, http.js | Inconsistent raw exceptions and oversized input. Add JSON cap, typed errors and safe response envelopes. | Bad JSON, oversized requests and error shape tests passed |
| B15 | P2 unbounded browser origins | app.js, settings.js | Default permissive CORS. Use exact origins and defensive headers. | Denied origin and header checks passed |
| B16 | P2 startup and connection handling | server.js, db.js | Import started a listener and retries ran without lifecycle coordination. Share initialization and bound pool and timeouts, expose probes, close on termination. | Standalone startup and probes passed. Hosted lifecycle and signals not exercised |
| B17 | P2 service queries | serviceController.js, catalog.js | Unfiltered find and malformed ID failures. Support category aliases, case-insensitive search, filters, pagination and invalid ID handling. | Search, price, category, coverage and pagination tests passed |
| B18 | P2 booking date validation | appointments.js | Date and slot could disagree or fall in the past. Check calendar validity and supported local starts. | Invalid slot, past date and invalid day tests passed |
| B19 | P2 profile updates | userController.js | Truthy assignment discarded zero and lacked type checks. Validate allowed fields, roles and numeric experience. | Zero experience, own profile and disallowed role tests passed |
| B20 | P2 history query scans | Booking.js, indexes.js | No actor/date indexes. Add date indexes and selective hydration. | Isolated explain examined 204 documents before and 3 after |
| B21 | P3 contradictory admin routing | bookingController.js | Router admitted admins while controller rejected them. Explicit paginated administrative view and assigned professional view. | Admin and customer access tests passed |
| B22 | P3 package entry | package.json, server.js | Package main pointed at absent index.js. Use server.js and avoid binding on import. | Entry import and local listener verified |

## Existing behavior retained

Phone login and registration remain one OTP flow. Existing account roles are preserved. Existing clients receive token and role, array listings, populated booking history and rupee totals. Existing database phone uniqueness and the five booking states remain. The original payment flag stays separate. Production coverage checks and admin-only catalog creation tighten earlier behavior. See API_INTEGRATION_REPORT.md for client impact.

## Files and migration

Modified package.json, package-lock.json, server.js, config/db.js, middleware/authMiddleware.js, controllers/{auth,booking,service,user}Controller.js, models/{Booking,Service,User}.js and routes/{auth,booking,service,user}Routes.js.

Created app.js, config/settings.js, controllers/adminController.js, lib/{appointments,catalog,http,pricing}.js, models/{Challenge,Throttle}.js, migrations/indexes.js, tests/api.test.js, .env.example, .gitignore, .vercelignore and the six Markdown reports in this directory. Staged the removal of backend/.env from Git while retaining it locally. No frontend edits in this audit.

Migration 001 adds indexes and TTL cleanup without rewriting existing records. A replica set is required for professional assignment transactions. See DATABASE_SCHEMA.md for verification and rollback.

## Missing functionality

- No gateway, payment orders, verified webhooks, refunds, settlement ledger, invoices, earnings or payout workflows exist. A payment flag cannot establish revenue. No payment success was simulated.
- No coupon data, redemption rules, DOZYO200 configuration, persistent cart, multi-service order, saved-address CRUD or separate service-area registry exists. Unknown coupons are rejected. Quantity and options work for one service.
- No review collection, verified review aggregates, moderation, support tickets, document uploads, cloud storage, real-time events or job runner exists. Ratings are catalog fields. No reviews or badges were fabricated.
- There is no password or email authentication, password reset, refresh-token flow, recurring professional schedule or automated reassignment system. Verification is an admin state change, not an identity document workflow. Admin metrics cover counts and completed value only.

## Remaining release work

1. Rotate credentials previously committed and review repository access and historical copies. Do not publish the old environment file.
2. Install dependencies from the revised lock in a fresh build directory. This repository tracks legacy node_modules files. They are excluded from Vercel upload and were not bulk-deleted. Remove tracked vendor files as a separate repository cleanup.
3. Verify configured TLS, replica-set transactions, indexes, historical booking durations, professional eligibility, city coverage, proxy behavior and OTP provider on a non-production deployment.
4. Confirm fee and tax policy with the business owner and integrate server quotes, idempotency and logout into the client. Missing gateway and financial operations block any claim of payment readiness.
5. Run representative load, recovery, shutdown and deployment tests. The local query-plan result is not a production latency measurement.
