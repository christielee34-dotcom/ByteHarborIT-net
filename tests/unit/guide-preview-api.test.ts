import { beforeEach, describe, expect, it, vi } from 'vitest';

type TestSession = { user: { emailVerified: boolean; role: string } } | null;

const mocks = vi.hoisted(() => ({
  session: { value: null as TestSession },
  findDraft: vi.fn(),
  findPublication: vi.fn(),
  createDraft: vi.fn(),
  updateDraft: vi.fn(),
  upsertPublication: vi.fn(),
  updatePublication: vi.fn(),
}));

vi.mock('server-only', () => ({}));
vi.mock('next/headers', () => ({ headers: async () => new Headers() }));
vi.mock('@/lib/auth', () => ({
  auth: { api: { getSession: async () => mocks.session.value } },
}));
vi.mock('@/lib/db', () => ({
  prisma: {
    guideDraft: {
      findFirst: mocks.findDraft,
      create: mocks.createDraft,
      updateMany: mocks.updateDraft,
    },
    publishedGuide: {
      findUnique: mocks.findPublication,
      upsert: mocks.upsertPublication,
      updateMany: mocks.updatePublication,
    },
  },
}));

import { GET as getGuidePreview } from '@/app/api/admin/guides/[draftId]/preview/route';

const draft = {
  id: 'draft-1',
  title: 'Router connection checks',
  body: 'Check the modem lights.\nRestart the router.',
};
const source = { label: 'Router support', url: 'https://support.example.test/router' };

function request(slug = 'router-connection-checks') {
  return new Request(
    `http://localhost:3000/api/admin/guides/${draft.id}/preview?slug=${encodeURIComponent(slug)}`,
  );
}

function context(draftId = draft.id) {
  return { params: Promise.resolve({ draftId }) };
}

beforeEach(() => {
  mocks.session.value = null;
  mocks.findDraft.mockReset().mockResolvedValue(draft);
  mocks.findPublication.mockReset().mockResolvedValue({ sources: [source] });
  mocks.createDraft.mockReset();
  mocks.updateDraft.mockReset();
  mocks.upsertPublication.mockReset();
  mocks.updatePublication.mockReset();
});

describe('private saved guide preview API', () => {
  it('returns 401 to anonymous requests before looking up a draft or publication', async () => {
    const response = await getGuidePreview(request(), context());

    expect(response.status).toBe(401);
    expect(mocks.findDraft).not.toHaveBeenCalled();
    expect(mocks.findPublication).not.toHaveBeenCalled();
  });

  it.each([
    ['unverified admin', { emailVerified: false, role: 'admin' }],
    ['verified non-admin', { emailVerified: true, role: 'user' }],
  ])('returns 403 to a %s before looking up private data', async (_label, user) => {
    mocks.session.value = { user };

    const response = await getGuidePreview(request(), context());

    expect(response.status).toBe(403);
    expect(mocks.findDraft).not.toHaveBeenCalled();
    expect(mocks.findPublication).not.toHaveBeenCalled();
  });

  it('returns the persisted draft and retained source links for the selected slug without writes', async () => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };

    const response = await getGuidePreview(request(), context());

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      ...draft,
      slug: 'router-connection-checks',
      sources: [source],
    });
    expect(mocks.findDraft).toHaveBeenCalledWith({
      where: { id: draft.id, status: 'draft' },
      select: { id: true, title: true, body: true },
    });
    expect(mocks.findPublication).toHaveBeenCalledWith({
      where: { slug: 'router-connection-checks' },
      select: { sources: true },
    });
    expect(mocks.createDraft).not.toHaveBeenCalled();
    expect(mocks.updateDraft).not.toHaveBeenCalled();
    expect(mocks.upsertPublication).not.toHaveBeenCalled();
    expect(mocks.updatePublication).not.toHaveBeenCalled();
  });

  it('returns 404 when the selected record is no longer a saved draft', async () => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };
    mocks.findDraft.mockResolvedValue(null);

    const response = await getGuidePreview(request(), context());

    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toEqual({ error: 'draft_not_found' });
    expect(mocks.findPublication).not.toHaveBeenCalled();
    expect(mocks.upsertPublication).not.toHaveBeenCalled();
  });
});
