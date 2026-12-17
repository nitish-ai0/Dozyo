# MongoDB schema and migrations

Mongoose ObjectIds reference existing records. MongoDB does not enforce foreign keys. The API checks service, account and professional eligibility. No cascade deletions or database resets are used.

| Collection | Fields and invariants |
|---|---|
| users | Existing unique phone, role, profile, experience, city and creation date. Added active, verified, available, verifiedBy, verifiedAt, sessionVersion and assignmentVersion. A missing active flag retains legacy access. Only explicitly verified and available professionals appear in the directory. Missing session version is zero. |
| services | Title, category, description, image, rupee price, duration, rating and reviews. Optional durationMinutes, active, available, areas with city and string pins, and addons with name and integer pricePaise. Empty pins mean city-wide coverage. Missing areas do not establish coverage. Production booking creation requires configured areas. |
| bookings | Customer, service, optional professional, UTC date, IST timeSlot, address and city. Added endAt, quantity, extras, pricing in paise, occupied start times, requestKey, fingerprint and embedded history. Legacy totalAmount stays in rupees. Payment state is separate from booking state. |
| challenges | HMAC-derived phone key, keyed code digest, ready flag, tries, retryAt and expiresAt. Successful verification removes the digest atomically. |
| throttles | Keyed per-route phone and IP counters in ten-minute windows with expiry. No raw OTP, phone or IP is stored in these two collections. |

## Reservation consistency

Permitted starts are 09:00, 11:00 and 14:00 IST. Each booking reserves all permitted starts in its half-open interval from start inclusive to end exclusive. For two overlapping appointments the later start falls in both intervals. Compound unique multikey indexes enforce this invariant for the same professional and for the same customer and service. Cancellation unsets occupied in the same update as the history entry. Do not introduce new start times without migrating existing reservations first.

A professional assignment increments assignmentVersion in the same MongoDB transaction as the booking write. Concurrent availability changes cause a write conflict or a fresh eligibility check. Unassigned bookings use a single atomic insert. Status changes compare the previous status and owner and append history in a single update. Creation keys are unique per customer when supplied. A replay after cancellation still returns the existing booking.

Legacy active bookings without occupied are checked by date and stored duration or current service duration. Missing historical services fall back to one hour for this legacy check. Audit ambiguous old durations and overlapping records before rollout. No automatic backfill is performed. Stop older writers before enabling this model.

## Migration 001

The executable migration is migrations/indexes.js. New document fields are additive. No sample records are inserted.

| Index names | Purpose |
|---|---|
| directory | Professional role, verification, availability, city and profession |
| category_price, coverage | Case-insensitive category and price lookup, service area city |
| customer_dates, professional_dates | Booking history ordered by appointment date |
| booking_request | Partial uniqueness for a customer and string request key |
| customer_reservation, professional_reservation | Partial unique indexes over slot arrays. Records without occupied are excluded. |
| otp_expiry, throttle_expiry | TTL cleanup at expiresAt. Code checks also enforce expiration before cleanup. |

Before running the migration, inspect the actual target, collection names, duplicate phone values and any index names that collide with these names. Save index definitions and take a backup. Run `npm run migrate -- up` and `npm run migrate -- verify`. Creation is repeatable but spans collections. If an index fails mid-run, review created indexes and resolve the conflict before retrying. Production readiness fails if required indexes cannot be verified.

For rollback, stop application writers and check that all listed names belong to this release. Run `npm run migrate -- down` only against the intended target. This removes named indexes and preserves the existing unique phone index and all documents. TTL cleanup stops on rollback. Retain cleanup for remaining challenges under the applicable retention policy. Restart compatible software only. A new version requires up and verify again.
