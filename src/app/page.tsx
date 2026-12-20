import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16 sm:px-8">
      <header className="mb-12">
        <p className="text-sm text-neutral-500">ledgerdash</p>
      </header>

      <section className="max-w-xl">
        <h1 className="font-display text-xl leading-tight text-neutral-700">
          A small dashboard for tracking plans and accounts.
        </h1>
        <p className="mt-4 text-base text-neutral-500">
          Sign in, pick a plan, and see your account. Built with Next.js,
          Postgres, and CamPay.
        </p>
        <div className="mt-8 flex items-center gap-4">
          <Link
            href="/login"
            className="inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-semibold text-neutral-50 transition-colors duration-150 ease-[cubic-bezier(0.2,0,0,1)] hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="text-sm text-neutral-500 underline-offset-4 hover:text-neutral-700 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Create an account
          </Link>
        </div>
      </section>
    </main>
  );
}