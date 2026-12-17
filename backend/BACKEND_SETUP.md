# Running Dozyo's API

Use the backend directory as the working directory. The service uses CommonJS on Node 20.19 or newer. Testing used Node 24.11.1. There is no compilation step.

## Isolated verification

Use a fresh checkout or a temporary source copy that excludes .env and node_modules. The repository contains legacy tracked dependencies. Do not ship those files. Install the lockfile in a clean build directory.

```sh
npm ci --ignore-scripts
npm test
npm audit
```

The test runner launches its own temporary single-node MongoDB 8.0.12 replica set on loopback. It may download MongoDB on first use. An existing matching executable can be selected with MONGOMS_SYSTEM_BINARY. Tests inject an in-memory delivery function, ignore the project environment file and never require the deployment database or SMS account.

## Local development

1. Create a separate local database on a MongoDB replica set. Transactions are required for professional reservations. Configure MONGO_URI with an explicit database name. Never use a production URI for local work.
2. Copy .env.example to .env only if no local file exists. Keep credentials out of Git. Set JWT_SECRET to an independent randomly generated secret of at least 32 bytes. Without a suitable development secret the process generates an ephemeral key and sessions expire on restart.
3. Set CORS_ORIGINS to comma-separated exact origins without paths or trailing slashes. Configure both OTP_WEBHOOK_URL and OTP_WEBHOOK_TOKEN for a dedicated HTTPS test receiver if interactive OTP testing is needed. Without them, development send-otp returns 503. No terminal code or bypass is available.
4. Run npm run dev for automatic restart or npm start for the normal listener. Development binds to 127.0.0.1 on PORT, default 5000. Development creates indexes automatically. Check GET /api/health and GET /api/ready before sending API traffic. The latter requires a working connection and successful index initialization.
5. Configure the client API base including /api. Local Vite development defaults to http://localhost:5000/api. A deployed static frontend needs its own API URL or reverse proxy.

## Deployment checklist

- Rotate credentials formerly present in the tracked backend environment file. Removing the file from the index leaves historical copies. Use hosting secrets and exclude local environment files from build artifacts.
- Use NODE_ENV=production with an explicit HTTPS CORS allowlist, a stable signing key shared across instances, and both webhook settings. Configure the webhook to accept a bearer-authenticated JSON POST with phone in +91 format and a six-digit otp string. The receiver must respond successfully within ten seconds. Keep codes out of logs.
- Require a TLS-enabled MongoDB replica set with certificate validation, backups and a restricted runtime identity. Allocate up to ten pooled connections per active instance. Reserve additional capacity for monitoring. Check topology, provider timeouts, instance concurrency and the source IP visible to Express on staging before enabling traffic. The application does not trust arbitrary forwarded client headers.
- Review PLATFORM_FEE_PAISE (default 4900) and TAX_BPS. Leaving TAX_BPS empty omits tax for compatibility. Only set it after the applicable rate, base and whole-rupee rounding have been approved. The tests use 500 solely for the displayed regression examples. Confirm service areas, PIN codes, durations, professional verification and availability against real business records before opening bookings.
- Take a snapshot and record existing index definitions. With an authorized migration identity and a verified staging target, run `npm run migrate -- up` followed by `npm run migrate -- verify`. See DATABASE_SCHEMA.md. Resolve conflicts manually. Never reset collections.
- For Vercel select the backend project root and existing vercel.json. server.js exports the Express handler and skips listening on Vercel. For a persistent Node service use npm start and route traffic only after readiness. The process handles SIGINT and SIGTERM. Do not run migrations in serverless requests.
- Check allowed and disallowed origins, public catalog, authenticated reads, assigned booking conflicts and retry behavior with synthetic staging data. Confirm platform secret injection and monitoring. Production deployment was not performed.

## Rollback

Drain writers and restore the previous approved application artifact and its configuration. Retain the new indexes if compatible. Before removing indexes follow DATABASE_SCHEMA.md with all writers stopped. Recheck readiness and session behavior. Keep the rotated secrets and do not reintroduce fallback credentials. Use the approved backup recovery process if a separate data change requires recovery. This release does not rewrite existing records.
