import { describe, expect, it, vi } from 'vitest';
import { auth } from '@/lib/auth';

const mocks = vi.hoisted(() => ({
  updateMany: vi.fn(),
}));

vi.mock('server-only', () => ({}));
vi.mock('better-auth', () => ({
  betterAuth: (options: unknown) => ({ options }),
}));
vi.mock('better-auth/adapters/prisma', () => ({ prismaAdapter: vi.fn() }));
vi.mock('better-auth/plugins', () => ({ admin: vi.fn(() => ({ name: 'admin' })) }));
vi.mock('@/lib/db', () => ({ prisma: { user: { updateMany: mocks.updateMany } } }));
vi.mock('@/lib/email/send', () => ({ sendEmail: vi.fn() }));
vi.mock('@/lib/env', () => ({
  env: {
    BETTER_AUTH_SECRET: 'synthetic-test-secret',
    BETTER_AUTH_URL: 'http://localhost:3000',
    POLSIA_OWNER_EMAIL: 'owner@example.test',
  },
}));

type TestUser = {
  email: string;
  emailVerified: boolean;
  role?: string;
};

type AuthOptionsHarness = {
  emailAndPassword: { enabled: boolean };
  emailVerification: {
    sendOnSignUp: boolean;
    sendVerificationEmail?: unknown;
  };
  databaseHooks: {
    user: {
      create: {
        before: (
          user: TestUser,
          context: undefined,
        ) => Promise<{ data: TestUser } | false>;
      };
      update: {
        after: (user: TestUser & { id: string }, context: undefined) => Promise<void>;
      };
    };
  };
};

const options = (auth as unknown as { options: AuthOptionsHarness }).options;

describe('installed better-auth owner bootstrap', () => {
  it('enables email and password and grants admin only to the verified configured owner', async () => {
    expect(options.emailAndPassword.enabled).toBe(true);
    expect(options.emailVerification.sendOnSignUp).toBe(true);
    expect(typeof options.emailVerification.sendVerificationEmail).toBe('function');

    const beforeCreate = options.databaseHooks.user.create.before;
    const verifiedOwner = await beforeCreate(
      { email: 'OWNER@example.test', emailVerified: true, role: 'user' },
      undefined,
    );
    const unverifiedOwner = await beforeCreate(
      { email: 'owner@example.test', emailVerified: false, role: 'admin' },
      undefined,
    );
    const verifiedNonOwner = await beforeCreate(
      { email: 'another@example.test', emailVerified: true, role: 'user' },
      undefined,
    );

    expect(verifiedOwner).not.toBe(false);
    if (verifiedOwner === false) throw new Error('Verified owner was rejected');
    expect(verifiedOwner.data).toMatchObject({ emailVerified: true, role: 'admin' });

    expect(unverifiedOwner).not.toBe(false);
    if (unverifiedOwner === false) throw new Error('Unverified owner was rejected');
    expect(unverifiedOwner.data).toMatchObject({ emailVerified: false, role: 'user' });

    expect(verifiedNonOwner).not.toBe(false);
    if (verifiedNonOwner === false) throw new Error('Non-owner was rejected');
    expect(verifiedNonOwner.data).toMatchObject({ emailVerified: true, role: 'user' });
  });

  it('promotes the verified owner and revokes admin when the identity no longer qualifies', async () => {
    const afterUpdate = options.databaseHooks.user.update.after;
    await afterUpdate(
      { id: 'owner-id', email: 'OWNER@example.test', emailVerified: true, role: 'user' },
      undefined,
    );
    expect(mocks.updateMany).toHaveBeenLastCalledWith({
      where: { id: 'owner-id', email: 'OWNER@example.test', emailVerified: true },
      data: { role: 'admin' },
    });

    mocks.updateMany.mockClear();
    await afterUpdate(
      { id: 'changed-id', email: 'another@example.test', emailVerified: true, role: 'admin' },
      undefined,
    );
    expect(mocks.updateMany).toHaveBeenCalledWith({
      where: { id: 'changed-id' },
      data: { role: 'user' },
    });

    mocks.updateMany.mockClear();
    await afterUpdate(
      { id: 'unverified-id', email: 'owner@example.test', emailVerified: false, role: 'admin' },
      undefined,
    );
    expect(mocks.updateMany).toHaveBeenCalledWith({
      where: { id: 'unverified-id' },
      data: { role: 'user' },
    });
  });
});
