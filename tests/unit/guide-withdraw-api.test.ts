import { beforeEach, describe, expect, it, vi } from 'vitest';

type TestSession = { user: { emailVerified: boolean; role: string } } | null;

const mocks = vi.hoisted(() => ({
  session: { value: null as TestSession },
  findUnique: vi.fn(),
  updateMany: vi.fn(),
  findMany: vi.fn(),
}));

vi.mock('server-only', () => ({}));
vi.mock('next/headers', () => ({ headers: async () => new Headers() }));
vi.mock('@/lib/env', () => ({ env: { NEXT_PUBLIC_APP_URL: 'http://localhost:3000' } }));
vi.mock('@/lib/auth', () => ({
  auth: { api: { getSession: async () => mocks.session.value } },
}));
vi.mock('@/lib/db', () => ({
  prisma: {
    publishedGuide: {
      findUnique: mocks.findUnique,
      updateMany: mocks.updateMany,
      findMany: mocks.findMany,
    },
  },
}));

import { POST as withdrawGuide } from '@/app/api/admin/published-guides/[id]/withdraw/route';
import { GET as getAdminGuides } from '@/app/api/admin/published-guides/route';

const guide = {
  id: 'guide-1',
  slug: 'router-connection-checks',
  title: 'Router connection checks',
  description: 'Careful checks for a home router.',
  audience: 'Home users',
  body: 'Check the modem lights.\nRestart the router.',
  sources: [{ label: 'Router support', url: 'https://support.example.test/router' }],
  isPublished: true,
  publishedAt: new Date('2026-11-25T10:00:00.000Z'),
  updatedAt: new Date('2026-11-25T10:00:00.000Z'),
};

function request(origin = 'http://localhost:3000') {
  return new Request('http://localhost:3000/api/admin/published-guides/guide-1/withdraw', {
    method: 'POST',
    headers: { origin },
  });
}

function context(id = guide.id) {
  return { params: Promise.resolve({ id }) };
}

beforeEach(() => {
  mocks.session.value = null;
  mocks.findUnique.mockReset().mockResolvedValue(guide);
  mocks.updateMany.mockReset().mockResolvedValue({ count: 1 });
  mocks.findMany.mockReset().mockResolvedValue([guide, { ...guide, id: 'guide-2', isPublished: false }]);
});

describe('withdraw published guide API', () => {
  it('returns 401 to anonymous owners without looking up or changing a guide', async () => {
    const response = await withdrawGuide(request(), context());

    expect(response.status).toBe(401);
    expect(mocks.findUnique).not.toHaveBeenCalled();
    expect(mocks.updateMany).not.toHaveBeenCalled();
  });

  it.each([
    ['unverified admin', { emailVerified: false, role: 'admin' }],
    ['verified non-admin', { emailVerified: true, role: 'user' }],
  ])('returns 403 to a %s without changing a guide', async (_label, user) => {
    mocks.session.value = { user };
    const response = await withdrawGuide(request(), context());

    expect(response.status).toBe(403);
    expect(mocks.findUnique).not.toHaveBeenCalled();
    expect(mocks.updateMany).not.toHaveBeenCalled();
  });

  it('rejects a bad origin before reading or changing a guide', async () => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };
    const response = await withdrawGuide(request('https://attacker.example.test'), context());

    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toEqual({ error: 'forbidden_origin' });
    expect(mocks.findUnique).not.toHaveBeenCalled();
    expect(mocks.updateMany).not.toHaveBeenCalled();
  });

  it('returns 404 for a missing guide without changing any record', async () => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };
    mocks.findUnique.mockResolvedValue(null);

    const response = await withdrawGuide(request(), context('missing'));

    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toEqual({ error: 'not_found' });
    expect(mocks.updateMany).not.toHaveBeenCalled();
  });

  it('soft withdraws the guide and preserves its identifying and content fields', async () => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };

    const response = await withdrawGuide(request(), context());

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ id: guide.id, isPublished: false });
    expect(mocks.updateMany).toHaveBeenCalledWith({
      where: { id: guide.id, isPublished: true },
      data: { isPublished: false, updatedAt: expect.any(Date) },
    });
  });

  it('returns a logged 500 when persistence fails and leaves the guide published', async () => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };
    mocks.updateMany.mockRejectedValue(new Error('database unavailable'));
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    const response = await withdrawGuide(request(), context());

    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toEqual({ error: 'Internal Server Error' });
    expect(guide.isPublished).toBe(true);
    expect(consoleError).toHaveBeenCalledOnce();
    consoleError.mockRestore();
  });

  it('keeps withdrawn guides in the authorized admin inventory with their state', async () => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };

    const response = await getAdminGuides();

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      items: [
        { id: 'guide-1', isPublished: true, body: guide.body, sources: guide.sources },
        { id: 'guide-2', isPublished: false, body: guide.body, sources: guide.sources },
      ],
    });
  });
});
