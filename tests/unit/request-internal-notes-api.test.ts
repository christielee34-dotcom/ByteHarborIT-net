import { beforeEach, describe, expect, it, vi } from 'vitest';

type TestSession = { user: { emailVerified: boolean; role: string } } | null;

const mocks = vi.hoisted(() => ({
  session: { value: null as TestSession },
  updateMany: vi.fn(),
  findUnique: vi.fn(),
  createSupportRequest: vi.fn(),
}));

vi.mock('server-only', () => ({}));
vi.mock('next/headers', () => ({ headers: async () => new Headers() }));
vi.mock('@/lib/auth', () => ({
  auth: { api: { getSession: async () => mocks.session.value } },
}));
vi.mock('@/lib/db', () => ({
  prisma: {
    supportRequest: {
      updateMany: mocks.updateMany,
      findUnique: mocks.findUnique,
    },
  },
}));
vi.mock('@/lib/env', () => ({
  env: { NEXT_PUBLIC_APP_URL: 'http://localhost:3000', POLSIA_OWNER_EMAIL: 'owner@example.test' },
}));
vi.mock('@/lib/business/create-support-request', () => ({
  createSupportRequest: mocks.createSupportRequest,
}));
vi.mock('@/lib/email/send', () => ({ sendEmail: vi.fn() }));

import { PUT as saveRequestNote } from '@/app/api/requests/[requestId]/note/route';
import { POST as submitRequest } from '@/app/api/requests/route';

const params = Promise.resolve({ requestId: 'request-1' });

function noteRequest(note: unknown, origin = 'http://localhost:3000') {
  return new Request('http://localhost:3000/api/requests/request-1/note', {
    method: 'PUT',
    headers: { origin, 'content-type': 'application/json' },
    body: JSON.stringify({ note }),
  });
}

beforeEach(() => {
  mocks.session.value = null;
  mocks.updateMany.mockReset().mockResolvedValue({ count: 1 });
  mocks.findUnique.mockReset().mockResolvedValue({ id: 'request-1', internalNote: 'Saved note' });
  mocks.createSupportRequest.mockReset();
});

describe('private request notes API', () => {
  it('returns 401 to anonymous note writes without touching request data', async () => {
    const response = await saveRequestNote(noteRequest('Follow up'), { params });

    expect(response.status).toBe(401);
    expect(mocks.updateMany).not.toHaveBeenCalled();
  });

  it('returns 403 to unverified admins and verified non-admins', async () => {
    mocks.session.value = { user: { emailVerified: false, role: 'admin' } };
    const unverified = await saveRequestNote(noteRequest('Follow up'), { params });

    mocks.session.value = { user: { emailVerified: true, role: 'user' } };
    const nonAdmin = await saveRequestNote(noteRequest('Follow up'), { params });

    expect(unverified.status).toBe(403);
    expect(nonAdmin.status).toBe(403);
    expect(mocks.updateMany).not.toHaveBeenCalled();
  });

  it('rejects cross-origin writes from the verified owner', async () => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };

    const response = await saveRequestNote(
      noteRequest('Follow up', 'https://other.example'),
      { params },
    );

    expect(response.status).toBe(403);
    expect(mocks.updateMany).not.toHaveBeenCalled();
  });

  it('persists the note on the request and returns the saved value', async () => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };
    mocks.findUnique.mockResolvedValueOnce({ id: 'request-1', internalNote: 'Call back next week' });

    const response = await saveRequestNote(noteRequest('Call back next week'), { params });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(mocks.updateMany).toHaveBeenCalledWith({
      where: { id: 'request-1' },
      data: { internalNote: 'Call back next week' },
    });
    expect(mocks.findUnique).toHaveBeenCalledWith({
      where: { id: 'request-1' },
      select: { id: true, internalNote: true },
    });
    expect(body).toEqual({ requestId: 'request-1', note: 'Call back next week' });
  });

  it('keeps internal notes out of public request submission responses', async () => {
    mocks.createSupportRequest.mockResolvedValue({
      kind: 'created',
      request: {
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
        internalNote: 'Owner-only detail',
        createdAt: '2026-01-01T00:00:00.000Z',
        requesterReceipt: 'sent',
        ownerNotification: 'sent',
      },
    });

    const response = await submitRequest(
      new Request('http://localhost:3000/api/requests', {
        method: 'POST',
        headers: { origin: 'http://localhost:3000', 'content-type': 'application/json' },
        body: JSON.stringify({ requesterName: 'Sample Customer', internalNote: 'Owner-only detail' }),
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.internalNote).toBeUndefined();
    expect(JSON.stringify(body)).not.toContain('Owner-only detail');
  });
});
