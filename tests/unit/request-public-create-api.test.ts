import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(async () => null),
  create: vi.fn(async ({ data }: { data: Record<string, unknown> }) => ({
    ...data,
    id: 'request-1',
    requesterPhone: data.requesterPhone ?? null,
    businessName: data.businessName ?? null,
    stepsTried: data.stepsTried ?? null,
    internalNote: null,
    followUpDueDate: null,
    status: 'new',
    createdAt: new Date('2026-12-01T12:00:00.000Z'),
  })),
  sendEmail: vi.fn(async () => ({ id: 'email-1' })),
  createCheckoutSession: vi.fn(),
}));

vi.mock('server-only', () => ({}));
vi.mock('next/headers', () => ({ headers: async () => new Headers() }));
vi.mock('@/lib/auth', () => ({ auth: { api: { getSession: mocks.getSession } } }));
vi.mock('@/lib/db', () => ({ prisma: { supportRequest: { create: mocks.create } } }));
vi.mock('@/lib/email/send', () => ({ sendEmail: mocks.sendEmail }));
vi.mock('@/lib/stripe-billing/client', () => ({ createCheckoutSession: mocks.createCheckoutSession }));
vi.mock('@/lib/env', () => ({ env: { POLSIA_OWNER_EMAIL: undefined } }));

import { POST } from '@/app/api/requests/route';

const validSubmission = {
  requesterName: 'Taylor Reed',
  requesterEmail: 'taylor@example.test',
  requesterPhone: '',
  requesterType: 'individual',
  businessName: '',
  issueType: 'device',
  riskLevel: 'routine',
  deviceOrService: 'Home Wi-Fi',
  device: 'Laptop',
  operatingSystem: 'Windows 11',
  issueSummary: 'Laptop cannot connect to Wi-Fi',
  issueDetails: 'The laptop disconnects whenever a video call starts.',
  stepsTried: '',
};

function createRequest(body: unknown) {
  return new Request('http://localhost:3000/api/requests', {
    method: 'POST',
    headers: { origin: 'http://localhost:3000', 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  mocks.getSession.mockClear();
  mocks.create.mockClear();
  mocks.sendEmail.mockClear();
  mocks.createCheckoutSession.mockClear();
});

describe('public support request creation', () => {
  it('accepts a signed-out request without starting a payment session', async () => {
    const response = await POST(createRequest(validSubmission));
    const result = await response.json();

    expect(response.status).toBe(201);
    expect(result).toMatchObject({
      device: 'Laptop',
      operatingSystem: 'Windows 11',
      requesterReceipt: 'sent',
    });
    expect(mocks.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ device: 'Laptop', operatingSystem: 'Windows 11' }),
    });
    expect(mocks.getSession).not.toHaveBeenCalled();
    expect(mocks.createCheckoutSession).not.toHaveBeenCalled();
  });

  it('rejects missing device details before persistence', async () => {
    const legacySubmission = Object.fromEntries(
      Object.entries(validSubmission).filter(
        ([field]) => field !== 'device' && field !== 'operatingSystem',
      ),
    );
    const response = await POST(createRequest(legacySubmission));

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      errors: {
        device: expect.any(String),
        operatingSystem: expect.any(String),
      },
    });
    expect(mocks.create).not.toHaveBeenCalled();
  });
});
