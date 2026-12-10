// @polsia:user-owned
import type { Metadata } from 'next';
import { RequestForm } from '@/components/custom/request-form';

export const metadata: Metadata = {
  title: 'Request IT help',
  description:
    'Share an unresolved or risky technology issue with ByteHarbor through one guided, account-free request form.',
  alternates: { canonical: '/request' },
};

export default function RequestPage() {
  return (
    <main className="bh-request-page">
      <div className="bh-request-layout">
        <section className="bh-request-intro" aria-labelledby="request-title">
          <p className="bh-request-eyebrow">Guided IT request</p>
          <h1 id="request-title">Tell us where technology is getting in the way.</h1>
          <p className="bh-request-lede">
            ByteHarbor helps people and small businesses across the U.S. with technology issues that
            remain unresolved or may put devices, access, or important files at risk.
          </p>
          <ol className="bh-request-promises">
            <li>
              <span>01</span> Describe the issue and what you have tried.
            </li>
            <li>
              <span>02</span> Add a safe way to reach you.
            </li>
            <li>
              <span>03</span> Submit without creating an account.
            </li>
          </ol>
          <p className="bh-request-safety">
            Please do not include passwords, sign-in codes, payment details, or sensitive files.
          </p>
        </section>
        <RequestForm />
      </div>
    </main>
  );
}
