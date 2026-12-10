import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GuideLibrary } from '@/components/custom/guide-library';
import { apiFetch } from '@/lib/api-client';
import { toast } from 'sonner';

vi.mock('@/lib/api-client', () => ({ apiFetch: vi.fn() }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const apiFetchMock = vi.mocked(apiFetch);
const savedDraft = {
  id: 'guide-1',
  title: 'Saved troubleshooting guide',
  body: 'Check the connection, then restart the device.',
  status: 'draft' as const,
  createdAt: '2026-11-25T10:00:00.000Z',
};
const secondDraft = {
  id: 'guide-2',
  title: 'Second saved guide',
  body: 'Inspect the power source before replacing equipment.',
  status: 'draft' as const,
  createdAt: '2026-11-24T10:00:00.000Z',
};

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  container = document.createElement('div');
  root = createRoot(container);
  apiFetchMock.mockReset();
  vi.mocked(toast.success).mockReset();
  vi.mocked(toast.error).mockReset();
  apiFetchMock.mockImplementation((path, init) =>
    Promise.resolve(
      path === '/api/admin/guides' && init?.method === 'POST'
        ? (savedDraft as never)
        : ({ items: [] } as never),
    ),
  );
});

afterEach(async () => {
  await act(async () => root.unmount());
  vi.unstubAllGlobals();
});

async function renderLibrary() {
  await act(async () => root.render(<GuideLibrary />));
  await act(async () => Promise.resolve());
}

function editButtons() {
  return Array.from(container.querySelectorAll('button')).filter((button) =>
    /edit draft|editing draft/i.test(button.textContent ?? ''),
  );
}

function setFieldValue(name: 'title' | 'body', value: string) {
  const field = container.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[name="${name}"]`);
  if (!field) throw new Error(`Missing ${name} field`);
  act(() => {
    const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value')?.set;
    setter?.call(field, value);
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

async function submitForm() {
  await act(async () => {
    container.querySelector('form')?.dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true }),
    );
    await Promise.resolve();
    await Promise.resolve();
  });
}

describe('guide draft library UI', () => {
  it('keeps the create-first-draft flow and lists the saved draft for later editing', async () => {
    const createdDraft = {
      ...savedDraft,
      title: 'New router troubleshooting guide',
      body: 'Confirm the router has power before checking its connection.',
    };
    apiFetchMock
      .mockResolvedValueOnce({ items: [] } as never)
      .mockResolvedValueOnce(createdDraft as never)
      .mockResolvedValueOnce({ items: [createdDraft] } as never);
    await renderLibrary();

    expect(container.textContent).toContain('No guide drafts yet');
    await act(async () => {
      Array.from(container.querySelectorAll('button'))
        .find((button) => button.textContent?.includes('Create first draft'))
        ?.click();
    });

    expect(container.querySelector('input[name="title"]')).not.toBeNull();
    expect(container.querySelector('textarea[name="body"]')).not.toBeNull();
    setFieldValue('title', createdDraft.title);
    setFieldValue('body', createdDraft.body);
    await submitForm();

    expect(container.textContent).toContain(createdDraft.title);
    expect(container.textContent).toContain(createdDraft.body);
    expect(editButtons()).toHaveLength(1);
    await act(async () => editButtons()[0]?.click());
    expect(container.querySelector<HTMLInputElement>('input[name="title"]')?.value).toBe(
      createdDraft.title,
    );
    expect(container.querySelector<HTMLTextAreaElement>('textarea[name="body"]')?.value).toBe(
      createdDraft.body,
    );
  });

  it('shows inline field errors when the title and body are empty', async () => {
    await renderLibrary();
    await act(async () => {
      Array.from(container.querySelectorAll('button'))
        .find((button) => button.textContent?.includes('Create first draft'))
        ?.click();
    });
    await submitForm();

    expect(container.textContent).toContain('Enter a title.');
    expect(container.textContent).toContain('Enter the guide body.');
    expect(apiFetchMock).toHaveBeenCalledTimes(1);
  });

  it('loads the selected draft values, edits both fields, and refreshes saved library content', async () => {
    const updatedSecond = {
      ...secondDraft,
      title: 'Updated power troubleshooting guide',
      body: 'Check the outlet, then test the power adapter.',
    };
    apiFetchMock
      .mockResolvedValueOnce({ items: [savedDraft, secondDraft] } as never)
      .mockResolvedValueOnce(updatedSecond as never)
      .mockResolvedValueOnce({ items: [savedDraft, updatedSecond] } as never);
    await renderLibrary();

    await act(async () => editButtons()[0]?.click());
    expect(container.querySelector<HTMLInputElement>('input[name="title"]')?.value).toBe(
      savedDraft.title,
    );
    expect(container.querySelector<HTMLTextAreaElement>('textarea[name="body"]')?.value).toBe(
      savedDraft.body,
    );

    await act(async () => editButtons()[1]?.click());
    expect(container.querySelector<HTMLInputElement>('input[name="title"]')?.value).toBe(
      secondDraft.title,
    );
    expect(container.querySelector<HTMLTextAreaElement>('textarea[name="body"]')?.value).toBe(
      secondDraft.body,
    );

    setFieldValue('title', updatedSecond.title);
    setFieldValue('body', updatedSecond.body);
    await submitForm();

    expect(apiFetchMock).toHaveBeenNthCalledWith(
      2,
      '/api/admin/guides',
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({ id: secondDraft.id, title: updatedSecond.title, body: updatedSecond.body }),
      }),
    );
    expect(container.textContent).toContain(savedDraft.title);
    expect(container.textContent).toContain(savedDraft.body);
    expect(container.textContent).toContain(updatedSecond.title);
    expect(container.textContent).toContain(updatedSecond.body);
    expect(container.textContent).not.toContain(secondDraft.title);
    expect(vi.mocked(toast.success)).toHaveBeenCalledWith('Guide draft saved.');
  });

  it('shows a save failure without clearing the selected draft or claiming success', async () => {
    apiFetchMock.mockResolvedValueOnce({ items: [savedDraft] } as never);
    await renderLibrary();
    await act(async () => editButtons()[0]?.click());
    setFieldValue('title', 'Changed title');
    setFieldValue('body', 'Changed body');
    apiFetchMock.mockRejectedValueOnce(new Error('save failed'));

    await submitForm();

    expect(container.querySelector<HTMLInputElement>('input[name="title"]')?.value).toBe(
      'Changed title',
    );
    expect(container.querySelector<HTMLTextAreaElement>('textarea[name="body"]')?.value).toBe(
      'Changed body',
    );
    expect(vi.mocked(toast.error)).toHaveBeenCalledWith(
      'Could not save the guide draft. Please try again.',
    );
    expect(vi.mocked(toast.success)).not.toHaveBeenCalled();
  });

  it('renders saved drafts with an edit action and no publish or withdraw controls', async () => {
    apiFetchMock.mockResolvedValueOnce({ items: [savedDraft] } as never);
    await renderLibrary();

    expect(container.textContent).toContain(savedDraft.title);
    expect(container.textContent).toContain(savedDraft.body);
    expect(container.textContent).toContain('New draft');
    expect(editButtons()).toHaveLength(1);
    expect(container.textContent).not.toMatch(/publish|withdraw/i);
  });
});
