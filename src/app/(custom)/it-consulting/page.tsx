// @polsia:user-owned
import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'IT Consulting for Individuals and Small Businesses',
  description:
    'Practical IT consulting from ByteHarbor for individuals and small businesses across the U.S., with safe troubleshooting tips and guidance on when hands-on help may fit.',
  alternates: { canonical: '/it-consulting' },
};

const nextSteps = [
  {
    number: '01',
    title: 'Understand what is affected',
    text: 'Notice whether one device, several devices, or a whole network is having trouble.',
  },
  {
    number: '02',
    title: 'Try a safe check',
    text: 'Use reversible steps and the instructions from your provider or device maker.',
  },
  {
    number: '03',
    title: 'Pause when risk is possible',
    text: 'Get guidance before continuing if security, devices, access, or important files may be at risk.',
  },
];

const pauseReasons = [
  {
    title: 'Safe checks did not resolve it',
    text: 'The problem keeps returning or still affects your connection or device after low-risk checks.',
  },
  {
    title: 'A change could create more risk',
    text: 'You see an unexpected security alert or login prompt, hardware looks damaged or overheated, access is at risk, or important files are missing.',
  },
];

export default function ItConsultingPage() {
  return (
    <main className={styles.page}>
      <section className={styles.hero} aria-labelledby="consulting-title">
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>Practical IT consulting · Across the U.S.</p>
          <h1 id="consulting-title">A clearer next step for everyday tech problems.</h1>
          <p className={styles.lede}>
            ByteHarbor offers IT consulting for individuals and small businesses across the U.S.
            Start with safe troubleshooting when it makes sense. If it does not resolve the issue—or
            continuing could risk security, devices, access, or important files—hands-on help may be
            appropriate.
          </p>
          <div className={styles.actions}>
            <Button asChild size="lg" variant="ghost" className={styles.primaryLink}>
              <Link href="/request">Request IT support</Link>
            </Button>
            <Link className={styles.secondaryLink} href="/wifi-help">
              Read the Wi-Fi guide
            </Link>
          </div>
        </div>

        <aside className={styles.nextSteps} aria-label="A practical way to begin">
          <p className={styles.panelLabel}>A practical way to begin</p>
          <ol>
            {nextSteps.map((step) => (
              <li key={step.number}>
                <span className={styles.stepNumber}>{step.number}</span>
                <div>
                  <h2>{step.title}</h2>
                  <p>{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </aside>
      </section>

      <section className={styles.safeStart} aria-labelledby="safe-start-title">
        <div className={styles.sectionHeading}>
          <p className={styles.eyebrow}>Start with what is safe</p>
          <h2 id="safe-start-title">Small checks can clarify the problem.</h2>
          <p>
            For a connection issue, you can check whether one or several devices are affected, look
            at accessible power and cables, and check your provider’s outage information. Follow the
            maker’s restart instructions when needed. Skip factory resets and advanced settings you
            are unsure about.
          </p>
          <Link className={styles.inlineLink} href="/wifi-help">
            See the step-by-step Wi-Fi troubleshooting tips
          </Link>
        </div>
        <div className={styles.safeNote}>
          <p className={styles.panelLabel}>Keep the next step reversible</p>
          <p>
            If a network is managed by your workplace, provider, or another administrator, check
            with them before changing shared settings or equipment.
          </p>
        </div>
      </section>

      <section className={styles.pauseSection} aria-labelledby="pause-title">
        <div className={styles.pauseHeading}>
          <p className={styles.eyebrowLight}>Know when to pause</p>
          <h2 id="pause-title">Some issues deserve careful attention.</h2>
          <p>
            More DIY steps are not always the safest choice. Hands-on help may be appropriate when
            routine checks have not worked or continuing could make the situation harder to resolve.
          </p>
        </div>
        <div className={styles.pauseList}>
          {pauseReasons.map((reason, index) => (
            <article className={styles.pauseItem} key={reason.title}>
              <span className={styles.pauseNumber}>0{index + 1}</span>
              <div>
                <h3>{reason.title}</h3>
                <p>{reason.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.contact} aria-labelledby="contact-title">
        <div>
          <p className={styles.eyebrow}>When you want another set of eyes</p>
          <h2 id="contact-title">Share what is happening and what you have tried.</h2>
          <p>
            Use ByteHarbor’s existing guided support request to describe the issue and ask about a
            sensible next step. Please leave out passwords, sign-in codes, and sensitive files.
          </p>
        </div>
        <Button asChild size="lg" variant="ghost" className={styles.primaryLink}>
          <Link href="/request">Go to the support request</Link>
        </Button>
      </section>
    </main>
  );
}
