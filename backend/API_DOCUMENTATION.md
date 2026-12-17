# Dozyo REST API

Paths below are relative to /api. Send JSON objects using Content-Type application/json, up to 32 KiB. Authenticated requests use Authorization with a Bearer token. No cookies are issued. Authentication is required except where marked public. Examples use fictional data and abbreviated success objects.

Failures have a common shape.

```json
{"success":false,"message":"Invalid ID","code":"VALIDATION_ERROR","errors":[]}
```

Any protected endpoint can return 401 for an invalid session and 403 for a denied role. Disallowed browser origins return 403. Malformed JSON returns 400, excessive size 413, and unsupported media 415. Missing routes give 404. Unexpected errors return 500 without internal details. Unavailable database access returns 503.

## Health and accounts

| Method and path | Access | Example input | Success example | Other errors |
|---|---|---|---|---|
| GET /health | Public | None | 200 `{"status":"ok"}` | Independent of database |
| GET /ready | Public | None | 200 `{"status":"ready"}` | 503 |
| POST /auth/send-otp | Public | `{"phone":"9000000001","role":"customer"}` | 200 `{"local":false}` | 400, 429, 502, 503 |
| POST /auth/verify-otp | Public | `{"phone":"9000000001","otp":"000000","role":"customer"}` | 200 `{"token":"<session>","role":"customer"}` | 400, 401, 403, 429 |
| GET /auth/me | Signed in | None | 200 `{"role":"customer","name":"Example"}` | 401 |
| POST /auth/logout | Signed in | `{}` | 204 empty, invalidates all sessions for this account | 401 |
| GET /users/profile | Signed in | None | 200 `{"phone":"9000000001","role":"customer"}` | 401 |
| PUT /users/profile | Signed in | `{"name":"Example","email":"sample@example.invalid","city":"Raipur"}` | 200 updated profile | 400, 404, 422 |
| GET /users/professionals | Public | `?city=Raipur&profession=Plumbing&page=1&limit=20` | 200 `[{"name":"Example","profession":"Plumbing"}]` | 400 |
| PUT /users/professionals/:id/verification | Admin | `{"verified":true}` | 200 `{"name":"Example","verified":true}` | 400, 404 |
| GET /admin/overview | Admin | None | 200 `{"users":3,"professionals":1,"bookings":1,"byStatus":{"completed":1},"completedValuePaise":17800,"completedWithPaymentFlag":0}` | 403 |

Phones are ten digits beginning with 6–9. The example code is a placeholder. Verification creates a customer or professional if absent. An existing role is preserved. OTPs expire after five minutes, with five verification attempts and a 30-second resend interval. In ten-minute windows, limits apply per route and IP (60) and per phone (five sends or twenty verifications). JWT sessions last 30 days unless revoked.

Profiles also accept an HTTPS profilePicture. Professionals may set profession, integer experience from 0 through 100, and boolean available. Changing profession resets verification. The directory only shows eligible professionals and omits phone and email. A professional must have a profession before approval.

## Catalog

All record IDs are 24 hexadecimal characters. The category route accepts names, numeric identifiers and supported slugs. Examples include 9, plumbers and plumbing. Lists retain JSON array responses. Pagination uses positive page and limit, up to 100 rows per requested page. The catalog is unpaginated by default for existing clients. Paginated catalog responses include X-Total-Count.

| Method and path | Access | Example input | Success example | Other errors |
|---|---|---|---|---|
| GET /services | Public | `?category=9&city=Raipur&pin=492001&minPrice=100&maxPrice=500&rating=4&sort=low&page=1&limit=20` | 200 `[{"_id":"aaaaaaaaaaaaaaaaaaaaaaaa","title":"Tap repair","price":129,"category":"9"}]` | 400 |
| GET /services/search | Public | `?q=tap&available=true` | 200 matching service array | 400 |
| GET /services/:id | Public | /services/aaaaaaaaaaaaaaaaaaaaaaaa | 200 service object | 400, 404 |
| GET /categories | Public | `?city=Raipur` | 200 `[{"id":"9","name":"Plumbers & Sanitation","count":1}]` | 400 |
| GET /categories/:categoryId/services | Public | /categories/plumbers/services | 200 service array | 400 |
| POST /services | Admin | Service example below | 201 created service with _id | 400, 422 |

```json
{"title":"Tap repair","description":"Labour for a leaking tap","category":"plumbers","price":129,"duration":"45 mins","areas":[{"city":"Raipur","pins":["492001"]}],"addons":[{"name":"Spindle","price":149}]}
```

Service prices and input option prices are in rupees with at most two decimals. Returned option prices are pricePaise. Optional image must use HTTPS. Duration defaults to one hour. Multiple search words must all match. Additional aliases include search, pinCode, max and minRating. Sort choices are low, high, rating, popular and recommended. Inactive services are excluded. Explicit available=false lists unavailable active records for discovery only. City and PIN filters require matching configured coverage.

## Bookings

| Method and path | Access | Example input | Success example | Other errors |
|---|---|---|---|---|
| POST /bookings/preview | Customer | `{"service":"aaaaaaaaaaaaaaaaaaaaaaaa","quantity":1,"extras":["Spindle"]}` | 200 `{"totalAmount":327,"pricing":{"totalPaise":32700}}` with tax unset | 400, 404, 422 |
| POST /bookings | Customer | Example below | 201 `{"_id":"bbbbbbbbbbbbbbbbbbbbbbbb","service":"aaaaaaaaaaaaaaaaaaaaaaaa","totalAmount":178,"status":"pending","paymentStatus":"pending"}` | 400, 404, 409, 422 |
| GET /bookings/mybookings | Signed in, own only | `?page=1&limit=10` | 200 `[{"status":"pending","service":{"title":"Tap repair"}}]` | 400 |
| GET /bookings/pro | Professional, admin | `?page=1&limit=10` | 200 assigned rows or all rows for admin | 400, 403 |
| PUT /bookings/:id/assign | Admin | `{"professional":"cccccccccccccccccccccccc"}` | 200 booking with professional and pending status | 400, 409 |
| PUT /bookings/:id/status | Assigned professional or admin | `{"status":"accepted","reason":"Available"}` | 200 updated booking | 400, 404, 409 |
| PUT /bookings/:id/cancel | Owning customer | `{"reason":"Change of plans"}` | 200 `{"status":"cancelled"}` | 400, 404, 409 |

Example booking request in the existing frontend format, with the default fee and no tax configuration

```json
{"service":"aaaaaaaaaaaaaaaaaaaaaaaa","date":"2099-01-10T09:00:00+05:30","timeSlot":"09:00","city":"Raipur","address":"Example building, Example street, 492001","totalAmount":178}
```

A date-only YYYY-MM-DD also works with timeSlot. Start times are 09:00, 11:00 and 14:00 IST. Optional inputs include professional, pin, quantity from 1 through 99 and extras as unique exact option names. A combined duration cannot exceed seven days. Final validation includes areas, availability and conflicts. Preview is an estimate and does not reserve time. A supplied totalAmount is a consistency check. A changed total gives 409.

Send an Idempotency-Key of 1–128 characters per order. A matching retry returns 200 with the existing booking. Reusing a key with a different payload returns 409. Without a key, overlapping active customer/service or professional slots are still constrained.

Allowed transitions are pending to accepted or cancelled, accepted to in_progress or cancelled, and in_progress to completed. Assignment is required for acceptance. Work cannot begin before the appointment. Customers may cancel only future pending or accepted appointments. Terminal records cannot transition. Payment confirmation, refunds, coupons and settlement APIs are absent.
