# Decisions

One entry per decision. Format: the decision, the alternatives, why this one. This is the interview question bank — if I can't answer an entry, it isn't done.

---

## 2026-12-19 — Stack: Next.js App Router + TypeScript

**Chosen:** Next.js App Router with TypeScript.
**Alternatives:** Vite + React SPA, Remix, Pages Router.
**Why:** Server Components let data fetch happen on the server, which keeps the client bundle small. Route Handlers give API logic a home in the same repo. Vercel deploys it with zero config. TypeScript catches contract mismatches at the DB/API boundary — valuable on a project I have to explain line by line.
**Why not Pages Router:** App Router is the current stable direction and Server Components are a capability Pages Router doesn't have.

---

## 2026-12-19 — Database: PostgreSQL on Neon (free tier) + Prisma

**Chosen:** Neon Postgres, Prisma ORM.
**Alternatives:** Supabase, PlanetScale, raw `pg`.
**Why:** Neon's free tier is serverless Postgres, which matches Vercel's serverless model. Prisma gives schema-as-code and versioned migrations, so DB changes are reviewable like any other diff. Raw `pg` means hand-writing migrations — more control, more room to get it wrong at this stage.
**Why not Supabase:** I don't need its auth or storage; adding a platform I don't need is a decision I can't justify.

---

## 2026-12-19 — Auth: NextAuth (Auth.js), JWT sessions, email + password

**Chosen:** NextAuth with the credentials provider, JWT session strategy.
**Alternatives:** Write my own, Clerk, Supabase Auth.
**Why:** Auth is security-sensitive; a mature library reduces the chance of my own implementation having a vulnerability. NextAuth's JWT strategy works with App Router out of the box. I only need email + password — no OAuth, no magic links — so I'm not paying the complexity cost of a platform I'd only use 10% of.
**Why not roll my own:** bcrypt + session tokens is a few hundred lines and a security review I'm not qualified to give myself.

---

## 2026-12-19 — Payments: Stripe Checkout + webhook, test mode only

**Chosen:** Stripe Checkout (hosted) + a signature-verified webhook, in test mode.
**Alternatives:** Stripe Elements, Paddle, Lemon Squeezy, no payments at all.
**Why:** Hosted Checkout moves card handling off my server — I never touch a card number, which is the correct scope for a portfolio project. The webhook is the piece that proves I understand async payment confirmation: the client redirect after checkout is not proof of payment; the webhook event is.
**Why test mode:** I don't have a registered business entity, so live mode can't be activated. Test mode's code path is identical to live; only the keys differ. Test card `4242 4242 4242 4242` exercises the full flow. Switching to live later is an env-var change plus re-registering the webhook.

---

## 2026-12-19 — Webhook signature verification

**Chosen:** `stripe.webhooks.constructEvent(rawBody, sig, secret)` on the raw request body.
**Why:** The webhook endpoint is publicly reachable. Without signature verification, anyone can POST a fake `checkout.session.completed` and upgrade a user's plan. Verification uses an HMAC over the raw body and the signing secret. The raw body matters — parsing the JSON first and re-serializing changes the bytes and breaks the signature.

---

## 2026-12-19 — Metadata on the subscription, not only the checkout session

**Chosen:** Set `subscription_data.metadata.userId` on the Checkout session, in addition to session-level metadata.
**Why:** Session-level metadata only appears on `checkout.session.completed`. Later events — `customer.subscription.updated`, `customer.subscription.deleted` — carry the Subscription object, whose metadata comes from `subscription_data.metadata`. If userId is only on the session, renewal and cancellation events can't be attributed to a user.

---

## 2026-12-19 — `export const dynamic = "force-dynamic"` on API routes

**Chosen:** Force dynamic rendering on Route Handlers that read runtime env vars.
**Why:** Vercel may try to statically pre-render API routes at build time. A handler that reads the database URL or Stripe keys from the environment at request time will fail or behave differently if pre-rendered. Forcing dynamic makes the timing explicit.

---

## 2026-12-19 — Stripe test mode is the ceiling for this project

**Chosen:** Accept that this project will never take a real payment.
**Why:** Live mode requires a registered business, which I don't have. This is a scope boundary, not a shortcoming — the integration code is the same, and I'll say so plainly in an interview rather than pretend otherwise.