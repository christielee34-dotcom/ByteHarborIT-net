// @polsia:user-owned
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type TestSession = { user: { email: string; emailVerified: boolean; role: string } } | null;

const mocks = vi.hoisted(() => ({
  session: { value: null as TestSession },
  findUnique: vi.fn(),
  updateMany: vi.fn(),
}));

vi.mock('server-only', () => ({}));
vi.mock('next/headers', () => ({ headers: async () => new Headers() }));
vi.mock('@/lib/auth', () => ({
  auth: { api: { getSession: async () => mocks.session.value } },
}));
vi.mock('@/lib/db', () => ({
  prisma: { supportRequest: { findUnique: mocks.findUnique, updateMany: mocks.updateMany } },
}));
vi.mock('@/lib/env', () => ({ env: { POLSIA_OWNER_EMAIL: 'owner@example.test' } }));

import { GET, PATCH } from '@/app/api/requests/[requestId]/route';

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
  followUpDueDate: null,
  status: 'new',
  completedAt: null,
  paymentLinkUrl: null,
  paymentLinkStatus: null,
  createdAt: new Date('2026-11-25T12:00:00.000Z'),
};

const params = Promise.resolve({ requestId: 'request-1' });

function statusRequest(status: unknown, origin = 'http://localhost:3000') {
  return new Request('http://localhost:3000/api/requests/request-1', {
    method: 'PATCH',
    headers: { origin, 'content-type': 'application/json' },
    body: JSON.stringify({ status }),
  });
}

beforeEach(() => {
  mocks.session.value = null;
  requestRow.status = 'new';
  mocks.findUnique.mockReset().mockImplementation(async () => ({ ...requestRow }));
  mocks.updateMany.mockReset().mockImplementation(async (input: {
    where: { id: string; status: { not: string } };
    data: { status: 'new' | 'contacted' };
  }) => {
    if (input.where.id !== requestRow.id || requestRow.status === input.where.status.not) {
      return { count: 0 };
    }
    requestRow.status = input.data.status;
    return { count: 1 };
  });
});

afterEach(() => vi.restoreAllMocks());

describe('private support request status API', () => {
  it('allows only a verified admin to change status', async () => {
    const anonymous = await PATCH(statusRequest('contacted'), { params });
    mocks.session.value = { user: { email: 'owner@example.test', emailVerified: false, role: 'admin' } };
    const unverified = await PATCH(statusRequest('contacted'), { params });
    mocks.session.value = { user: { email: 'owner@example.test', emailVerified: true, role: 'user' } };
    const nonAdmin = await PATCH(statusRequest('contacted'), { params });

    expect(anonymous.status).toBe(401);
    expect(unverified.status).toBe(403);
    expect(nonAdmin.status).toBe(403);
    expect(mocks.updateMany).not.toHaveBeenCalled();
    expect(mocks.findUnique).not.toHaveBeenCalled();
  });

  it('persists both allowed statuses and returns the saved value on detail reads', async () => {
    mocks.session.value = { user: { email: 'owner@example.test', emailVerified: true, role: 'admin' } };

    for (const status of ['contacted', 'new'] as const) {
      const updated = await PATCH(statusRequest(status), { params });
      expect(updated.status).toBe(200);
      expect((await updated.json()).status).toBe(status);

      const detail = await GET(new Request('http://localhost:3000'), { params });
      expect(detail.status).toBe(200);
      expect((await detail.json()).status).toBe(status);
    }

    expect(mocks.updateMany).toHaveBeenNthCalledWith(1, {
      where: { id: 'request-1', status: { not: 'completed' } },
      data: { status: 'contacted' },
    });
    expect(mocks.updateMany).toHaveBeenNthCalledWith(2, {
      where: { id: 'request-1', status: { not: 'completed' } },
      data: { status: 'new' },
    });
  });

  it('rejects unsupported status values and cross-origin writes without writing', async () => {
    mocks.session.value = { user: { email: 'owner@example.test', emailVerified: true, role: 'admin' } };
    const unsupported = await PATCH(statusRequest('pending'), { params });
    const crossOrigin = await PATCH(statusRequest('new', 'https://outside.example'), { params });

    expect(unsupported.status).toBe(400);
    expect(crossOrigin.status).toBe(403);
    expect(mocks.updateMany).not.toHaveBeenCalled();
  });

  it('returns 404 when the requested record is missing', async () => {
    mocks.session.value = { user: { email: 'owner@example.test', emailVerified: true, role: 'admin' } };
    mocks.updateMany.mockResolvedValue({ count: 0 });
    mocks.findUnique.mockResolvedValue(null);

    const response = await PATCH(statusRequest('contacted'), {
      params: Promise.resolve({ requestId: 'missing-request' }),
    });

    expect(response.status).toBe(404);
    expect(mocks.updateMany).toHaveBeenCalledWith({
      where: { id: 'missing-request', status: { not: 'completed' } },
      data: { status: 'contacted' },
    });
    expect(mocks.findUnique).toHaveBeenCalledWith({ where: { id: 'missing-request' } });
  });

  it('keeps the stored status unchanged when the write fails', async () => {
    mocks.session.value = { user: { email: 'owner@example.test', emailVerified: true, role: 'admin' } };
    vi.spyOn(console, 'error').mockImplementation(() => {});
    mocks.updateMany.mockRejectedValue(new Error('Database unavailable'));

    const response = await PATCH(statusRequest('contacted'), { params });

    expect(response.status).toBe(500);
    expect(requestRow.status).toBe('new');
    expect(mocks.findUnique).not.toHaveBeenCalled();
  });
});
