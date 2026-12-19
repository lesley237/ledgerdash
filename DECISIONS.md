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

## Payments: CamPay Collect API (Demo Environment)

* **Decision:** Use CamPay Collect API with webhooks for MTN Mobile Money and Orange Money, running in the `DEV` environment (`https://demo.campay.net`).

* **Alternatives:** Stripe (unavailable in Cameroon), Flutterwave (Cameroon absent from self-registration country list), CamerPay (different signature format and fewer community references).

* **Rationale:** Neither Stripe nor Flutterwave supports self-registration from Cameroon. CamPay is a local provider supporting MTN Mobile Money and Orange Money with an immediate sandbox environment, documented test numbers (MTN `237677777777`, Orange `237699999999`), and webhook support.

* **Scope boundary:** The demo environment caps amounts at 25 XAF and moves no real funds. The integration code path is identical to production; switching to live later only requires updating the base URL and environment keys.

## Webhook Verification: JWT Signature + API Verification

* **Decision:** Verify the JWT signature on incoming CamPay webhook callbacks using the App Webhook Key, then query CamPay's transaction status endpoint to confirm the `status` and `amount` before updating a user's plan.

* **Rationale:** Verifying the JWT signature confirms that the callback originated from CamPay. Following up with a server-side status check adds a second layer of defense to ensure the payment actually succeeded and the amount matches the expected plan price.

* **Why not rely on the callback payload alone:** A valid signature proves origin, not freshness. A callback payload could be replayed or contain stale state; calling the API confirms the transaction's current status.

## Force Dynamic Rendering on API Routes

* **Decision:** Export `export const dynamic = "force-dynamic"` on Route Handlers that read runtime environment variables.

* **Rationale:** Next.js and Vercel may attempt to statically evaluate API routes at build time. Handlers that depend on database connections or payment provider keys at request time will fail or behave unpredictably if pre-rendered. Forcing dynamic rendering makes the execution timing explicit.
