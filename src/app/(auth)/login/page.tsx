// @polsia:user-owned — seeded by polsia/modules/better-auth; restyle freely.

import type { Metadata } from 'next';
import Link from 'next/link';
import { SignInForm } from '@/components/custom/sign-in-form';
import { ThemeToggle } from '@/components/custom/theme-toggle';
import { safeReturnTo } from '@/lib/business/auth-return-to';

export const metadata: Metadata = {
  title: 'Sign in | ByteHarbor',
  description: 'Sign in to access your ByteHarbor account and purchased troubleshooting guides.',
  alternates: { canonical: '/login' },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams?: Promise<{ returnTo?: string | string[] }>;
}) {
  const rawReturnTo = searchParams ? (await searchParams).returnTo : undefined;
  const returnTo = safeReturnTo(rawReturnTo) ?? undefined;
  const signupHref = returnTo ? '/signup?returnTo=' + encodeURIComponent(returnTo) : '/signup';
  return (
    <main className="bh-auth-page">
      <Link className="bh-auth-home" href="/">
        ByteHarbor
      </Link>
      <ThemeToggle className="bh-auth-theme-toggle" />
      <div className="bh-auth-layout">
        <section className="bh-auth-intro">
          <p className="bh-request-eyebrow">ByteHarbor account</p>
          <h1>Your guide access, ready when you are.</h1>
          <p>Sign in to read and download the troubleshooting guides you purchased.</p>
        </section>
        <section className="bh-auth-panel" aria-labelledby="owner-login-title">
          <h2 id="owner-login-title">Sign in</h2>
          <p>Use the email address and password for your ByteHarbor account.</p>
          <SignInForm returnTo={returnTo} />
          <p className="bh-auth-link">
            Need an account? <Link href={signupHref}>Create one</Link>
          </p>
        </section>
      </div>
    </main>
  );
}
