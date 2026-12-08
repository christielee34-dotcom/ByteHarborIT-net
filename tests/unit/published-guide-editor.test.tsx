import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GuideLibrary } from '@/components/custom/guide-library';
import { PublishedGuideEditor } from '@/components/custom/published-guide-editor';
import { apiFetch } from '@/lib/api-client';
import { toast } from 'sonner';

vi.mock('@/lib/api-client', () => ({ apiFetch: vi.fn() }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const apiFetchMock = vi.mocked(apiFetch);
const savedDraft = {
  id: 'draft-1',
  title: 'Router connection checks',
  body: 'Check the modem lights.\nRestart the router.',
  status: 'draft' as const,
  createdAt: '2026-11-25T10:00:00.000Z',
};
const anotherDraft = {
  id: 'draft-2',
  title: 'Small business printer checks',
  body: 'Check the printer connection.\nConfirm the selected printer.',
  status: 'draft' as const,
  createdAt: '2026-11-24T10:00:00.000Z',
};
const retainedSource = {
  label: 'Router support',
  url: 'https://support.example.test/router',
};
const savedPublication = {
  id: 'published-1',
  slug: 'router-connection-checks',
  title: savedDraft.title,
  description: 'Careful checks for a home router.',
  audience: 'Home users',
  body: savedDraft.body,
  sources: [],
  isPublished: true,
  publishedAt: '2026-11-25T10:05:00.000Z',
  updatedAt: '2026-11-25T10:05:00.000Z',
};

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  container = document.createElement('div');
  root = createRoot(container);
  vi.mocked(toast.success).mockReset();
  vi.mocked(toast.error).mockReset();
  apiFetchMock.mockReset().mockImplementation((path) => {
    if (path === '/api/admin/guides') return Promise.resolve({ items: [savedDraft] } as never);
    if (path === '/api/admin/published-guides') return Promise.resolve({ items: [] } as never);
    if (path.includes('/preview?')) {
      return Promise.resolve({
        id: savedDraft.id,
        slug: 'router-connection-checks',
        title: savedDraft.title,
        body: savedDraft.body,
        sources: [retainedSource],
      } as never);
    }
    return Promise.resolve(savedPublication as never);
  });
});

afterEach(async () => {
  await act(async () => root.unmount());
  vi.unstubAllGlobals();
});

async function renderEditor() {
  await act(async () =>
    root.render(<PublishedGuideEditor publicOrigin="https://byteharbor.example.test" />),
  );
  await act(async () => Promise.resolve());
  await act(async () => Promise.resolve());
}

async function renderEditorWithLibrary() {
  await act(async () =>
    root.render(
      <>
        <PublishedGuideEditor publicOrigin="https://byteharbor.example.test" />
        <GuideLibrary />
      </>,
    ),
  );
  await flushEffects();
}

function chooseDraft(draftId = savedDraft.id) {
  const field = container.querySelector<HTMLSelectElement>('select[name="draftId"]');
  if (!field) throw new Error('Missing saved draft selector');
  act(() => {
    field.value = draftId;
    field.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

function clickButton(label: string) {
  const button = Array.from(container.querySelectorAll('button')).find(
    (item) => item.textContent?.trim() === label,
  );
  if (!button) throw new Error(`Missing ${label} button`);
  act(() => button.click());
}

function normalizedText(value: string | null | undefined): string {
  return value?.replace(/\s+/g, ' ').trim() ?? '';
}

async function flushEffects() {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
  });
}

function setFieldValue(name: string, value: string) {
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
    await Promise.resolve();
  });
}

describe('published guide editor', () => {
  it('previews persisted guide fields with current publishing details and retained sources in the reader layout', async () => {
    await renderEditor();
    chooseDraft();

    await act(async () => {
      clickButton('Preview saved guide');
      await Promise.resolve();
      await Promise.resolve();
    });

    const preview = container.querySelector('.bh-guide-private-preview');
    expect(preview?.querySelector('.bh-browser-guide-header h1')?.textContent).toBe(savedDraft.title);
    expect(preview?.querySelector('.bh-wifi-lede')?.textContent).toBe(
      'Example guide summary — replace before publishing.',
    );
    expect(preview?.querySelector('.bh-browser-guide-audience')?.textContent).toBe(
      'Example audience — replace before publishing.',
    );
    setFieldValue('description', 'Safe first checks for a home router.');
    setFieldValue('audience', 'US individuals and small businesses');
    expect(preview?.querySelector('.bh-wifi-lede')?.textContent).toBe(
      'Safe first checks for a home router.',
    );
    expect(preview?.querySelector('.bh-browser-guide-audience')?.textContent).toBe(
      'US individuals and small businesses',
    );
    expect(preview?.querySelector('.bh-browser-guide-article')?.textContent).toContain(
      normalizedText(savedDraft.body),
    );
    expect(preview?.querySelector(`a[href="${retainedSource.url}"]`)?.textContent).toBe(
      retainedSource.label,
    );
    expect(apiFetchMock).toHaveBeenCalledWith(
      '/api/admin/guides/draft-1/preview?slug=router-connection-checks&refresh=0',
      expect.objectContaining({ cache: 'no-store' }),
    );
    expect(apiFetchMock).not.toHaveBeenCalledWith('/api/admin/guides/publish', expect.anything());
  });

  it('uses saved title and body even while the draft editor has unsaved changes', async () => {
    await renderEditorWithLibrary();
    clickButton('Edit draft');
    setFieldValue('title', 'Unsaved title that must stay out of preview');
    setFieldValue('body', 'Unsaved body that must stay out of preview');
    chooseDraft();

    await act(async () => {
      clickButton('Preview saved guide');
      await Promise.resolve();
      await Promise.resolve();
    });

    const preview = container.querySelector('.bh-guide-private-preview');
    expect(preview?.querySelector('h1')?.textContent).toBe(savedDraft.title);
    expect(normalizedText(preview?.textContent)).toContain(normalizedText(savedDraft.body));
    expect(preview?.textContent).not.toContain('Unsaved title that must stay out of preview');
    expect(preview?.textContent).not.toContain('Unsaved body that must stay out of preview');
    expect(container.querySelector<HTMLInputElement>('input[name="title"]')?.value).toBe(
      'Unsaved title that must stay out of preview',
    );
    expect(container.querySelector<HTMLTextAreaElement>('textarea[name="body"]')?.value).toBe(
      'Unsaved body that must stay out of preview',
    );
  });

  it('clears the previous preview when switching to a draft whose saved preview is unavailable', async () => {
    apiFetchMock.mockImplementation((path) => {
      if (path === '/api/admin/guides') {
        return Promise.resolve({ items: [savedDraft, anotherDraft] } as never);
      }
      if (path === '/api/admin/published-guides') return Promise.resolve({ items: [] } as never);
      if (path.includes('draft-2/preview')) return Promise.reject(new Error('Draft unavailable'));
      return Promise.resolve({
        id: savedDraft.id,
        slug: 'router-connection-checks',
        title: savedDraft.title,
        body: savedDraft.body,
        sources: [retainedSource],
      } as never);
    });

    await renderEditor();
    chooseDraft();
    await act(async () => {
      clickButton('Preview saved guide');
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(container.querySelector('.bh-guide-private-preview')?.textContent).toContain(
      normalizedText(savedDraft.body),
    );

    chooseDraft(anotherDraft.id);
    await flushEffects();

    expect(container.querySelector('[role="alert"]')?.textContent).toContain(
      'This saved draft preview could not be loaded.',
    );
    expect(container.querySelector('.bh-guide-private-preview')).toBeNull();
    expect(container.textContent).not.toContain(savedDraft.body);
    expect(container.textContent).toContain(anotherDraft.title);
  });

  it('can preview any saved draft by requesting the selected draft id', async () => {
    apiFetchMock.mockImplementation((path) => {
      if (path === '/api/admin/guides') {
        return Promise.resolve({ items: [savedDraft, anotherDraft] } as never);
      }
      if (path === '/api/admin/published-guides') return Promise.resolve({ items: [] } as never);
      if (path.includes('/preview?')) {
        return Promise.resolve({
          id: anotherDraft.id,
          slug: 'small-business-printer-checks',
          title: anotherDraft.title,
          body: anotherDraft.body,
          sources: [],
        } as never);
      }
      return Promise.resolve(savedPublication as never);
    });
    await renderEditor();
    chooseDraft(anotherDraft.id);

    await act(async () => {
      clickButton('Preview saved guide');
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(container.querySelector('.bh-guide-private-preview h1')?.textContent).toBe(
      anotherDraft.title,
    );
    expect(container.querySelector('.bh-guide-private-preview')?.textContent).toContain(
      normalizedText(anotherDraft.body),
    );
    expect(apiFetchMock).toHaveBeenCalledWith(
      '/api/admin/guides/draft-2/preview?slug=small-business-printer-checks&refresh=0',
      expect.objectContaining({ cache: 'no-store' }),
    );
  });

  it('selects a saved draft, derives its slug, and shows its public URL after persistence succeeds', async () => {
    await renderEditor();
    expect(container.querySelector('a[href="/router-connection-checks"]')).toBeNull();

    chooseDraft();

    expect(container.textContent).toContain(savedDraft.title);
    expect(container.textContent).toContain(savedDraft.body);
    expect(container.querySelector<HTMLInputElement>('input[name="slug"]')?.value).toBe(
      'router-connection-checks',
    );
    expect(container.querySelector<HTMLTextAreaElement>('textarea[name="description"]')?.value).toBe(
      'Example guide summary — replace before publishing.',
    );
    expect(container.querySelector<HTMLInputElement>('input[name="audience"]')?.value).toBe(
      'Example audience — replace before publishing.',
    );

    setFieldValue('description', 'Careful checks for a home router.');
    setFieldValue('audience', 'Home users');
    await submitForm();

    expect(apiFetchMock).toHaveBeenCalledWith(
      '/api/admin/guides/publish',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          draftId: savedDraft.id,
          slug: 'router-connection-checks',
          description: 'Careful checks for a home router.',
          audience: 'Home users',
          sources: [],
        }),
      }),
    );
    expect(container.querySelector('a[href="/router-connection-checks"]')).not.toBeNull();
    expect(vi.mocked(toast.success)).toHaveBeenCalledWith('Guide published.');
  });

  it('keeps the selected draft private and shows failure feedback when publication persistence fails', async () => {
    apiFetchMock.mockImplementation((path) => {
      if (path === '/api/admin/guides') return Promise.resolve({ items: [savedDraft] } as never);
      if (path === '/api/admin/published-guides') return Promise.resolve({ items: [] } as never);
      return Promise.reject(new Error('database unavailable'));
    });
    await renderEditor();
    chooseDraft();
    await submitForm();

    expect(container.textContent).toContain(savedDraft.title);
    expect(container.textContent).not.toContain('Guide published');
    expect(container.querySelector('a[href="/router-connection-checks"]')).toBeNull();
    expect(vi.mocked(toast.error)).toHaveBeenCalledWith(
      'Could not publish this guide. Your draft is still private.',
    );
    expect(vi.mocked(toast.success)).not.toHaveBeenCalled();
  });

  it('blocks invalid public metadata before making a publish request', async () => {
    await renderEditor();
    chooseDraft();
    setFieldValue('slug', 'guides');
    await submitForm();

    expect(container.textContent).toContain('This URL is already used by a ByteHarbor page.');
    expect(apiFetchMock).not.toHaveBeenCalledWith(
      '/api/admin/guides/publish',
      expect.anything(),
    );
  });

  it('withdraws a published guide, updates its private inventory state, and confirms success', async () => {
    apiFetchMock.mockImplementation((path) =>
      Promise.resolve(
        path === '/api/admin/guides'
          ? ({ items: [savedDraft] } as never)
          : path === '/api/admin/published-guides'
            ? ({ items: [{ ...savedPublication, sources: [
                { label: 'Official help', url: 'https://support.example.test/router' },
              ] }] } as never)
            : ({ ...savedPublication, isPublished: false } as never),
      ),
    );
    await renderEditor();

    expect(container.textContent).toContain('Public at');
    expect(container.querySelector('a[href="/router-connection-checks"]')).not.toBeNull();
    const withdrawButton = Array.from(container.querySelectorAll('button')).find((button) =>
      button.textContent?.includes('Withdraw guide'),
    );
    expect(withdrawButton).not.toBeUndefined();

    await act(async () => {
      withdrawButton?.click();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(apiFetchMock).toHaveBeenCalledWith(
      '/api/admin/published-guides/published-1/withdraw',
      expect.objectContaining({ method: 'POST' }),
    );
    expect(container.textContent).toContain('Unpublished · not public at /router-connection-checks');
    expect(container.textContent).toContain('Content and source links are retained.');
    expect(container.querySelector('a[href="/router-connection-checks"]')).toBeNull();
    expect(vi.mocked(toast.success)).toHaveBeenCalledWith('Guide withdrawn from public access.');
  });

  it('keeps the displayed guide public and reports failure when withdrawal fails', async () => {
    apiFetchMock.mockImplementation((path) => {
      if (path === '/api/admin/guides') return Promise.resolve({ items: [savedDraft] } as never);
      if (path === '/api/admin/published-guides') {
        return Promise.resolve({ items: [{ ...savedPublication, isPublished: true }] } as never);
      }
      return Promise.reject(new Error('database unavailable'));
    });
    await renderEditor();

    const withdrawButton = Array.from(container.querySelectorAll('button')).find((button) =>
      button.textContent?.includes('Withdraw guide'),
    );
    await act(async () => {
      withdrawButton?.click();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(container.textContent).toContain('Public at');
    expect(container.querySelector('a[href="/router-connection-checks"]')).not.toBeNull();
    expect(container.textContent).not.toContain('Unpublished · not public');
    expect(vi.mocked(toast.error)).toHaveBeenCalledWith(
      'Could not withdraw this guide. Its published state was not changed.',
    );
    expect(vi.mocked(toast.success)).not.toHaveBeenCalled();
  });

  it('republishes a retained guide from its saved draft using the same slug and inventory row', async () => {
    apiFetchMock.mockImplementation((path) =>
      Promise.resolve(
        path === '/api/admin/guides'
          ? ({ items: [savedDraft] } as never)
          : path === '/api/admin/published-guides'
            ? ({ items: [{ ...savedPublication, isPublished: false }] } as never)
            : (savedPublication as never),
      ),
    );
    await renderEditor();

    expect(container.textContent).toContain('Unpublished · not public at /router-connection-checks');
    expect(container.querySelector('a[href="/router-connection-checks"]')).toBeNull();
    chooseDraft();

    expect(container.querySelector<HTMLInputElement>('input[name="slug"]')?.value).toBe(
      'router-connection-checks',
    );
    expect(container.querySelector<HTMLTextAreaElement>('textarea[name="description"]')?.value).toBe(
      savedPublication.description,
    );
    await submitForm();

    expect(apiFetchMock).toHaveBeenCalledWith(
      '/api/admin/guides/publish',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          draftId: savedDraft.id,
          slug: savedPublication.slug,
          description: savedPublication.description,
          audience: savedPublication.audience,
          sources: [],
        }),
      }),
    );
    expect(container.textContent).toContain('Public at');
    expect(container.querySelector('a[href="/router-connection-checks"]')).not.toBeNull();
    expect(container.textContent).not.toContain('Unpublished · not public');
    expect(vi.mocked(toast.success)).toHaveBeenCalledWith('Guide published.');
  });
});
