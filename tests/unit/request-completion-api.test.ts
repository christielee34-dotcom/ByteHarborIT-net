// @polsia:user-owned
import { beforeEach, describe, expect, it, vi } from 'vitest';

type Session = { user: { email: string; emailVerified: boolean; role: string } } | null;

const mocks = vi.hoisted(() => ({
  session: { value: null as Session },
  findUnique: vi.fn(),
  updateMany: vi.fn(),
  createCheckoutSession: vi.fn(),
}));

vi.mock('server-only', () => ({}));
vi.mock('next/headers', () => ({ headers: async () => new Headers() }));
vi.mock('@/lib/auth', () => ({ auth: { api: { getSession: async () => mocks.session.value } } }));
vi.mock('@/lib/db', () => ({
  prisma: { supportRequest: { findUnique: mocks.findUnique, updateMany: mocks.updateMany } },
}));
vi.mock('@/lib/env', () => ({
  env: { NEXT_PUBLIC_APP_URL: 'http://localhost:3000', POLSIA_OWNER_EMAIL: 'owner@example.test' },
}));
vi.mock('@/lib/stripe-billing/client', () => ({
  createCheckoutSession: mocks.createCheckoutSession,
  StripeBillingConfigurationError: class extends Error {},
  StripeBillingNotEnabledError: class extends Error {},
  StripeBillingOnboardingError: class extends Error {},
}));

import { POST } from '@/app/api/requests/[requestId]/complete/route';

const storedRequest = {
  id: 'request-1',
  requesterName: 'Sample Customer',
  requesterEmail: 'customer@example.test',
  requesterPhone: null,
  requesterType: 'individual',
  businessName: null,
  issueType: 'network',
  riskLevel: 'routine',
  deviceOrService: 'Home Wi-Fi',
  device: 'Laptop',
  operatingSystem: 'Windows 11',
  issueSummary: 'Connection drops during calls',
  issueDetails: 'The wireless connection drops several times during video calls.',
  stepsTried: null,
  internalNote: null,
  followUpDueDate: null,
  status: 'new' as 'new' | 'contacted' | 'completed',
  completedAt: null as Date | null,
  paymentLinkStatus: null as 'creating' | 'ready' | 'unknown' | null,
  paymentLinkUrl: null as string | null,
  stripeCheckoutSessionId: null as string | null,
  createdAt: new Date('2026-11-25T12:00:00.000Z'),
};

const params = Promise.resolve({ requestId: 'request-1' });

function completionRequest() {
  return new Request('http://localhost:3000/api/requests/request-1/complete', {
    method: 'POST',
    headers: { origin: 'http://localhost:3000', 'content-type': 'application/json' },
    body: JSON.stringify({}),
  });
}

beforeEach(() => {
  storedRequest.status = 'new';
  storedRequest.completedAt = null;
  storedRequest.paymentLinkStatus = null;
  storedRequest.paymentLinkUrl = null;
  storedRequest.stripeCheckoutSessionId = null;
  mocks.session.value = { user: { email: 'owner@example.test', emailVerified: true, role: 'admin' } };
  mocks.findUnique.mockReset().mockImplementation(async () => ({ ...storedRequest }));
  mocks.updateMany.mockReset().mockImplementation(async (input: {
    where: Record<string, unknown>;
    data: Record<string, unknown>;
  }) => {
    if (input.where.id !== storedRequest.id) return { count: 0 };
    const statusFilter = input.where.status;
    if (typeof statusFilter === 'string' && storedRequest.status !== statusFilter) {
      return { count: 0 };
    }
    if (typeof statusFilter === 'object' && statusFilter !== null) {
      const filter = statusFilter as { in?: string[]; not?: string };
      if (filter.in && !filter.in.includes(storedRequest.status)) return { count: 0 };
      if (filter.not && filter.not === storedRequest.status) return { count: 0 };
    }
    if ('paymentLinkStatus' in input.where && input.where.paymentLinkStatus !== storedRequest.paymentLinkStatus) {
      return { count: 0 };
    }
    if ('paymentLinkUrl' in input.where && input.where.paymentLinkUrl !== storedRequest.paymentLinkUrl) {
      return { count: 0 };
    }
    Object.assign(storedRequest, input.data);
    return { count: 1 };
  });
  mocks.createCheckoutSession.mockReset().mockResolvedValue({
    id: 1,
    stripeSessionId: 'cs_test_request',
    url: 'https://checkout.example.test/cs_test_request',
    totalAmountUsd: 20,
    companyReceives: 19,
    platformFee: 1,
    recurring: false,
  });
});

describe('consultation completion API', () => {
  it('marks completion before creating a fixed $20 one-time hosted checkout and reuses it', async () => {
    const first = await POST(completionRequest(), { params });
    const firstBody = await first.json();

    expect(first.status).toBe(200);
    expect(firstBody).toMatchObject({
      status: 'completed',
      paymentLinkStatus: 'ready',
      paymentLinkUrl: 'https://checkout.example.test/cs_test_request',
    });
    expect(storedRequest.completedAt).toBeInstanceOf(Date);
    expect(mocks.createCheckoutSession).toHaveBeenCalledTimes(1);
    expect(mocks.createCheckoutSession).toHaveBeenCalledWith(
      expect.objectContaining({
        amountUsd: 20,
        customerEmail: 'customer@example.test',
        clientReferenceId: 'request-1',
      }),
    );
    expect(mocks.createCheckoutSession.mock.calls[0]?.[0]).not.toHaveProperty('recurring');

    const retry = await POST(completionRequest(), { params });

    expect(retry.status).toBe(200);
    expect((await retry.json()).paymentLinkUrl).toBe(firstBody.paymentLinkUrl);
    expect(mocks.createCheckoutSession).toHaveBeenCalledTimes(1);
  });

  it('denies anonymous and non-owner requests before accessing request data or billing', async () => {
    mocks.session.value = null;
    const anonymous = await POST(completionRequest(), { params });
    mocks.session.value = {
      user: { email: 'another-admin@example.test', emailVerified: true, role: 'admin' },
    };
    const nonOwner = await POST(completionRequest(), { params });

    expect(anonymous.status).toBe(401);
    expect(nonOwner.status).toBe(403);
    expect(mocks.findUnique).not.toHaveBeenCalled();
    expect(mocks.createCheckoutSession).not.toHaveBeenCalled();
  });
});
