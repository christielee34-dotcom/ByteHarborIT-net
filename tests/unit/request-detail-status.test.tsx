// @polsia:user-owned
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RequestDetail } from '@/components/custom/request-detail';
import { apiFetch } from '@/lib/api-client';
import {
  SupportRequestStatusUpdate,
  type SupportRequestDetailData,
} from '@/lib/contracts/support-request';

const mocks = vi.hoisted(() => ({
  isAdmin: { value: true },
  session: { value: { user: { emailVerified: true } } as { user: { emailVerified: boolean } } | null },
  success: vi.fn(),
  error: vi.fn(),
}));

vi.mock('@/lib/api-client', () => ({ apiFetch: vi.fn() }));
vi.mock('@/lib/auth-client', () => ({
  useIsAdmin: () => mocks.isAdmin.value,
  useSession: () => ({ data: mocks.session.value, isPending: false }),
}));
vi.mock('sonner', () => ({ toast: { success: mocks.success, error: mocks.error } }));

const apiFetchMock = vi.mocked(apiFetch);
let container: HTMLDivElement;
let root: Root;

function requestWithStatus(status: 'new' | 'contacted'): SupportRequestDetailData {
  return {
    id: 'request-1',
    requesterName: 'Sample Customer',
    requesterEmail: 'customer@example.test',
    requesterPhone: null,
    requesterType: 'individual',
    businessName: null,
    issueType: 'network',
    riskLevel: 'routine',
    deviceOrService: 'Home Wi-Fi',
    device: 'Laptop',
    operatingSystem: 'Windows 11',
    issueSummary: 'Connection drops during calls',
    issueDetails: 'The wireless connection drops several times during video calls.',
    stepsTried: null,
    internalNote: null,
    followUpDueDate: null,
    status,
    createdAt: '2026-11-25T12:00:00.000Z',
    completedAt: null,
    ownerNotifiedAt: null,
    paymentLinkUrl: null,
    paymentLinkStatus: null,
  };
}

function statusSelect() {
  const select = container.querySelector<HTMLSelectElement>('#request-follow-up-status');
  if (!select) throw new Error('Status select was not rendered for the verified admin.');
  return select;
}

function statusSaveButton() {
  const button = Array.from(container.querySelectorAll('button')).find((item) =>
    ['Save status', 'Retry save', 'Saving status…'].includes(item.textContent?.trim() ?? ''),
  );
  if (!button) throw new Error('Status save button was not rendered for the verified admin.');
  return button;
}

function requestedStatus(body: BodyInit | null | undefined) {
  if (typeof body !== 'string') throw new Error('Expected a JSON status request body.');
  return SupportRequestStatusUpdate.parse(JSON.parse(body)).status;
}

async function renderDetail() {
  await act(async () => {
    root.render(<RequestDetail requestId="request-1" />);
    await Promise.resolve();
    await Promise.resolve();
  });
}

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  container = document.createElement('div');
  root = createRoot(container);
  mocks.isAdmin.value = true;
  mocks.session.value = { user: { emailVerified: true } };
  mocks.success.mockReset();
  mocks.error.mockReset();
  apiFetchMock.mockReset().mockResolvedValue(requestWithStatus('new') as never);
});

afterEach(async () => {
  await act(async () => root.unmount());
  vi.unstubAllGlobals();
});

describe('private request detail status controls', () => {
  it('shows device and operating system with separate labels and legacy fallbacks', async () => {
    apiFetchMock.mockResolvedValue({
      ...requestWithStatus('new'),
      device: 'Desktop PC',
      operatingSystem: 'Ubuntu Linux',
    } as never);

    await renderDetail();
    const deviceLabel = Array.from(container.querySelectorAll('dt')).find(
      (item) => item.textContent === 'Device',
    );
    const operatingSystemLabel = Array.from(container.querySelectorAll('dt')).find(
      (item) => item.textContent === 'Operating system',
    );
    expect(deviceLabel?.nextElementSibling?.textContent).toBe('Desktop PC');
    expect(operatingSystemLabel?.nextElementSibling?.textContent).toBe('Ubuntu Linux');

    await act(async () => root.render(null));
    apiFetchMock.mockResolvedValue({
      ...requestWithStatus('new'),
      device: undefined,
      operatingSystem: undefined,
    } as never);
    await renderDetail();
    const legacyValues = Array.from(container.querySelectorAll('dt'))
      .filter((item) => ['Device', 'Operating system'].includes(item.textContent ?? ''))
      .map((item) => item.nextElementSibling?.textContent);
    expect(legacyValues).toEqual(['Not provided', 'Not provided']);
  });

  it('shows persisted status, saves either choice, and reloads the persisted value', async () => {
    let stored = requestWithStatus('new');
    apiFetchMock.mockImplementation(async (_input, options) => {
      if (options?.method === 'PATCH') {
        stored = { ...stored, status: requestedStatus(options.body) };
      }
      return stored as never;
    });

    await renderDetail();
    expect(container.querySelector('.bh-queue-status')?.textContent).toBe('New');

    await act(async () => {
      statusSelect().value = 'contacted';
      statusSelect().dispatchEvent(new Event('change', { bubbles: true }));
    });
    await act(async () => {
      statusSaveButton().click();
      await Promise.resolve();
    });
    expect(container.querySelector('.bh-queue-status')?.textContent).toBe('Contacted');
    expect(container.textContent).toContain('Follow-up status saved.');

    await act(async () => root.render(null));
    await renderDetail();
    expect(container.querySelector('.bh-queue-status')?.textContent).toBe('Contacted');

    await act(async () => {
      statusSelect().value = 'new';
      statusSelect().dispatchEvent(new Event('change', { bubbles: true }));
    });
    await act(async () => {
      statusSaveButton().click();
      await Promise.resolve();
    });
    expect(container.querySelector('.bh-queue-status')?.textContent).toBe('New');
    expect(apiFetchMock).toHaveBeenCalledWith(
      '/api/requests/request-1',
      expect.objectContaining({ method: 'PATCH', body: JSON.stringify({ status: 'new' }) }),
    );
  });

  it('shows progress and preserves the unsaved choice after a failed save for retry', async () => {
    let rejectFirstSave: (error: Error) => void = () => {};
    const firstSave = new Promise<SupportRequestDetailData>((_resolve, reject) => {
      rejectFirstSave = reject;
    });
    let stored = requestWithStatus('new');
    let saveCount = 0;
    apiFetchMock.mockImplementation(async (_input, options) => {
      if (options?.method === 'PATCH') {
        saveCount += 1;
        if (saveCount === 1) return firstSave as never;
        stored = { ...stored, status: requestedStatus(options.body) };
      }
      return stored as never;
    });

    await renderDetail();
    await act(async () => {
      statusSelect().value = 'contacted';
      statusSelect().dispatchEvent(new Event('change', { bubbles: true }));
    });
    await act(async () => {
      statusSaveButton().click();
      await Promise.resolve();
    });

    expect(statusSaveButton().textContent).toBe('Saving status…');
    expect(statusSelect().disabled).toBe(true);
    expect(container.querySelector('.bh-queue-status')?.textContent).toBe('New');

    await act(async () => {
      rejectFirstSave(new Error('Network error'));
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(statusSelect().value).toBe('contacted');
    expect(container.querySelector('.bh-queue-status')?.textContent).toBe('New');
    expect(container.querySelector('[role="alert"]')?.textContent).toContain(
      'Your selection is still here',
    );
    expect(mocks.error).toHaveBeenCalled();

    await act(async () => {
      statusSaveButton().click();
      await Promise.resolve();
    });
    expect(container.querySelector('.bh-queue-status')?.textContent).toBe('Contacted');
    expect(saveCount).toBe(2);
  });

  it('does not render the status editor for an unverified or non-admin session', async () => {
    mocks.isAdmin.value = false;
    mocks.session.value = { user: { emailVerified: true } };
    await renderDetail();
    expect(container.querySelector('#request-follow-up-status')).toBeNull();

    await act(async () => root.render(null));
    mocks.isAdmin.value = true;
    mocks.session.value = { user: { emailVerified: false } };
    await renderDetail();
    expect(container.querySelector('#request-follow-up-status')).toBeNull();
  });
});
