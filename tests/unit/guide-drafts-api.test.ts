import { beforeEach, describe, expect, it, vi } from 'vitest';

type TestSession = { user: { emailVerified: boolean; role: string } } | null;

const mocks = vi.hoisted(() => ({
  session: { value: null as TestSession },
  findMany: vi.fn(),
  findUnique: vi.fn(),
  create: vi.fn(),
  updateMany: vi.fn(),
}));

vi.mock('server-only', () => ({}));
vi.mock('next/headers', () => ({ headers: async () => new Headers() }));
vi.mock('@/lib/auth', () => ({
  auth: { api: { getSession: async () => mocks.session.value } },
}));
vi.mock('@/lib/db', () => ({
  prisma: {
    guideDraft: {
      findMany: mocks.findMany,
      findUnique: mocks.findUnique,
      create: mocks.create,
      updateMany: mocks.updateMany,
    },
  },
}));

import {
  GET as getGuides,
  PATCH as updateGuide,
  POST as createGuide,
} from '@/app/api/admin/guides/route';
import {
  routerFirmwareGuide,
  routerFirmwareGuideDraftId,
} from '@/lib/business/router-firmware-guide';

const draftRow = {
  id: 'guide-1',
  title: 'A sample troubleshooting guide',
  body: 'A sample guide body for testing persistence.',
  status: 'draft',
  createdAt: new Date('2026-11-25T10:00:00.000Z'),
};

function createRequest(body: unknown) {
  return new Request('http://localhost:3000/api/admin/guides', {
    method: 'POST',
    headers: { origin: 'http://localhost:3000', 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}

function updateRequest(body: unknown, origin = 'http://localhost:3000') {
  return new Request('http://localhost:3000/api/admin/guides', {
    method: 'PATCH',
    headers: { origin, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  mocks.session.value = null;
  mocks.findMany.mockReset().mockResolvedValue([]);
  mocks.findUnique.mockReset().mockResolvedValue(draftRow);
  mocks.create.mockReset().mockResolvedValue(draftRow);
  mocks.updateMany.mockReset().mockResolvedValue({ count: 1 });
});

describe('private guide draft API', () => {
  it('returns 401 to anonymous reads and creates without touching draft data', async () => {
    const read = await getGuides();
    const create = await createGuide(createRequest({ title: 'Title', body: 'Body' }));
    const update = await updateGuide(updateRequest({ id: draftRow.id, title: 'Title', body: 'Body' }));

    expect(read.status).toBe(401);
    expect(create.status).toBe(401);
    expect(update.status).toBe(401);
    expect(mocks.findMany).not.toHaveBeenCalled();
    expect(mocks.create).not.toHaveBeenCalled();
    expect(mocks.updateMany).not.toHaveBeenCalled();
    expect(mocks.findUnique).not.toHaveBeenCalled();
  });

  it.each([
    ['unverified admins', { emailVerified: false, role: 'admin' }],
    ['verified non-admins', { emailVerified: true, role: 'user' }],
  ])('returns 403 to %s without reading or writing drafts', async (_label, user) => {
    mocks.session.value = { user };
    const read = await getGuides();
    const create = await createGuide(createRequest({ title: 'Title', body: 'Body' }));
    const update = await updateGuide(updateRequest({ id: draftRow.id, title: 'Title', body: 'Body' }));

    expect(read.status).toBe(403);
    expect(create.status).toBe(403);
    expect(update.status).toBe(403);
    expect(mocks.findMany).not.toHaveBeenCalled();
    expect(mocks.create).not.toHaveBeenCalled();
    expect(mocks.updateMany).not.toHaveBeenCalled();
    expect(mocks.findUnique).not.toHaveBeenCalled();
  });

  it('returns persisted drafts to a verified admin only', async () => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };
    mocks.findMany.mockResolvedValue([draftRow]);

    const response = await getGuides();

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      items: [{ ...draftRow, createdAt: draftRow.createdAt.toISOString() }],
    });
    expect(mocks.findMany).toHaveBeenCalledWith({ orderBy: { createdAt: 'desc' } });
  });

  it('returns the seeded router firmware draft and its saved body through the admin guides API', async () => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };
    const routerDraft = {
      ...draftRow,
      id: routerFirmwareGuideDraftId,
      title: routerFirmwareGuide.title,
      body: routerFirmwareGuide.body,
      status: 'draft',
    };
    mocks.findMany.mockResolvedValue([routerDraft]);

    const response = await getGuides();

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      items: [{ ...routerDraft, createdAt: routerDraft.createdAt.toISOString() }],
    });
    expect(mocks.findMany).toHaveBeenCalledWith({ orderBy: { createdAt: 'desc' } });
  });

  it.each([
    [{ title: '   ', body: 'A non-empty guide body.' }, 'title'],
    [{ title: 'A guide title', body: ' \n ' }, 'body'],
  ])('returns a visible field error for an empty %s and writes nothing', async (input, field) => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };
    const response = await createGuide(createRequest(input));

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({ errors: { [field]: expect.any(String) } });
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it('saves both submitted values as a draft and returns the persistent item', async () => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };
    const input = { title: '  A careful troubleshooting guide  ', body: 'Step one.\nStep two.' };
    mocks.create.mockResolvedValue({ ...draftRow, title: input.title, body: input.body });

    const response = await createGuide(createRequest(input));

    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toMatchObject({
      title: input.title,
      body: input.body,
      status: 'draft',
    });
    expect(mocks.create).toHaveBeenCalledWith({ data: { ...input, status: 'draft' } });
  });

  it('reports a failed save without claiming success', async () => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };
    mocks.create.mockRejectedValue(new Error('database unavailable'));
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    const response = await createGuide(createRequest({ title: 'A guide title', body: 'A guide body.' }));

    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toEqual({ error: 'Internal Server Error' });
    expect(consoleError).toHaveBeenCalledOnce();
    consoleError.mockRestore();
  });

  it('refuses cross-origin updates before checking or accessing draft data', async () => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };

    const response = await updateGuide(
      updateRequest({ id: draftRow.id, title: 'Updated title', body: 'Updated body' }, 'https://attacker.example'),
    );

    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toEqual({ error: 'forbidden_origin' });
    expect(mocks.updateMany).not.toHaveBeenCalled();
    expect(mocks.findUnique).not.toHaveBeenCalled();
  });

  it.each([
    [{ id: draftRow.id, title: 'T'.repeat(161), body: 'A non-empty guide body.' }, 'title'],
    [{ id: draftRow.id, title: 'A guide title', body: ' '.repeat(20001) }, 'body'],
  ])('validates update %s and leaves the saved record untouched', async (input, field) => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };

    const response = await updateGuide(updateRequest(input));

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({ errors: { [field]: expect.any(String) } });
    expect(mocks.updateMany).not.toHaveBeenCalled();
    expect(mocks.findUnique).not.toHaveBeenCalled();
  });

  it('updates the same draft, retains draft status, and reads saved values back', async () => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };
    const updatedRow = {
      ...draftRow,
      title: 'Updated connection guide',
      body: 'Check the cable, then restart the router.',
    };
    mocks.updateMany.mockResolvedValue({ count: 1 });
    mocks.findUnique.mockResolvedValue(updatedRow);
    mocks.findMany.mockResolvedValue([updatedRow]);

    const update = await updateGuide(
      updateRequest({ id: draftRow.id, title: updatedRow.title, body: updatedRow.body }),
    );

    expect(update.status).toBe(200);
    await expect(update.json()).resolves.toMatchObject({
      id: draftRow.id,
      title: updatedRow.title,
      body: updatedRow.body,
      status: 'draft',
    });
    expect(mocks.updateMany).toHaveBeenCalledWith({
      where: { id: draftRow.id, status: 'draft' },
      data: { title: updatedRow.title, body: updatedRow.body },
    });
    expect(mocks.findUnique).toHaveBeenCalledWith({ where: { id: draftRow.id } });

    const readback = await getGuides();
    await expect(readback.json()).resolves.toEqual({
      items: [{ ...updatedRow, createdAt: updatedRow.createdAt.toISOString() }],
    });
  });

  it('returns not found when the selected record is not an existing draft', async () => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };
    mocks.updateMany.mockResolvedValue({ count: 0 });

    const response = await updateGuide(
      updateRequest({ id: 'missing-guide', title: 'Updated title', body: 'Updated body' }),
    );

    expect(response.status).toBe(404);
    expect(mocks.findUnique).not.toHaveBeenCalled();
  });

  it('reports a failed update without returning success', async () => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };
    mocks.updateMany.mockRejectedValue(new Error('database unavailable'));
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    const response = await updateGuide(
      updateRequest({ id: draftRow.id, title: 'Updated title', body: 'Updated body' }),
    );

    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toEqual({ error: 'Internal Server Error' });
    expect(consoleError).toHaveBeenCalledOnce();
    consoleError.mockRestore();
  });
});
