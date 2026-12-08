import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import RequestPage from '@/app/(custom)/request/page';
import { RequestDetail } from '@/components/custom/request-detail';
import { RequestForm } from '@/components/custom/request-form';
import { apiFetch } from '@/lib/api-client';

const mocks = vi.hoisted(() => ({ apiFetch: vi.fn() }));

vi.mock('@/lib/api-client', () => ({ apiFetch: mocks.apiFetch }));
vi.mock('@/lib/auth-client', () => ({
  useIsAdmin: () => true,
  useSession: () => ({ data: { user: { emailVerified: true } }, isPending: false }),
}));

const apiFetchMock = vi.mocked(apiFetch);
const publicOrigin = 'https://byteharbor.example.test';
const originalTitle = 'Wi-Fi trouble? Start with the safe checks.';
const guideUrl = `${publicOrigin}/wifi-help`;
const editedDetails = `Guide title: My edited Wi-Fi issue\nGuide URL: ${guideUrl}?source=visitor\nThe disconnect happens during calls.`;
const correctedDetails = `${editedDetails}\nIt began after a power outage.`;

const createdRequest = {
  id: 'request-123',
  requesterName: 'Taylor Reed',
  requesterEmail: 'taylor@example.test',
  requesterPhone: null,
  requesterType: 'individual',
  businessName: null,
  issueType: 'network',
  riskLevel: 'routine',
  deviceOrService: 'Home Wi-Fi',
  issueSummary: 'Connection drops on calls',
  issueDetails: correctedDetails,
  stepsTried: null,
  status: 'new',
  createdAt: '2026-11-25T12:00:00.000Z',
  requesterReceipt: 'sent',
  ownerNotification: 'sent',
};

const ownerRequest = {
  ...createdRequest,
  requesterPhone: '+1 415 555 0136',
  requesterType: 'small_business',
  businessName: 'Reed Studio',
  stepsTried: 'Restarted the router.\nChecked the connection on a second device.',
  internalNote: null,
  followUpDueDate: null,
};

let container: HTMLDivElement;
let root: Root;
let reportValidity: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  window.history.replaceState({}, '', `/request?guideTitle=${encodeURIComponent(originalTitle)}&guideUrl=${encodeURIComponent(guideUrl)}`);
  container = document.createElement('div');
  root = createRoot(container);
  apiFetchMock.mockReset();
  reportValidity = vi.spyOn(HTMLFormElement.prototype, 'reportValidity').mockReturnValue(true);
});

afterEach(async () => {
  await act(async () => root.unmount());
  reportValidity.mockRestore();
  window.history.replaceState({}, '', '/');
  vi.unstubAllGlobals();
});

function button(label: string): HTMLButtonElement {
  const match = Array.from(container.querySelectorAll('button')).find((item) =>
    item.textContent?.includes(label),
  );
  if (!match) throw new Error(`Missing button: ${label}`);
  return match;
}

function setValue(selector: string, value: string): void {
  const control = container.querySelector<HTMLInputElement | HTMLTextAreaElement>(selector);
  if (!control) throw new Error(`Missing control: ${selector}`);
  act(() => {
    const prototype = control instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set;
    setter?.call(control, value);
    control.dispatchEvent(new Event('input', { bubbles: true }));
    control.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

function detailValue(label: string): string | null {
  const term = Array.from(container.querySelectorAll('dt')).find(
    (element) => element.textContent === label,
  );
  return term?.parentElement?.querySelector('dd')?.textContent ?? null;
}

async function advance() {
  await act(async () => button('Continue').click());
}

async function submit() {
  const form = container.querySelector('form');
  if (!form) throw new Error('Missing request form');
  await act(async () => {
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await Promise.resolve();
  });
}

describe('support request guide context', () => {
  it('renders contact and issue fields from the saved request for its requested id', async () => {
    apiFetchMock.mockResolvedValue(ownerRequest as never);

    await act(async () => root.render(createElement(RequestDetail, { requestId: ownerRequest.id })));
    await act(async () => Promise.resolve());
    await act(async () => Promise.resolve());

    expect(apiFetchMock.mock.calls[0]?.[0]).toBe(`/api/requests/${ownerRequest.id}`);
    expect(detailValue('Name')).toBe(ownerRequest.requesterName);
    expect(detailValue('Email')).toBe(ownerRequest.requesterEmail);
    expect(detailValue('Requester type')).toBe('Small business');
    expect(detailValue('Phone')).toBe(ownerRequest.requesterPhone);
    expect(detailValue('Business name')).toBe(ownerRequest.businessName);
    expect(detailValue('Issue type')).toBe('Wi-Fi or network');
    expect(detailValue('Risk level')).toBe('Unresolved issue');
    expect(detailValue('Device or service')).toBe(ownerRequest.deviceOrService);
    expect(detailValue('Summary')).toBe(ownerRequest.issueSummary);
    expect(detailValue('Full details')).toBe(ownerRequest.issueDetails);
    expect(detailValue('Steps already tried')).toBe(ownerRequest.stepsTried);
    expect(detailValue('Full details')).toContain('Guide title: My edited Wi-Fi issue');
    expect(detailValue('Full details')).toContain(`Guide URL: ${guideUrl}?source=visitor`);
  });

  it('keeps direct /request behavior unchanged and preserves both safety reminders', async () => {
    const pageHtml = renderToStaticMarkup(createElement(RequestPage));
    expect(pageHtml).toContain(
      'Please do not include passwords, sign-in codes, payment details, or sensitive files.',
    );

    window.history.replaceState({}, '', '/request');
    await act(async () => root.render(createElement(RequestForm)));
    await advance();

    const details = container.querySelector<HTMLTextAreaElement>('#issueDetails');
    expect(details?.value).toBe('');
    expect(container.textContent).toContain(
      'Please do not share passwords, verification codes, or payment details. A description of what happened is enough for us to understand the issue.',
    );
  });

  it('keeps edited guide context through steps, validation correction, submission, notification, and owner detail', async () => {
    await act(async () => root.render(createElement(RequestForm)));
    await act(async () => Promise.resolve());
    await advance();

    const prefilled = container.querySelector<HTMLTextAreaElement>('#issueDetails');
    expect(prefilled?.value).toContain(`Guide title: ${originalTitle}`);
    expect(prefilled?.value).toContain(`Guide URL: ${guideUrl}`);
    expect(container.textContent).toContain(
      'Please do not share passwords, verification codes, or payment details. A description of what happened is enough for us to understand the issue.',
    );

    setValue('#issueDetails', editedDetails);
    setValue('#deviceOrService', 'Home Wi-Fi');
    setValue('#issueSummary', 'Connection drops on calls');
    await act(async () => button('Back').click());
    await advance();
    expect(container.querySelector<HTMLTextAreaElement>('#issueDetails')?.value).toBe(editedDetails);
    await advance();
    setValue('#requesterName', 'Taylor Reed');
    setValue('#requesterEmail', 'taylor@example.test');

    apiFetchMock
      .mockRejectedValueOnce(
        Object.assign(new Error('Validation failed'), {
          cause: { errors: { issueDetails: 'Add more detail.' } },
        }),
      )
      .mockResolvedValueOnce(createdRequest as never);
    await submit();

    expect(container.textContent).toContain('Add more detail.');
    expect(container.querySelector<HTMLTextAreaElement>('#issueDetails')?.value).toBe(editedDetails);
    expect(container.textContent).toContain(
      'Please do not share passwords, verification codes, or payment details. A description of what happened is enough for us to understand the issue.',
    );

    setValue('#issueDetails', correctedDetails);
    await advance();
    await submit();

    const firstPayload = JSON.parse(String(apiFetchMock.mock.calls[0]?.[1]?.body)) as {
      issueDetails: string;
    };
    const retryPayload = JSON.parse(String(apiFetchMock.mock.calls[1]?.[1]?.body)) as {
      issueDetails: string;
    };
    expect(firstPayload.issueDetails).toBe(editedDetails);
    expect(retryPayload.issueDetails).toBe(correctedDetails);
    expect(container.textContent).toContain('Request saved');

    apiFetchMock.mockReset().mockResolvedValue(ownerRequest as never);
    await act(async () => root.render(<RequestDetail requestId="request-123" />));
    await act(async () => Promise.resolve());
    await act(async () => Promise.resolve());
    const ownerDetails = container.querySelector('.bh-request-preserve-text');
    expect(ownerDetails?.textContent).toBe(correctedDetails);
    expect(ownerDetails?.textContent).toContain('Guide title: My edited Wi-Fi issue');
    expect(ownerDetails?.textContent).toContain(`Guide URL: ${guideUrl}?source=visitor`);
  });
});
