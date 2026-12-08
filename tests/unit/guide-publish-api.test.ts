import { beforeEach, describe, expect, it, vi } from 'vitest';

type TestSession = { user: { emailVerified: boolean; role: string } } | null;

const mocks = vi.hoisted(() => ({
  session: { value: null as TestSession },
  findFirstDraft: vi.fn(),
  findPublished: vi.fn(),
  upsertPublished: vi.fn(),
  updatePublished: vi.fn(),
}));

vi.mock('server-only', () => ({}));
vi.mock('next/headers', () => ({ headers: async () => new Headers() }));
vi.mock('@/lib/auth', () => ({
  auth: { api: { getSession: async () => mocks.session.value } },
}));
vi.mock('@/lib/db', () => ({
  prisma: {
    guideDraft: { findFirst: mocks.findFirstDraft },
    publishedGuide: {
      findUnique: mocks.findPublished,
      upsert: mocks.upsertPublished,
      updateMany: mocks.updatePublished,
    },
  },
}));

import { POST as publishGuide } from '@/app/api/admin/guides/publish/route';
import { routerFirmwareGuide, routerFirmwareGuideDraftId } from '@/lib/business/router-firmware-guide';
import {
  iphoneStartupConnectivityGuide,
  iphoneStartupConnectivityGuideDraftId,
} from '@/lib/business/iphone-startup-connectivity-guide';

const savedDraft = {
  id: 'draft-1',
  title: 'Router connection checks',
  body: 'Check the modem lights.\nRestart the router.',
  status: 'draft',
  createdAt: new Date('2026-11-25T10:00:00.000Z'),
};
const source = { label: 'Official help', url: 'https://support.example.test/router' };
const publicationRow = {
  id: 'published-1',
  slug: 'router-connection-checks',
  title: savedDraft.title,
  description: 'Careful router checks.',
  audience: 'Home users',
  body: savedDraft.body,
  sources: [source],
  isPublished: true,
  publishedAt: new Date('2026-11-25T10:05:00.000Z'),
  updatedAt: new Date('2026-11-25T10:05:00.000Z'),
};

function request(body: unknown, origin = 'http://localhost:3000') {
  return new Request('http://localhost:3000/api/admin/guides/publish', {
    method: 'POST',
    headers: { origin, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  mocks.session.value = null;
  mocks.findFirstDraft.mockReset().mockResolvedValue(savedDraft);
  mocks.findPublished.mockReset().mockResolvedValue(null);
  mocks.upsertPublished.mockReset().mockResolvedValue(publicationRow);
  mocks.updatePublished.mockReset().mockResolvedValue({ count: 1 });
});

describe('publish saved guide API', () => {
  it('returns 401 to anonymous publish requests without reading draft or publication data', async () => {
    const response = await publishGuide(
      request({ draftId: savedDraft.id, slug: 'router-help', description: 'Summary', audience: 'Home users' }),
    );

    expect(response.status).toBe(401);
    expect(mocks.findFirstDraft).not.toHaveBeenCalled();
    expect(mocks.findPublished).not.toHaveBeenCalled();
    expect(mocks.upsertPublished).not.toHaveBeenCalled();
  });

  it.each([
    ['unverified admin', { emailVerified: false, role: 'admin' }],
    ['verified non-admin', { emailVerified: true, role: 'user' }],
  ])('returns 403 to a %s without touching either guide store', async (_label, user) => {
    mocks.session.value = { user };
    const response = await publishGuide(
      request({ draftId: savedDraft.id, slug: 'router-help', description: 'Summary', audience: 'Home users' }),
    );

    expect(response.status).toBe(403);
    expect(mocks.findFirstDraft).not.toHaveBeenCalled();
    expect(mocks.findPublished).not.toHaveBeenCalled();
    expect(mocks.upsertPublished).not.toHaveBeenCalled();
  });

  it.each([
    [{ draftId: '', slug: 'router-help', description: 'Summary', audience: 'Home users' }, 'draftId'],
    [{ draftId: savedDraft.id, slug: 'guides', description: 'Summary', audience: 'Home users' }, 'slug'],
    [{ draftId: savedDraft.id, slug: 'router-help', description: ' ', audience: 'Home users' }, 'description'],
  ])('returns a field validation error for an invalid publish input', async (input, field) => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };
    const response = await publishGuide(request(input));

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({ errors: { [field]: expect.any(String) } });
    expect(mocks.findFirstDraft).not.toHaveBeenCalled();
    expect(mocks.upsertPublished).not.toHaveBeenCalled();
  });

  it('maps the persisted draft title and body into PublishedGuide and retains matching sources', async () => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };
    mocks.findPublished
      .mockReset()
      .mockResolvedValueOnce({ sources: [source], updatedAt: publicationRow.updatedAt })
      .mockResolvedValueOnce(publicationRow);

    const response = await publishGuide(
      request({
        draftId: savedDraft.id,
        slug: 'router-connection-checks',
        description: 'Careful router checks.',
        audience: 'Home users',
        publishedSlug: publicationRow.slug,
        publishedUpdatedAt: publicationRow.updatedAt.toISOString(),
      }),
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      id: publicationRow.id,
      slug: 'router-connection-checks',
      title: savedDraft.title,
      body: savedDraft.body,
      sources: [source],
    });
    expect(mocks.findFirstDraft).toHaveBeenCalledWith({
      where: { id: savedDraft.id, status: 'draft' },
    });
    expect(mocks.findPublished).toHaveBeenCalledWith({
      where: { slug: 'router-connection-checks' },
      select: { sources: true, updatedAt: true },
    });
    expect(mocks.updatePublished).toHaveBeenCalledWith({
      where: { slug: 'router-connection-checks', updatedAt: publicationRow.updatedAt },
      data: {
        slug: 'router-connection-checks',
        title: savedDraft.title,
        description: 'Careful router checks.',
        audience: 'Home users',
        body: savedDraft.body,
        sources: [source],
        isPublished: true,
      },
    });
    expect(mocks.upsertPublished).not.toHaveBeenCalled();
  });

  it('rejects a stale publication version without overwriting a later edit', async () => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };
    mocks.findPublished.mockResolvedValue({ sources: [source], updatedAt: publicationRow.updatedAt });

    const response = await publishGuide(
      request({
        draftId: savedDraft.id,
        slug: publicationRow.slug,
        description: 'Old summary from a stale tab.',
        audience: publicationRow.audience,
        publishedSlug: publicationRow.slug,
        publishedUpdatedAt: '2026-11-25T10:04:00.000Z',
      }),
    );

    expect(response.status).toBe(409);
    await expect(response.json()).resolves.toEqual({ error: 'publication_changed' });
    expect(mocks.updatePublished).not.toHaveBeenCalled();
    expect(mocks.upsertPublished).not.toHaveBeenCalled();
  });

  it('returns a conflict when another admin edits the publication after the version check', async () => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };
    mocks.findPublished.mockResolvedValue({ sources: [source], updatedAt: publicationRow.updatedAt });
    mocks.updatePublished.mockResolvedValue({ count: 0 });

    const response = await publishGuide(
      request({
        draftId: savedDraft.id,
        slug: publicationRow.slug,
        description: publicationRow.description,
        audience: publicationRow.audience,
        publishedSlug: publicationRow.slug,
        publishedUpdatedAt: publicationRow.updatedAt.toISOString(),
      }),
    );

    expect(response.status).toBe(409);
    await expect(response.json()).resolves.toEqual({ error: 'publication_changed' });
    expect(mocks.upsertPublished).not.toHaveBeenCalled();
  });

  it('publishes the saved router firmware draft with its requested public metadata and sources', async () => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };
    const routerDraft = {
      ...savedDraft,
      id: routerFirmwareGuideDraftId,
      title: routerFirmwareGuide.title,
      body: routerFirmwareGuide.body,
    };
    const routerPublication = {
      ...publicationRow,
      id: 'published-router-firmware-guide',
      slug: routerFirmwareGuide.slug,
      title: routerDraft.title,
      description: routerFirmwareGuide.description,
      audience: routerFirmwareGuide.audience,
      body: routerDraft.body,
      sources: routerFirmwareGuide.sources,
    };
    mocks.findFirstDraft.mockResolvedValue(routerDraft);
    mocks.findPublished.mockResolvedValue(null);
    mocks.upsertPublished.mockResolvedValue(routerPublication);

    const response = await publishGuide(
      request({
        draftId: routerFirmwareGuideDraftId,
        slug: 'router-firmware-help',
        description:
          'Safe, model-aware checks for router firmware updates, plus clear signs to stop and ask for help.',
        audience: 'U.S. individuals and small businesses',
        sources: routerFirmwareGuide.sources,
      }),
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      slug: routerFirmwareGuide.slug,
      title: routerFirmwareGuide.title,
      description: routerFirmwareGuide.description,
      audience: routerFirmwareGuide.audience,
      body: routerFirmwareGuide.body,
      sources: routerFirmwareGuide.sources,
    });
    expect(mocks.findFirstDraft).toHaveBeenCalledWith({
      where: { id: routerFirmwareGuideDraftId, status: 'draft' },
    });
    expect(mocks.upsertPublished).toHaveBeenCalledWith({
      where: { slug: 'router-firmware-help' },
      create: expect.objectContaining({
        title: routerFirmwareGuide.title,
        description: routerFirmwareGuide.description,
        audience: routerFirmwareGuide.audience,
        body: routerFirmwareGuide.body,
        sources: routerFirmwareGuide.sources,
        isPublished: true,
      }),
      update: {},
    });
  });

  it('publishes the saved iPhone troubleshooting draft with its title, full body, and Apple sources', async () => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };
    const iphoneDraft = {
      ...savedDraft,
      id: iphoneStartupConnectivityGuideDraftId,
      title: iphoneStartupConnectivityGuide.title,
      body: iphoneStartupConnectivityGuide.body,
    };
    const iphonePublication = {
      ...publicationRow,
      id: 'published-iphone-startup-connectivity-guide',
      slug: iphoneStartupConnectivityGuide.slug,
      title: iphoneDraft.title,
      description: iphoneStartupConnectivityGuide.description,
      audience: iphoneStartupConnectivityGuide.audience,
      body: iphoneDraft.body,
      sources: iphoneStartupConnectivityGuide.sources,
    };
    mocks.findFirstDraft.mockResolvedValue(iphoneDraft);
    mocks.findPublished.mockResolvedValue(null);
    mocks.upsertPublished.mockResolvedValue(iphonePublication);

    const response = await publishGuide(
      request({
        draftId: iphoneStartupConnectivityGuideDraftId,
        slug: iphoneStartupConnectivityGuide.slug,
        description: iphoneStartupConnectivityGuide.description,
        audience: iphoneStartupConnectivityGuide.audience,
        sources: iphoneStartupConnectivityGuide.sources,
      }),
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      slug: iphoneStartupConnectivityGuide.slug,
      title: iphoneStartupConnectivityGuide.title,
      description: iphoneStartupConnectivityGuide.description,
      audience: iphoneStartupConnectivityGuide.audience,
      body: iphoneStartupConnectivityGuide.body,
      sources: iphoneStartupConnectivityGuide.sources,
    });
    expect(mocks.findFirstDraft).toHaveBeenCalledWith({
      where: { id: iphoneStartupConnectivityGuideDraftId, status: 'draft' },
    });
    expect(mocks.upsertPublished).toHaveBeenCalledWith({
      where: { slug: iphoneStartupConnectivityGuide.slug },
      create: expect.objectContaining({
        title: iphoneStartupConnectivityGuide.title,
        body: iphoneStartupConnectivityGuide.body,
        sources: iphoneStartupConnectivityGuide.sources,
        isPublished: true,
      }),
      update: {},
    });
  });

  it('republishes a withdrawn slug in place and restores its existing source links', async () => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };
    const retainedPublication = {
      ...publicationRow,
      id: 'retained-guide-id',
      isPublished: true,
    };
    mocks.findPublished
      .mockReset()
      .mockResolvedValueOnce({ sources: [source], updatedAt: publicationRow.updatedAt })
      .mockResolvedValueOnce(retainedPublication);

    const response = await publishGuide(
      request({
        draftId: savedDraft.id,
        slug: publicationRow.slug,
        description: publicationRow.description,
        audience: publicationRow.audience,
        publishedSlug: publicationRow.slug,
        publishedUpdatedAt: publicationRow.updatedAt.toISOString(),
      }),
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      id: 'retained-guide-id',
      slug: publicationRow.slug,
      body: savedDraft.body,
      sources: [source],
    });
    expect(mocks.updatePublished).toHaveBeenCalledWith({
      where: { slug: publicationRow.slug, updatedAt: publicationRow.updatedAt },
      data: expect.objectContaining({ isPublished: true, sources: [source] }),
    });
  });

  it('uses an empty source list for a new publication without inventing source URLs', async () => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };

    await publishGuide(
      request({
        draftId: savedDraft.id,
        slug: 'router-connection-checks',
        description: 'Careful router checks.',
        audience: 'Home users',
      }),
    );

    expect(mocks.upsertPublished).toHaveBeenCalledWith(
      expect.objectContaining({ create: expect.objectContaining({ sources: [] }) }),
    );
  });

  it('does not create a public record when the selected id is not a saved draft', async () => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };
    mocks.findFirstDraft.mockResolvedValue(null);

    const response = await publishGuide(
      request({ draftId: 'missing', slug: 'router-help', description: 'Summary', audience: 'Home users' }),
    );

    expect(response.status).toBe(404);
    expect(mocks.findPublished).not.toHaveBeenCalled();
    expect(mocks.upsertPublished).not.toHaveBeenCalled();
  });

  it('returns a logged failure when persistence fails and leaves the draft untouched', async () => {
    mocks.session.value = { user: { emailVerified: true, role: 'admin' } };
    mocks.upsertPublished.mockRejectedValue(new Error('database unavailable'));
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    const response = await publishGuide(
      request({
        draftId: savedDraft.id,
        slug: 'router-connection-checks',
        description: 'Careful router checks.',
        audience: 'Home users',
      }),
    );

    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toEqual({ error: 'Internal Server Error' });
    expect(mocks.upsertPublished).toHaveBeenCalledOnce();
    expect(consoleError).toHaveBeenCalledOnce();
    consoleError.mockRestore();
  });
});
