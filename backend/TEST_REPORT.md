# Backend test report

The final suite passed 16 of 16 test groups in the working directory and again using a clean lockfile installation in an isolated temporary copy. The clean run took about 4.60 seconds. Node 24.11.1, npm, MongoDB 8.0.12 and a single-member replica set were used. All requests were on loopback. The tests use synthetic users and a mock delivery function. The fresh copy excluded .env and existing node_modules.

| Check | Result |
|---|---|
| npm ci --ignore-scripts | Clean installation completed with 137 packages added |
| npm audit | Zero reported vulnerabilities on the revised lockfile including dev dependencies |
| npm test | 16 passed, 0 failed, 0 skipped |
| node --check | Passed on 25 application, migration and test JavaScript files |
| Separate server.js process | HTTP 200 from /api/health, /api/ready and /api/services against an isolated database. Test process stopped afterwards |
| Index migration | Up, verify, down, up and verify passed on synthetic data. No production migration ran |
| git diff --check | Passed on tracked backend changes |
| Build, typecheck and lint scripts | Absent in this CommonJS project. No compilation or lint result claimed |

## Executed test groups

1. Health, readiness outage, CORS, response headers, body limits and error envelopes.
2. OTP registration, simultaneous verification, cooldown, profile update, role preservation, duplicate account prevention and logout.
3. Missing, malformed, expired and deleted-user sessions.
4. Incorrect and expired OTPs, attempt exhaustion and mocked delivery failure.
5. Service lookup, category aliases, price and location filters, escaped search, pagination, invalid IDs and role gates.
6. Database-based prices, quantity, extras, rejected coupon, tampered total, attempted payment status, invalid dates, slots and locations.
7. Concurrent idempotency replay, unkeyed duplicates, cancellation ownership, release and terminal state protection.
8. Concurrent overlapping professional assignments, authorization, premature work start, valid transitions and history.
9. Admin assignment of an unassigned record, double assignment and overlap prevention.
10. Professional availability, verification permissions, experience zero and public field filtering.
11. Admin summary authorization, booking counts, completed value and payment flag separation.
12. Inactive catalog records, key mismatch and suspended sessions.
13. Authentication throttling, malformed JSON, invalid phone and blocked admin registration.
14. Production configuration validation, explicit pricing settings and rejection of missing production coverage.
15. Express entry point readiness against the isolated replica set.
16. Reversible index migration and query-plan comparison.

## Measurements and limits

The same synthetic customer-history query sorted by date examined 204 documents before index creation and 3 afterwards. The fixture included 200 unrelated records. This compares query plans on one database and is not a load test.

The two published examples used explicit test settings of 4,900 paise fee and 500 basis points on service plus options. Base ₹129 and rounded ₹6 tax returned ₹184. Including ₹149 for the option and ₹14 tax returned ₹341. With the default unset tax, the live-client fixture produced ₹178 for base ₹129. No legal or business approval of a rate is assumed.

Gateway verification, duplicate webhooks, payment recovery, refunds, successful coupon redemption, saved addresses, reviews, real delivery and hosted deployment were not tested. No implementations or configured providers were available for those checks. The local tests exercised the HTTP API contracts independently of the browser. End-to-end staging, replica failover, cross-instance traffic, signal-driven shutdown and real-world data migration remain unverified.
