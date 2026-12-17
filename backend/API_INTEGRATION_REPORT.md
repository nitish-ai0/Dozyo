# Frontend integration

The React application builds the base from VITE_API_URL, falling back to http://localhost:5000/api during development and /api in production. A separate Vercel backend must be selected explicitly or routed through the frontend host. The backend project uses server.js. The frontend catch-all alone serves HTML. No frontend files were edited for this backend audit.

| Frontend feature | Endpoint | Status | Gap and required integration |
|---|---|---|---|
| Phone sign-in | POST /api/auth/send-otp and /verify-otp | Compatible in isolated tests | Configure a sandbox webhook and HTTPS origin. Terminal code logging was removed. |
| Profile | GET and PUT /api/users/profile | Compatible | Client uses phone, email and name. Bearer token remains required. |
| Logout | POST /api/auth/logout | API available | Current sign-out only clears browser storage. Call logout before clearing a valid token to revoke other sessions. |
| Catalog | GET /api/services | Compatible array | The live API uses Mongo IDs. Do not submit local short preview IDs. Catalog-wide fetch still needed until client pagination is wired. |
| Search and category | GET /api/services/search and /api/categories | Available | Client filters locally. Forward city, PIN, filters and page when moving to API-backed search. |
| Estimate | POST /api/bookings/preview | Available | Client calculates a ₹49 fee on live services and uses a separate preview dataset. Consume server pricing and display approved taxes before changing fee or tax settings. |
| Cart | Browser storage only | No server cart | Keep preview lines separate. Add server synchronization only after an ownership and merge contract exists. |
| Checkout | POST /api/bookings | Compatible single-service payload | Existing client combines name, phone and PIN in address. Send a separate pin and stable Idempotency-Key. API supports options and quantity for one service. Client restricts live orders to quantity one. |
| History | GET /api/bookings/mybookings | Compatible | Add cancellation UI using PUT /api/bookings/:id/cancel. |
| Professional dashboard | GET /api/bookings/pro and PUT /api/bookings/:id/status | Backend tested | Existing dashboard still uses local sample requests, availability and earnings. Connect live assignments and profile availability before enabling operational use. |
| Admin dashboard | GET /api/admin/overview and PUT verification and assignment routes | Partial | Dashboard remains sample data. Use counts and completed value only. There is no verified income or payout ledger. |
| Payments | No gateway route | Missing | Do not show paid status from the client. A gateway, verified events, reconciliation and refund policies are required. |

The frontend uses Bearer tokens in session storage. No cookies or credentialed CORS are necessary. The account role comes from the database. Service creation is restricted to administrators because the existing model has no ownership or publication workflow for professional-submitted listings. The current React frontend has no active professional service-create call.
