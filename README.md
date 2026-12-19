# ledgerdash

A small full-stack SaaS dashboard with email/password authentication, two subscription plans via CamPay Mobile Money (sandbox), and a per-user dashboard displaying plan and account data.

**Status:** in development

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- PostgreSQL (Neon)
- Prisma ORM
- NextAuth (Auth.js) with JWT sessions
- Stripe Checkout and webhooks (test mode only)
- Vercel

## Running locally

1. Clone and install dependencies:

   ```bash
   git clone https://github.com/lesley237/ledgerdash.git
   cd ledgerdash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in the required environment variables:

   ```bash
   cp .env.example .env.local
   ```

3. Run database migrations:

   ```bash
   npx prisma migrate dev
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000`.

5. Forward Stripe webhooks locally in a separate terminal:

   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```

   Use Stripe's test card `4242 4242 4242 4242` with any future expiry date and any CVC.

## Documentation

- [`DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md): typography, color tokens, spacing, and motion rules
- [`DECISIONS.md`](./DECISIONS.md): architecture choices, alternatives considered, and trade-offs

## License

MIT
