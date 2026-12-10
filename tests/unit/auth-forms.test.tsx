import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SignInForm } from '@/components/custom/sign-in-form';
import { SignUpForm } from '@/components/custom/sign-up-form';

const mocks = vi.hoisted(() => ({
  signInEmail: vi.fn(),
  signUpEmail: vi.fn(),
  replace: vi.fn(),
}));

vi.mock('@/lib/auth-client', () => ({
  signIn: { email: mocks.signInEmail },
  signUp: { email: mocks.signUpEmail },
}));

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: mocks.replace }) }));

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  container = document.createElement('div');
  root = createRoot(container);
  mocks.signInEmail.mockReset();
  mocks.signUpEmail.mockReset();
  mocks.replace.mockReset();
});

afterEach(async () => {
  await act(async () => root.unmount());
  vi.unstubAllGlobals();
});

async function renderForm(form: React.ReactNode) {
  await act(async () => root.render(form));
}

async function enterValue(id: string, value: string) {
  const input = container.querySelector<HTMLInputElement>(`#${id}`);
  if (!input) throw new Error(`Missing input ${id}`);
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
  if (!setter) throw new Error('Input value setter is unavailable');
  await act(async () => {
    setter.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

async function submitForm() {
  const form = container.querySelector('form');
  if (!form) throw new Error('Missing form');
  await act(async () => {
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  });
}

describe('email and password authentication forms', () => {
  it('sends sign-in credentials and routes a successful sign-in to the admin area', async () => {
    mocks.signInEmail.mockResolvedValue({ error: null });
    await renderForm(<SignInForm />);
    await enterValue('sign-in-email', 'owner@example.test');
    await enterValue('sign-in-password', 'synthetic-test-password');

    await submitForm();

    expect(mocks.signInEmail).toHaveBeenCalledWith({
      email: 'owner@example.test',
      password: 'synthetic-test-password',
    });
    expect(mocks.replace).toHaveBeenCalledWith('/admin');
    expect(container.querySelector('[role="alert"]')).toBeNull();
  });

  it('shows an authentication failure and does not route to admin', async () => {
    mocks.signInEmail.mockResolvedValue({ error: { message: 'Invalid email or password' } });
    await renderForm(<SignInForm />);
    await enterValue('sign-in-email', 'owner@example.test');
    await enterValue('sign-in-password', 'wrong-test-password');

    await submitForm();

    expect(container.querySelector('[role="alert"]')?.textContent).toContain(
      'Invalid email or password',
    );
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it('requests email verification on signup and confirms the next sign-in step', async () => {
    mocks.signUpEmail.mockResolvedValue({ error: null });
    await renderForm(<SignUpForm />);
    await enterValue('sign-up-name', 'Test Owner');
    await enterValue('sign-up-email', 'owner@example.test');
    await enterValue('sign-up-password', 'synthetic-test-password');

    await submitForm();

    expect(mocks.signUpEmail).toHaveBeenCalledWith({
      name: 'Test Owner',
      email: 'owner@example.test',
      password: 'synthetic-test-password',
      callbackURL: '/admin',
    });
    expect(container.textContent).toContain('Check your email');
    expect(container.textContent).toContain('then sign in to open the private admin area');
  });

  it('shows signup failures without claiming that verification was sent', async () => {
    mocks.signUpEmail.mockResolvedValue({ error: { message: 'Email is already registered' } });
    await renderForm(<SignUpForm />);
    await enterValue('sign-up-name', 'Test Owner');
    await enterValue('sign-up-email', 'owner@example.test');
    await enterValue('sign-up-password', 'synthetic-test-password');

    await submitForm();

    expect(container.querySelector('[role="alert"]')?.textContent).toContain(
      'Email is already registered',
    );
    expect(container.textContent).not.toContain('Check your email');
  });
});
