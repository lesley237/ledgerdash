# Architecture Decisions

Key technical choices made for `ledgerdash`, including alternatives considered and the rationale behind each.

## Next.js App Router + TypeScript

* **Decision:** Use Next.js (App Router) with TypeScript.

* **Alternatives:** Vite + React SPA, Remix, Next.js Pages Router.

* **Rationale:** Server Components allow data fetching on the server while keeping the client bundle minimal. Route Handlers colocate API endpoints within the same repository, and Vercel supports deployment with zero configuration. TypeScript catches contract mismatches across the database and API boundaries.

* **Why not Pages Router:** App Router is the current stable direction in Next.js and provides native Server Component support that Pages Router lacks.

## PostgreSQL (Neon) + Prisma ORM

* **Decision:** Use Neon PostgreSQL with Prisma ORM.

* **Alternatives:** Supabase, PlanetScale, raw `pg`.

* **Rationale:** Neon provides serverless PostgreSQL that pairs well with Vercel's serverless runtime. Prisma offers schema-as-code and versioned migrations, making database changes easy to review in pull requests. Raw `pg` would require managing SQL migrations manually with higher risk of drift.

* **Why not Supabase:** The project does not need Supabase's bundled auth or storage services, so introducing a broader platform adds unnecessary surface area.

## NextAuth (Auth.js) with JWT Sessions

* **Decision:** Use NextAuth (credentials provider) with a JWT session strategy for email and password authentication.

* **Alternatives:** Custom authentication, Clerk, Supabase Auth.

* **Rationale:** Authentication is security-sensitive; relying on a maintained library reduces the risk of subtle implementation bugs. The JWT strategy integrates cleanly with the App Router. Because the app only requires email and password login (no OAuth or magic links), managed auth providers would add unnecessary complexity and external dependency.

## Payments: Flutterwave Inline + Webhooks (Test Mode)

* **Decision:** Use Flutterwave Inline (client-side checkout) paired with a webhook endpoint that verifies the `verif-hash` header and confirms the transaction server-side.

* **Alternatives:** Stripe (unavailable in Cameroon), Paystack (no Cameroon support), mocked payment flow.

* **Rationale:** Stripe does not list Cameroon among its supported merchant countries, making it impossible to open a Cameroon-registered merchant account. Flutterwave publishes Cameroon onboarding requirements, supports XAF collection, and provides a test environment out of the box.

* **Scope boundary:** The project runs exclusively in test mode because live activation requires a registered business entity. Test mode simulates payments using test cards and mock accounts without moving real funds. The integration code path is identical to production; switching to live later only requires updating environment keys.

## Webhook Verification: `verif-hash` Header + Transaction Verify Endpoint

* **Decision:** Validate the incoming `verif-hash` header against `FLW_WEBHOOK_HASH`, then call Flutterwave's transaction verify endpoint to confirm the `amount` and `currency` before updating a user's plan.

* **Rationale:** Flutterwave's `verif-hash` is a static secret echoed in the request header; it proves the sender knows the secret, not that the payload itself is untampered. If the hash ever leaks, a forged request could pass the header check. Performing a server-side verify call and comparing `amount` and `currency` against expected records prevents spoofing and underpayment upgrades.

* **Why not rely on the header alone:** The header provides no integrity guarantee over the request body or payment amount.

## Force Dynamic Rendering on API Routes

* **Decision:** Export `export const dynamic = "force-dynamic"` on Route Handlers that read runtime environment variables.

* **Rationale:** Next.js and Vercel may attempt to statically evaluate API routes at build time. Handlers that depend on database connections or payment provider keys at request time will fail or behave unpredictably if pre-rendered. Forcing dynamic rendering makes the execution timing explicit.
