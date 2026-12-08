import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthNav } from '@/components/custom/auth-nav';
import { AdminShell } from '@/components/custom/dashboard/admin-shell';

type TestSession = {
  user: { email: string; emailVerified: boolean; name: string; role: string };
} | null;

const mocks = vi.hoisted(() => ({
  session: { value: null as TestSession },
  replace: vi.fn(),
}));

vi.mock('@/lib/auth-client', () => ({
  useSession: () => ({ data: mocks.session.value, isPending: false }),
  signOut: vi.fn(),
  authClient: { sendVerificationEmail: vi.fn() },
}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mocks.replace }),
  usePathname: () => '/admin',
}));

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  container = document.createElement('div');
  root = createRoot(container);
  mocks.session.value = null;
  mocks.replace.mockReset();
});

afterEach(async () => {
  await act(async () => root.unmount());
  vi.unstubAllGlobals();
});

async function render(element: React.ReactNode) {
  await act(async () => root.render(element));
}

describe('admin access UI', () => {
  it('redirects anonymous visitors to sign in', async () => {
    await render(<AdminShell>Private admin content</AdminShell>);

    expect(mocks.replace).toHaveBeenCalledWith('/login');
    expect(container.textContent).toContain('Redirecting to sign in');
    expect(container.textContent).not.toContain('Private admin content');
  });

  it('denies signed-in non-admins', async () => {
    mocks.session.value = {
      user: {
        email: 'customer@example.test',
        emailVerified: true,
        name: 'Customer',
        role: 'user',
      },
    };
    await render(<AdminShell>Private admin content</AdminShell>);

    expect(container.textContent).toContain('Admin access required');
    expect(container.textContent).not.toContain('Private admin content');
  });

  it('denies an unverified account even if it carries an admin role', async () => {
    mocks.session.value = {
      user: {
        email: 'owner@example.test',
        emailVerified: false,
        name: 'Owner',
        role: 'admin',
      },
    };
    await render(<AdminShell>Private admin content</AdminShell>);

    expect(container.textContent).toContain('Verify your email');
    expect(container.textContent).not.toContain('Private admin content');
  });

  it('renders the private admin area for a verified owner and exposes its entry from AuthNav', async () => {
    mocks.session.value = {
      user: {
        email: 'owner@example.test',
        emailVerified: true,
        name: 'Owner',
        role: 'user, admin',
      },
    };
    await render(<AdminShell>Private admin content</AdminShell>);

    expect(container.textContent).toContain('Admin access');
    expect(container.textContent).toContain('Private admin content');
    expect(
      Array.from(container.querySelectorAll('a[href="/admin"]')).some((link) =>
        link.textContent?.includes('Requests'),
      ),
    ).toBe(true);
    expect(container.querySelector('a[href="/admin/guides"]')?.textContent).toContain('Guides');

    await act(async () => root.render(<AuthNav />));
    expect(container.querySelector('a[href="/admin"]')?.textContent).toContain('Request queue');
    expect(container.querySelector('a[href="/login"]')).toBeNull();
    expect(container.querySelector('a[href="/signup"]')).toBeNull();
  });
});
