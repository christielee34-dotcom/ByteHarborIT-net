// @polsia:user-owned
import { beforeEach, describe, expect, it, vi } from 'vitest';

type AggregateUpsertInput = {
  where: { guideSlug: string };
  create: { guideSlug: string; helpfulCount: number; notHelpfulCount: number };
  update: {
    helpfulCount?: { increment: number };
    notHelpfulCount?: { increment: number };
  };
};

const mocks = vi.hoisted(() => ({
  findPublished: vi.fn(),
  findManyPublished: vi.fn(),
  findAggregates: vi.fn(),
  upsertAggregate: vi.fn(),
  sameOrigin: vi.fn(),
  session: { value: null as { user: { emailVerified: boolean; role: string } } | null },
}));

vi.mock('server-only', () => ({}));
vi.mock('next/headers', () => ({ headers: async () => new Headers() }));
vi.mock('@/lib/auth', () => ({
  auth: { api: { getSession: async () => mocks.session.value } },
}));
vi.mock('@/lib/db', () => ({
  prisma: {
    publishedGuide: {
      findFirst: mocks.findPublished,
      findMany: mocks.findManyPublished,
    },
    guideFeedbackAggregate: {
      findMany: mocks.findAggregates,
      upsert: mocks.upsertAggregate,
    },
    guidePurchase: { findMany: vi.fn() },
  },
}));
vi.mock('@/lib/same-origin', () => ({ sameOrigin: mocks.sameOrigin }));

import { GET as getAdminGuideFeedback } from '@/app/api/admin/guide-feedback/route';
import { POST as postGuideFeedback } from '@/app/api/guides/[slug]/feedback/route';
import { builtInGuideContent } from '@/lib/business/built-in-guide-content';

const publicGuide = {
  slug: 'owner-published-guide',
  title: 'Owner published guide',
  description: 'Published help content.',
  audience: 'Readers',
};
const aggregateStore = new Map<string, { helpfulCount: number; notHelpfulCount: number }>();

function createVoteRequest(vote: unknown, origin = 'https://byteharbor.example.test') {
  return new Request('https://byteharbor.example.test/api/guides/wifi-help/feedback', {
    method: 'POST',
    headers: { origin, 'content-type': 'application/json' },
    body: JSON.stringify(vote),
  });
}

function voteContext(slug = 'wifi-help') {
  return { params: Promise.resolve({ slug }) };
}

beforeEach(() => {
  aggregateStore.clear();
  mocks.findPublished.mockReset().mockImplementation(({ where }: { where: { slug: string } }) =>
    Promise.resolve(where.slug === publicGuide.slug ? publicGuide : null),
  );
  mocks.findManyPublished.mockReset().mockImplementation(
    ({ where }: { where: { isPublished: boolean } }) =>
      Promise.resolve(
        where.isPublished
          ? [{ ...publicGuide, isPublished: true }]
          : [
              { ...publicGuide, isPublished: true },
              { ...publicGuide, slug: 'unpublished-guide', isPublished: false },
            ],
      ),
  );
  mocks.findAggregates.mockReset().mockResolvedValue([]);
  mocks.sameOrigin.mockReset().mockReturnValue(true);
  mocks.session.value = null;
  mocks.upsertAggregate.mockReset().mockImplementation(async (input: AggregateUpsertInput) => {
    const current = aggregateStore.get(input.where.guideSlug);
    const next = current
      ? {
          helpfulCount: current.helpfulCount + (input.update.helpfulCount?.increment ?? 0),
          notHelpfulCount: current.notHelpfulCount + (input.update.notHelpfulCount?.increment ?? 0),
        }
      : {
          helpfulCount: input.create.helpfulCount,
          notHelpfulCount: input.create.notHelpfulCount,
        };
    aggregateStore.set(input.where.guideSlug, next);
    return { guideSlug: input.where.guideSlug, ...next };
  });
});

describe('public guide feedback endpoint', () => {
  it.each(['yes', 'no'] as const)('accepts a %s vote without a session and stores only its aggregate', async (vote) => {
    const response = await postGuideFeedback(createVoteRequest({ vote }), voteContext());

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ accepted: true });
    expect(mocks.upsertAggregate).toHaveBeenCalledWith({
      where: { guideSlug: 'wifi-help' },
      create: {
        guideSlug: 'wifi-help',
        helpfulCount: vote === 'yes' ? 1 : 0,
        notHelpfulCount: vote === 'no' ? 1 : 0,
      },
      update:
        vote === 'yes'
          ? { helpfulCount: { increment: 1 } }
          : { notHelpfulCount: { increment: 1 } },
    });
    expect(mocks.session.value).toBeNull();
  });

  it('accepts owner-published guides and keeps vote totals out of the public response', async () => {
    const response = await postGuideFeedback(
      createVoteRequest({ vote: 'yes' }),
      voteContext(publicGuide.slug),
    );

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body).toEqual({ accepted: true });
    expect(JSON.stringify(body)).not.toContain('Count');
    expect(mocks.upsertAggregate).toHaveBeenCalledWith(
      expect.objectContaining({ where: { guideSlug: publicGuide.slug } }),
    );
  });

  it('rejects invalid choices and identity fields without changing aggregates', async () => {
    const invalidChoice = await postGuideFeedback(createVoteRequest({ vote: 'maybe' }), voteContext());
    const personalField = await postGuideFeedback(
      createVoteRequest({ vote: 'yes', email: 'reader@example.test' }),
      voteContext(),
    );

    expect(invalidChoice.status).toBe(400);
    expect(personalField.status).toBe(400);
    expect(mocks.upsertAggregate).not.toHaveBeenCalled();
    expect(aggregateStore.size).toBe(0);
  });

  it('rejects unknown and unpublished slugs without changing aggregates', async () => {
    const response = await postGuideFeedback(
      createVoteRequest({ vote: 'no' }),
      voteContext('unpublished-guide'),
    );

    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toEqual({ error: 'guide_not_found' });
    expect(mocks.findPublished).toHaveBeenCalledWith({
      where: { slug: 'unpublished-guide', isPublished: true },
      select: { slug: true, title: true, description: true, audience: true },
    });
    expect(mocks.upsertAggregate).not.toHaveBeenCalled();
    expect(aggregateStore.size).toBe(0);
  });

  it('rejects a cross-origin mutation before looking up the guide or changing totals', async () => {
    mocks.sameOrigin.mockReturnValue(false);

    const response = await postGuideFeedback(
      createVoteRequest({ vote: 'yes' }, 'https://attacker.example.test'),
      voteContext(),
    );

    expect(response.status).toBe(403);
    expect(mocks.findPublished).not.toHaveBeenCalled();
    expect(mocks.upsertAggregate).not.toHaveBeenCalled();
    expect(aggregateStore.size).toBe(0);
  });

  it('uses atomic increments so concurrent votes for one guide are retained', async () => {
    const votes = Array.from({ length: 30 }, (_, index) =>
      postGuideFeedback(createVoteRequest({ vote: index % 2 === 0 ? 'yes' : 'no' }), voteContext()),
    );

    const responses = await Promise.all(votes);

    expect(responses.every((response) => response.status === 200)).toBe(true);
    expect(aggregateStore.get('wifi-help')).toEqual({ helpfulCount: 15, notHelpfulCount: 15 });
    expect(mocks.upsertAggregate).toHaveBeenCalledTimes(30);
    expect(mocks.upsertAggregate.mock.calls.every(([call]) =>
      call.update.helpfulCount?.increment === 1 || call.update.notHelpfulCount?.increment === 1,
    )).toBe(true);
  });
});

describe('admin guide feedback endpoint', () => {
  it('denies anonymous and non-admin reads before loading guide totals', async () => {
    const anonymous = await getAdminGuideFeedback();
    mocks.session.value = { user: { emailVerified: true, role: 'user' } };
    const member = await getAdminGuideFeedback();
    mocks.session.value = { user: { emailVerified: false, role: 'admin' } };
    const unverifiedAdmin = await getAdminGuideFeedback();

    expect(anonymous.status).toBe(401);
    expect(member.status).toBe(403);
    expect(unverifiedAdmin.status).toBe(403);
    expect(mocks.findManyPublished).not.toHaveBeenCalled();
    expect(mocks.findAggregates).not.toHaveBeenCalled();
  });

  it('maps persisted totals to published and built-in guides and defaults missing totals to zero', async () => {
    mocks.session.value = { user: { emailVerified: true, role: 'user, admin' } };
    mocks.findAggregates.mockResolvedValue([
      { guideSlug: publicGuide.slug, helpfulCount: 7, notHelpfulCount: 2 },
    ]);

    const response = await getAdminGuideFeedback();
    const body = await response.json();
    const builtIn = Object.values(builtInGuideContent).find((guide) => guide.slug === 'wifi-help');

    expect(response.status).toBe(200);
    expect(body.items).toContainEqual({
      guideSlug: publicGuide.slug,
      title: publicGuide.title,
      helpfulCount: 7,
      notHelpfulCount: 2,
    });
    expect(body.items).toContainEqual({
      guideSlug: 'wifi-help',
      title: builtIn?.title,
      helpfulCount: 0,
      notHelpfulCount: 0,
    });
    expect(body.items.map((item: { guideSlug: string }) => item.guideSlug)).not.toContain(
      'unpublished-guide',
    );
    expect(mocks.findAggregates).toHaveBeenCalledWith({
      where: { guideSlug: { in: expect.arrayContaining([publicGuide.slug, 'wifi-help']) } },
      select: { guideSlug: true, helpfulCount: true, notHelpfulCount: true },
    });
  });
});
