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

## Stripe Checkout + Webhooks (Test Mode)

* **Decision:** Use hosted Stripe Checkout alongside a signature-verified webhook handler, scoped to test mode.
* **Alternatives:** Stripe Elements, Paddle, Lemon Squeezy.
* **Rationale:** Hosted Checkout keeps raw card handling completely off the application server. Subscription fulfillment is driven by webhook events rather than the client redirect, because a redirect is not proof of payment.
* **Scope boundary:** The project operates exclusively in Stripe test mode, as live mode requires a registered business entity. The integration code path is identical to production; transitioning to live payments only requires swapping environment keys and re-registering the webhook endpoint. Test card `4242 4242 4242 4242` exercises the full flow.

## Webhook Signature Verification on Raw Body

* **Decision:** Verify incoming Stripe events with `stripe.webhooks.constructEvent(rawBody, sig, secret)` using the raw request body.
* **Rationale:** Because the webhook endpoint is publicly reachable, unverified requests could spoof `checkout.session.completed` payloads and fraudulently upgrade an account. HMAC verification against the signing secret prevents tampering. Reading the raw body is required because parsing and re-serializing JSON alters byte formatting and invalidates the signature.

## Subscription-Level Metadata

* **Decision:** Set `subscription_data.metadata.userId` on the Checkout session in addition to session-level metadata.
* **Rationale:** Session-level metadata is only attached to `checkout.session.completed`. Subsequent lifecycle events (`customer.subscription.updated`, `customer.subscription.deleted`) deliver the Subscription object, which inherits metadata from `subscription_data.metadata`. Setting `userId` there ensures renewals and cancellations can always be mapped back to the correct user.

## Force Dynamic Rendering on API Routes

* **Decision:** Export `export const dynamic = "force-dynamic"` on Route Handlers that read runtime environment variables.
* **Rationale:** Next.js and Vercel may attempt to statically evaluate API routes at build time. Handlers that depend on database connections or Stripe keys at request time will fail or behave unpredictably if pre-rendered. Forcing dynamic rendering makes the execution timing explicit.
