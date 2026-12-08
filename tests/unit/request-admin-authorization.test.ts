import { beforeEach, describe, expect, it, vi } from 'vitest';

type TestSession = { user: { email: string; emailVerified: boolean; role: string } } | null;

const mocks = vi.hoisted(() => ({
  session: { value: null as TestSession },
  findMany: vi.fn(),
  findUnique: vi.fn(),
  updateMany: vi.fn(),
}));

vi.mock('server-only', () => ({}));
vi.mock('next/headers', () => ({ headers: async () => new Headers() }));
vi.mock('@/lib/auth', () => ({
  auth: { api: { getSession: async () => mocks.session.value } },
}));
vi.mock('@/lib/db', () => ({
  prisma: {
    supportRequest: {
      findMany: mocks.findMany,
      findUnique: mocks.findUnique,
      updateMany: mocks.updateMany,
    },
  },
}));
vi.mock('@/lib/env', () => ({
  env: { NEXT_PUBLIC_APP_URL: 'http://localhost:3000', POLSIA_OWNER_EMAIL: 'owner@example.test' },
}));
vi.mock('@/lib/business/create-support-request', () => ({ createSupportRequest: vi.fn() }));
vi.mock('@/lib/email/send', () => ({ sendEmail: vi.fn() }));

import { GET as getRequests } from '@/app/api/requests/route';
import {
  GET as getRequest,
  PATCH as updateRequest,
} from '@/app/api/requests/[requestId]/route';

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
  status: 'new',
  followUpDueDate: null,
  internalNote: null,
  completedAt: null,
  paymentLinkUrl: null,
  paymentLinkStatus: null,
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
};

function detailRequest(method: 'GET' | 'PATCH') {
  return new Request('http://localhost:3000/api/requests/request-1', {
    method,
    headers: { origin: 'http://localhost:3000' },
    ...(method === 'PATCH' ? { body: JSON.stringify({ status: 'contacted' }) } : {}),
  });
}

beforeEach(() => {
  mocks.session.value = null;
  mocks.findMany.mockReset().mockResolvedValue([]);
  mocks.findUnique.mockReset().mockResolvedValue(requestRow);
  mocks.updateMany.mockReset().mockResolvedValue({ count: 1 });
});

describe('request administration API guards', () => {
  it('returns 401 to anonymous list and detail reads', async () => {
    const list = await getRequests();
    const detail = await getRequest(detailRequest('GET'), {
      params: Promise.resolve({ requestId: 'request-1' }),
    });

    expect(list.status).toBe(401);
    expect(detail.status).toBe(401);
    expect(await detail.json()).toEqual({ error: 'unauthorized' });
    expect(mocks.findMany).not.toHaveBeenCalled();
    expect(mocks.findUnique).not.toHaveBeenCalled();
  });

  it('returns 403 to signed-in non-admins on list, detail, and update routes', async () => {
    mocks.session.value = {
      user: { email: 'owner@example.test', emailVerified: true, role: 'user' },
    };
    const list = await getRequests();
    const detail = await getRequest(detailRequest('GET'), {
      params: Promise.resolve({ requestId: 'request-1' }),
    });
    const update = await updateRequest(detailRequest('PATCH'), {
      params: Promise.resolve({ requestId: 'request-1' }),
    });

    expect(list.status).toBe(403);
    expect(detail.status).toBe(403);
    expect(update.status).toBe(403);
    expect(await detail.json()).toEqual({ error: 'forbidden' });
    expect(mocks.findMany).not.toHaveBeenCalled();
    expect(mocks.findUnique).not.toHaveBeenCalled();
    expect(mocks.updateMany).not.toHaveBeenCalled();
  });

  it('allows the verified owner role on list, detail, and update routes', async () => {
    mocks.session.value = {
      user: { email: 'owner@example.test', emailVerified: true, role: 'user, admin' },
    };
    const list = await getRequests();
    const detail = await getRequest(detailRequest('GET'), {
      params: Promise.resolve({ requestId: 'request-1' }),
    });
    const update = await updateRequest(detailRequest('PATCH'), {
      params: Promise.resolve({ requestId: 'request-1' }),
    });

    expect(list.status).toBe(200);
    expect(detail.status).toBe(200);
    expect(update.status).toBe(200);
    expect(mocks.findMany).toHaveBeenCalledTimes(1);
    expect(mocks.findUnique).toHaveBeenCalledTimes(2);
    expect(mocks.updateMany).toHaveBeenCalledTimes(1);
  });

  it('returns internal notes on the private detail response only', async () => {
    mocks.session.value = {
      user: { email: 'owner@example.test', emailVerified: true, role: 'admin' },
    };
    mocks.findMany.mockResolvedValue([{ ...requestRow, internalNote: 'Owner-only follow-up' }]);
    mocks.findUnique.mockResolvedValue({ ...requestRow, internalNote: 'Owner-only follow-up' });

    const list = await getRequests();
    const detail = await getRequest(detailRequest('GET'), {
      params: Promise.resolve({ requestId: 'request-1' }),
    });
    const detailBody = await detail.json();
    const listBody = await list.json();

    expect(detailBody.internalNote).toBe('Owner-only follow-up');
    expect(JSON.stringify(listBody)).not.toContain('Owner-only follow-up');
  });

  it('returns the saved contact and issue details for the requested id to a verified admin', async () => {
    mocks.session.value = {
      user: { email: 'owner@example.test', emailVerified: true, role: 'admin' },
    };
    const savedDetails =
      'Guide title: Edited Wi-Fi troubleshooting\nGuide URL: https://byteharbor.example.test/wifi-help?source=visitor\nThe connection drops during calls.';
    mocks.findUnique.mockResolvedValue({
      ...requestRow,
      requesterPhone: '+1 415 555 0136',
      requesterType: 'small_business',
      businessName: 'Reed Studio',
      issueDetails: savedDetails,
      stepsTried: 'Restarted the router.\nChecked a second device.',
      device: 'ThinkPad laptop',
      operatingSystem: 'Windows 11',
    });

    const detail = await getRequest(detailRequest('GET'), {
      params: Promise.resolve({ requestId: 'request-1' }),
    });
    const body = await detail.json();

    expect(detail.status).toBe(200);
    expect(mocks.findUnique).toHaveBeenCalledWith({ where: { id: 'request-1' } });
    expect(body).toMatchObject({
      id: 'request-1',
      requesterName: 'Sample Customer',
      requesterEmail: 'customer@example.test',
      requesterPhone: '+1 415 555 0136',
      requesterType: 'small_business',
      businessName: 'Reed Studio',
      issueType: 'network',
      riskLevel: 'routine',
      deviceOrService: 'Home Wi-Fi',
      device: 'ThinkPad laptop',
      operatingSystem: 'Windows 11',
      issueSummary: 'Connection drops during calls',
      issueDetails: savedDetails,
      stepsTried: 'Restarted the router.\nChecked a second device.',
    });
  });

  it('does not allow an unverified account with a stale admin role', async () => {
    mocks.session.value = {
      user: { email: 'owner@example.test', emailVerified: false, role: 'admin' },
    };
    const list = await getRequests();
    const detail = await getRequest(detailRequest('GET'), {
      params: Promise.resolve({ requestId: 'request-1' }),
    });

    expect(list.status).toBe(403);
    expect(detail.status).toBe(403);
    expect(await detail.json()).toEqual({ error: 'forbidden' });
    expect(mocks.findMany).not.toHaveBeenCalled();
    expect(mocks.findUnique).not.toHaveBeenCalled();
  });

  it('denies a verified admin whose email is not the configured owner', async () => {
    mocks.session.value = {
      user: { email: 'another-admin@example.test', emailVerified: true, role: 'admin' },
    };
    const list = await getRequests();
    const detail = await getRequest(detailRequest('GET'), {
      params: Promise.resolve({ requestId: 'request-1' }),
    });
    const update = await updateRequest(detailRequest('PATCH'), {
      params: Promise.resolve({ requestId: 'request-1' }),
    });

    expect(list.status).toBe(403);
    expect(detail.status).toBe(403);
    expect(update.status).toBe(403);
    expect(mocks.findMany).not.toHaveBeenCalled();
    expect(mocks.findUnique).not.toHaveBeenCalled();
    expect(mocks.updateMany).not.toHaveBeenCalled();
  });
});
