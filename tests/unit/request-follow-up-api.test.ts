// @polsia:user-owned
import { beforeEach, describe, expect, it, vi } from 'vitest';

type TestSession = { user: { emailVerified: boolean; role: string } } | null;

const requestRow = {
  id: 'request-1',
  requesterName: 'Sample Customer',
  requesterEmail: 'customer@example.test',
  requesterPhone: null,
  requesterType: 'individual',
  businessName: null,
  issueType: 'network',
  riskLevel: 'routine',
  deviceOrService: 'Home Wi-Fi',
  issueSummary: 'Connection drops during calls',
  issueDetails: 'The wireless connection drops several times during video calls.',
  stepsTried: null,
  internalNote: null,
  followUpDueDate: null as string | null,
  status: 'new',
  createdAt: new Date('2026-11-25T12:00:00.000Z'),
};

const mocks = vi.hoisted(() => ({
  session: { value: null as TestSession },
  findMany: vi.fn(),
  findUnique: vi.fn(),
  updateMany: vi.fn(),
  createSupportRequest: vi.fn(),
}));

vi.mock('server-only', () => ({}));
vi.mock('next/headers', () => ({ headers: async () => new Headers() }));
vi.mock('@/lib/auth', () => ({ auth: { api: { getSession: async () => mocks.session.value } } }));
vi.mock('@/lib/db', () => ({
  prisma: {
    supportRequest: {
      findMany: mocks.findMany,
      findUnique: mocks.findUnique,
      updateMany: mocks.updateMany,
    },
  },
}));
vi.mock('@/lib/business/create-support-request', () => ({
  createSupportRequest: mocks.createSupportRequest,
}));
vi.mock('@/lib/email/send', () => ({ sendEmail: vi.fn() }));
vi.mock('@/lib/env', () => ({
  env: { NEXT_PUBLIC_APP_URL: 'http://localhost:3000', POLSIA_OWNER_EMAIL: 'owner@example.test' },
}));

import { PATCH as updateFollowUp } from '@/app/api/requests/[requestId]/follow-up/route';
import { GET as getRequest } from '@/app/api/requests/[requestId]/route';
import { GET as getRequests, POST as submitRequest } from '@/app/api/requests/route';

const params = Promise.resolve({ requestId: 'request-1' });

function followUpRequest(value: unknown, origin = 'http://localhost:3000') {
  return new Request('http://localhost:3000/api/requests/request-1/follow-up', {
    method: 'PATCH',
    headers: { origin, 'content-type': 'application/json' },
    body: JSON.stringify({ followUpDueDate: value }),
  });
}

beforeEach(() => {
  requestRow.followUpDueDate = null;
  mocks.session.value = null;
  mocks.findMany.mockReset().mockImplementation(async () => [{ ...requestRow }]);
  mocks.findUnique.mockReset().mockImplementation(async () => ({ ...requestRow }));
  mocks.updateMany.mockReset().mockImplementation(async (input: {
    where: { id: string };
    data: { followUpDueDate: string | null };
  }) => {
    if (input.where.id !== requestRow.id) return { count: 0 };
    requestRow.followUpDueDate = input.data.followUpDueDate;
    return { count: 1 };
  });
  mocks.createSupportRequest.mockReset();
});

describe('private support request follow-up API', () => {
  it('requires a verified admin before reading or changing the date', async () => {
    const anonymousWrite = await updateFollowUp(followUpRequest('2026-12-01'), { params });
    const anonymousDetail = await getRequest(new Request('http://localhost:3000'), { params });
    const anonymousQueue = await getRequests();
    expect(anonymousWrite.status).toBe(401);
    expect(anonymousDetail.status).toBe(401);
    expect(anonymousQueue.status).toBe(401);

    mocks.session.value = { user: { emailVerified: false, role: 'admin' } };
    const unverified = await updateFollowUp(followUpRequest('2026-12-01'), { params });
    const unverifiedDetail = await getRequest(new Request('http://localhost:3000'), { params });
    const unverifiedQueue = await getRequests();
    mocks.session.value = { user: { emailVerified: true, role: 'user' } };
    const nonAdmin = await updateFollowUp(followUpRequest('2026-12-01'), { params });
    const nonAdminDetail = await getRequest(new Request('http://localhost:3000'), { params });
    const nonAdminQueue = await getRequests();
    expect(unverified.status).toBe(403);
    expect(nonAdmin.status).toBe(403);
    expect(unverifiedDetail.status).toBe(403);
    expect(unverifiedQueue.status).toBe(403);
    expect(nonAdminDetail.status).toBe(403);
    expect(nonAdminQueue.status).toBe(403);
    expect(mocks.updateMany).not.toHaveBeenCalled();
    expect(mocks.findMany).not.toHaveBeenCalled();
    expect(mocks.findUnique).not.toHaveBeenCalled();
  });

  it('persists set, change, and clear operations and reads the stored value again', async () => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };

    for (const value of ['2026-12-01', '2026-12-03', null]) {
      const response = await updateFollowUp(followUpRequest(value), { params });
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ requestId: 'request-1', followUpDueDate: value });

      const reloaded = await getRequest(new Request('http://localhost:3000'), { params });
      expect(reloaded.status).toBe(200);
      expect((await reloaded.json()).followUpDueDate).toBe(value);
    }

    expect(mocks.updateMany).toHaveBeenNthCalledWith(1, {
      where: { id: 'request-1' },
      data: { followUpDueDate: '2026-12-01' },
    });
    expect(mocks.updateMany).toHaveBeenNthCalledWith(3, {
      where: { id: 'request-1' },
      data: { followUpDueDate: null },
    });
  });

  it('rejects invalid calendar dates before querying the request', async () => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };
    const response = await updateFollowUp(followUpRequest('2026-02-30'), { params });
    expect(response.status).toBe(400);
    expect(mocks.updateMany).not.toHaveBeenCalled();
  });

  it('rejects cross-origin writes and returns 404 for a missing request', async () => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };
    const crossOrigin = await updateFollowUp(
      followUpRequest('2026-12-01', 'https://outside.example'),
      { params },
    );
    const missing = await updateFollowUp(followUpRequest(null), {
      params: Promise.resolve({ requestId: 'missing-request' }),
    });
    expect(crossOrigin.status).toBe(403);
    expect(missing.status).toBe(404);
  });

  it('includes dates in the private queue and keeps them out of customer submissions', async () => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };
    requestRow.followUpDueDate = '2026-12-01';

    const queue = await getRequests();
    expect((await queue.json()).requests[0].followUpDueDate).toBe('2026-12-01');

    mocks.createSupportRequest.mockResolvedValue({
      kind: 'created',
      request: {
        ...requestRow,
        createdAt: requestRow.createdAt.toISOString(),
        requesterReceipt: 'sent',
        ownerNotification: 'sent',
      },
    });
    const submission = await submitRequest(
      new Request('http://localhost:3000/api/requests', {
        method: 'POST',
        headers: { origin: 'http://localhost:3000', 'content-type': 'application/json' },
        body: JSON.stringify({ requesterName: 'Customer' }),
      }),
    );
    const customerResponse = await submission.json();
    expect(submission.status).toBe(201);
    expect(customerResponse.followUpDueDate).toBeUndefined();
    expect(JSON.stringify(customerResponse)).not.toContain('2026-12-01');
  });
});
