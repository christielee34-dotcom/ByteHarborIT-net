import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RequestForm } from '@/components/custom/request-form';
import { apiFetch } from '@/lib/api-client';
import { SupportRequestCreated } from '@/lib/contracts/support-request';

vi.mock('@/lib/api-client', () => ({ apiFetch: vi.fn() }));

const apiFetchMock = vi.mocked(apiFetch);
let container: HTMLDivElement;
let root: Root;

function button(label: string): HTMLButtonElement {
  const found = Array.from(container.querySelectorAll('button')).find(
    (candidate) => candidate.textContent?.trim() === label,
  );
  if (!found) throw new Error(`Could not find the ${label} button.`);
  return found;
}

function fill(selector: string, value: string) {
  const control = container.querySelector<HTMLInputElement | HTMLTextAreaElement>(selector);
  if (!control) throw new Error(`Could not find form control ${selector}.`);
  act(() => {
    const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(control), 'value')?.set;
    setter?.call(control, value);
    control.dispatchEvent(new Event('input', { bubbles: true }));
    control.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

async function renderForm() {
  await act(async () => {
    root.render(<RequestForm />);
    await Promise.resolve();
  });
  const form = container.querySelector('form');
  if (!form) throw new Error('The support request form was not rendered.');
  vi.spyOn(form, 'reportValidity').mockReturnValue(true);
}

async function fillAndAdvanceToContact() {
  await renderForm();
  const smallBusiness = container.querySelector<HTMLInputElement>(
    'input[name="requesterType"][value="small_business"]',
  );
  if (!smallBusiness) throw new Error('Could not find the small-business request option.');
  await act(async () => smallBusiness.click());
  fill('#businessName', 'PRIVATE_BUSINESS_7F3');
  await act(async () => button('Continue').click());
  fill('#deviceOrService', 'PRIVATE_SERVICE_7F3');
  fill('#device', 'PRIVATE_DEVICE_7F3');
  fill('#operatingSystem', 'PRIVATE_OS_7F3');
  fill('#issueSummary', 'PRIVATE_SUMMARY_7F3');
  fill('#issueDetails', 'PRIVATE_DETAILS_7F3 describes this unique sample issue.');
  fill('#stepsTried', 'PRIVATE_STEPS_7F3');
  await act(async () => button('Continue').click());
  fill('#requesterName', 'PRIVATE_NAME_7F3');
  fill('#requesterEmail', 'private.7f3@example.test');
  fill('#requesterPhone', '+1-555-0107');
}

async function submitForm() {
  const form = container.querySelector('form');
  if (!form) throw new Error('The support request form was not rendered.');
  await act(async () => {
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await Promise.resolve();
    await Promise.resolve();
  });
}

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  container = document.createElement('div');
  root = createRoot(container);
  apiFetchMock.mockReset();
});

afterEach(async () => {
  await act(async () => root.unmount());
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('public request form device fields', () => {
  it('shows a private, accessible confirmation after a valid saved response even when email delivery fails', async () => {
    await fillAndAdvanceToContact();

    apiFetchMock.mockResolvedValue(
      SupportRequestCreated.parse({
        id: 'PRIVATE_REQUEST_ID_7F3',
        requesterName: 'PRIVATE_NAME_7F3',
        requesterEmail: 'private.7f3@example.test',
        requesterPhone: '+1-555-0107',
        requesterType: 'small_business',
        businessName: 'PRIVATE_BUSINESS_7F3',
        issueType: 'device',
        riskLevel: 'routine',
        deviceOrService: 'PRIVATE_SERVICE_7F3',
        device: 'PRIVATE_DEVICE_7F3',
        operatingSystem: 'PRIVATE_OS_7F3',
        issueSummary: 'PRIVATE_SUMMARY_7F3',
        issueDetails: 'PRIVATE_DETAILS_7F3 describes this unique sample issue.',
        stepsTried: 'PRIVATE_STEPS_7F3',
        status: 'new',
        createdAt: '2026-12-01T12:00:00.000Z',
        requesterReceipt: 'failed',
        ownerNotification: 'failed',
      }) as never,
    );

    await submitForm();

    const confirmation = container.querySelector('section[aria-live="polite"]');
    expect(confirmation).not.toBeNull();
    expect(confirmation?.textContent).toContain('Your request has been saved.');
    expect(confirmation?.textContent).toContain('The team can review it and follow up');
    expect(confirmation?.textContent).toContain('could not send a receipt email');
    expect(confirmation?.textContent).toContain('could not be notified automatically');
    expect(confirmation?.getAttribute('aria-live')).toBe('polite');
    expect(confirmation?.textContent).not.toMatch(
      /24\s*[-–]\s*48|within\s+\d+|in\s+\d+\s+(hours|days)/i,
    );
    for (const privateValue of [
      'PRIVATE_NAME_7F3',
      'private.7f3@example.test',
      '+1-555-0107',
      'PRIVATE_BUSINESS_7F3',
      'PRIVATE_DEVICE_7F3',
      'PRIVATE_SUMMARY_7F3',
      'PRIVATE_DETAILS_7F3',
      'PRIVATE_STEPS_7F3',
      'PRIVATE_REQUEST_ID_7F3',
    ]) {
      expect(confirmation?.textContent).not.toContain(privateValue);
    }
    expect(apiFetchMock).toHaveBeenCalledWith(
      '/api/requests',
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('keeps confirmation hidden and shows the form failure when saving fails', async () => {
    await fillAndAdvanceToContact();
    apiFetchMock.mockRejectedValue(new Error('Request failed'));

    await submitForm();

    expect(container.querySelector('section[aria-live="polite"]')).toBeNull();
    expect(container.querySelector('[role="alert"]')?.textContent).toContain(
      'We could not save your request just now. Please try again.',
    );
    expect(container.querySelector('form')).not.toBeNull();
  });

  it('renders required device examples and submits both values through the three-step flow', async () => {
    await renderForm();
    await act(async () => button('Continue').click());

    const device = container.querySelector<HTMLInputElement>('#device');
    const operatingSystem = container.querySelector<HTMLInputElement>('#operatingSystem');
    expect(device?.required).toBe(true);
    expect(device?.placeholder).toBe('e.g., laptop or desktop');
    expect(operatingSystem?.required).toBe(true);
    expect(operatingSystem?.placeholder).toBe(
      'e.g., Windows, macOS, iOS, Android, or Linux',
    );
    expect(container.querySelector('label[for="device"]')?.textContent).toBe('Device');
    expect(container.querySelector('label[for="operatingSystem"]')?.textContent).toBe(
      'Operating system',
    );

    fill('#deviceOrService', 'Home Wi-Fi');
    fill('#device', 'Desktop PC');
    fill('#operatingSystem', 'Ubuntu Linux');
    fill('#issueSummary', 'Connection drops during calls');
    fill('#issueDetails', 'The connection drops several times during video calls.');
    await act(async () => button('Continue').click());
    fill('#requesterName', 'Taylor Reed');
    fill('#requesterEmail', 'taylor@example.test');

    apiFetchMock.mockResolvedValue(
      SupportRequestCreated.parse({
        id: 'request-1',
        requesterName: 'Taylor Reed',
        requesterEmail: 'taylor@example.test',
        requesterPhone: null,
        requesterType: 'individual',
        businessName: null,
        issueType: 'other',
        riskLevel: 'routine',
        deviceOrService: 'Home Wi-Fi',
        device: 'Desktop PC',
        operatingSystem: 'Ubuntu Linux',
        issueSummary: 'Connection drops during calls',
        issueDetails: 'The connection drops several times during video calls.',
        stepsTried: null,
        status: 'new',
        createdAt: '2026-12-01T12:00:00.000Z',
        requesterReceipt: 'sent',
        ownerNotification: 'not_configured',
      }) as never,
    );

    const form = container.querySelector('form');
    if (!form) throw new Error('The support request form was not rendered.');
    await act(async () => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await Promise.resolve();
      await Promise.resolve();
    });

    const call = apiFetchMock.mock.calls[0];
    expect(call?.[0]).toBe('/api/requests');
    expect(JSON.parse(String(call?.[1]?.body))).toMatchObject({
      device: 'Desktop PC',
      operatingSystem: 'Ubuntu Linux',
    });
    expect(container.textContent).toContain('Request saved');
  });
});
