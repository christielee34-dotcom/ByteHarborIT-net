// @polsia:user-owned — seeded by polsia/modules/better-auth; restyle freely.

import type { Metadata } from 'next';
import Link from 'next/link';
import { SignUpForm } from '@/components/custom/sign-up-form';
import { ThemeToggle } from '@/components/custom/theme-toggle';
import { safeReturnTo } from '@/lib/business/auth-return-to';

export const metadata: Metadata = {
  title: 'Create an account | ByteHarbor',
  description: 'Create a ByteHarbor account to purchase and keep access to troubleshooting guides.',
  alternates: { canonical: '/signup' },
};

export default async function SignupPage({
  searchParams,
}: {
  searchParams?: Promise<{ returnTo?: string | string[] }>;
}) {
  const rawReturnTo = searchParams ? (await searchParams).returnTo : undefined;
  const returnTo = safeReturnTo(rawReturnTo) ?? undefined;
  const loginHref = returnTo ? '/login?returnTo=' + encodeURIComponent(returnTo) : '/login';
  return (
    <main className="bh-auth-page">
      <Link className="bh-auth-home" href="/">
        ByteHarbor
      </Link>
      <ThemeToggle className="bh-auth-theme-toggle" />
      <div className="bh-auth-layout">
        <section className="bh-auth-intro">
          <p className="bh-request-eyebrow">ByteHarbor account</p>
          <h1>Keep your guide purchases together.</h1>
          <p>Create an account to read guides online and return to your printable copies later.</p>
        </section>
        <section className="bh-auth-panel" aria-labelledby="owner-setup-title">
          <h2 id="owner-setup-title">Create an account</h2>
          <p>Your guide access is tied to this account after a verified payment.</p>
          <SignUpForm returnTo={returnTo} />
          <p className="bh-auth-link">
            Already have an account? <Link href={loginHref}>Sign in</Link>
          </p>
        </section>
      </div>
    </main>
  );
}
