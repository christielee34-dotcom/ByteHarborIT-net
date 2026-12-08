// @polsia:user-owned
import type { SupportRequest } from '@/lib/contracts/support-request';

export async function persistSupportRequestStatus<T extends SupportRequest>(
  current: T,
  status: SupportRequest['status'],
  save: (requestId: string, status: SupportRequest['status']) => Promise<T>,
): Promise<T> {
  const persisted = await save(current.id, status);
  if (persisted.id !== current.id || persisted.status !== status) {
    throw new Error('The request status was not saved.');
  }
  return persisted;
}
