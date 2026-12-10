// @polsia:user-owned
import type { Metadata } from 'next';
import { RequestDetail } from '@/components/custom/request-detail';

export const metadata: Metadata = {
  title: 'Request details',
  description: 'Review a submitted IT support request in the private owner queue.',
};

export default async function AdminRequestDetailPage({
  params,
}: {
  params: Promise<{ requestId: string }>;
}) {
  const { requestId } = await params;
  return <RequestDetail requestId={requestId} />;
}
