// @polsia:user-owned
import type { Metadata } from 'next';
import { GuideCheckoutReturn } from '@/components/custom/guide-checkout-return';

export const metadata: Metadata = {
  title: 'Confirm your guide purchase | ByteHarbor',
  description: 'Confirm your ByteHarbor troubleshooting guide purchase.',
  robots: { index: false, follow: false },
};

export default async function GuideCheckoutPage({
  searchParams,
}: {
  searchParams?: Promise<{ order_id?: string | string[] }>;
}) {
  const orderId = searchParams ? (await searchParams).order_id : undefined;
  return (
    <main className="bh-wifi-guide bh-guide-access-page">
      <GuideCheckoutReturn orderId={typeof orderId === 'string' ? orderId : null} />
    </main>
  );
}
