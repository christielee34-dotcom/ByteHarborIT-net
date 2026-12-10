// @polsia:user-owned
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RequestForm } from '@/components/custom/request-form';
import { apiFetch } from '@/lib/api-client';

vi.mock('@/lib/api-client', () => ({ apiFetch: vi.fn() }));
let container: HTMLDivElement;
let root: Root;

async function changeValue(selector: string, value: string) {
  await act(async () => {
    const input = container.querySelector<HTMLInputElement | HTMLTextAreaElement>(selector);
    if (!input) throw new Error(`Form field ${selector} was not rendered.`);
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    await Promise.resolve();
  });
}

async function clickButton(label: string) {
  const button = Array.from(container.querySelectorAll('button')).find(
    (item) => item.textContent?.trim() === label,
  );
  if (!button) throw new Error(`Button ${label} was not rendered.`);
  await act(async () => {
    button.click();
    await Promise.resolve();
  });
}

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  container = document.createElement('div');
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  vi.unstubAllGlobals();
});

describe('public help form disclosure', () => {
  it('shows the consulting fee without promising a response window', async () => {
    await act(async () => root.render(<RequestForm />));
    await clickButton('Continue');

    await changeValue('#deviceOrService', 'Laptop');
    await changeValue('#device', 'Laptop');
    await changeValue('#operatingSystem', 'Windows 11');
    await changeValue('#issueSummary', 'Laptop cannot connect to Wi-Fi');
    await changeValue('#issueDetails', 'The laptop disconnects whenever a video call starts.');
    await clickButton('Continue');

    expect(container.textContent).toContain('The flat consulting fee is 20$.');
    expect(container.textContent).toContain(
      'It is not charged upfront and is due only at the end of service.',
    );
    expect(container.textContent).not.toMatch(/24\s*[-–]\s*48|within\s+\d+|in\s+\d+\s+(hours|days)/i);
    expect(apiFetch).not.toHaveBeenCalled();

  });
});
