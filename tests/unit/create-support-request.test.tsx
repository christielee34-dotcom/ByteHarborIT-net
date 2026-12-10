import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { RequestConfirmation } from '@/components/custom/request-confirmation';
import { RequestForm } from '@/components/custom/request-form';
import { SupportRequestCreate, SupportRequestItem } from '@/lib/contracts/support-request';
import { createSupportRequest } from '@/lib/business/create-support-request';
import { supportRequestReceiptEmail } from '@/lib/email/templates';

const validInput = {
  requesterName: 'Taylor Reed',
  requesterEmail: 'taylor@example.test',
  requesterPhone: '',
  requesterType: 'individual' as const,
  businessName: '',
  issueType: 'device' as const,
  riskLevel: 'routine' as const,
  deviceOrService: 'Laptop',
  device: 'Laptop',
  operatingSystem: 'Windows 11',
  issueSummary: 'Laptop cannot connect to Wi-Fi',
  issueDetails: 'The laptop disconnects whenever a video call starts.',
  stepsTried: '',
};

const savedRequest = SupportRequestItem.parse({
  id: 'request-123',
  requesterName: 'Taylor Reed',
  requesterEmail: 'taylor@example.test',
  requesterPhone: null,
  requesterType: 'individual',
  businessName: null,
  issueType: 'device',
  riskLevel: 'routine',
  deviceOrService: 'Laptop',
  device: 'Laptop',
  operatingSystem: 'Windows 11',
  issueSummary: 'Laptop cannot connect to Wi-Fi',
  issueDetails: 'The laptop disconnects whenever a video call starts.',
  stepsTried: null,
  status: 'new',
  createdAt: '2026-11-25T12:00:00.000Z',
});

type RequestEmailInput = {
  to: string;
  subject: string;
  html: string;
  text?: string;
};

describe('createSupportRequest', () => {
  it('keeps saved-request confirmation and receipt copy free of response-time promises and request details', () => {
    const confirmation = renderToStaticMarkup(
      createElement(RequestConfirmation, {
        status: {
          requesterReceipt: 'sent',
          ownerNotification: 'sent',
        },
      }),
    );
    const receipt = supportRequestReceiptEmail();

    expect(confirmation).toContain('Your request has been saved.');
    expect(confirmation).toContain('The team can review it and follow up');
    expect(confirmation).toContain('A receipt email was sent.');
    expect(confirmation).not.toMatch(/24\s*[-–]\s*48|within\s+\d+|in\s+\d+\s+(hours|days)/i);
    expect(receipt.text).toContain('We’ve received your IT support request.');
    expect(receipt.text).toContain('The ByteHarbor team can review it and follow up');
    expect(receipt.text).not.toMatch(/24\s*[-–]\s*48|within\s+\d+|in\s+\d+\s+(hours|days)/i);
    for (const privateValue of [
      savedRequest.id,
      savedRequest.requesterName,
      savedRequest.requesterEmail,
      savedRequest.deviceOrService,
      savedRequest.device,
      savedRequest.issueSummary,
      savedRequest.issueDetails,
    ]) {
      expect(confirmation).not.toContain(privateValue);
    }
  });

  it('keeps follow-up status out of the public form and customer submission contract', async () => {
    const publicForm = renderToStaticMarkup(createElement(RequestForm));
    expect(publicForm).not.toContain('name="status"');

    const save = vi.fn(async () => savedRequest);
    const sendEmail = vi.fn(async (_email: RequestEmailInput) => ({ id: 'email-id' }));
    const result = await createSupportRequest(
      { ...validInput, status: 'contacted' },
      { save, sendEmail },
    );

    expect(result.kind).toBe('invalid');
    expect(save).not.toHaveBeenCalled();
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it('creates a new request with status new from the customer submission fields', async () => {
    const save = vi.fn(async () => savedRequest);
    const sendEmail = vi.fn(async (_email: RequestEmailInput) => ({ id: 'email-id' }));

    const result = await createSupportRequest(validInput, { save, sendEmail });

    expect(result.kind).toBe('created');
    if (result.kind !== 'created') throw new Error('Expected a created request');
    expect(save).toHaveBeenCalledWith(expect.not.objectContaining({ status: expect.anything() }));
    expect(result.request.status).toBe('new');
  });

  it('validates and stores the submitted device and operating system values', async () => {
    const save = vi.fn(async (data: ReturnType<typeof SupportRequestCreate.parse>) =>
      SupportRequestItem.parse({
        ...savedRequest,
        ...data,
        requesterPhone: data.requesterPhone ?? null,
        businessName: data.businessName ?? null,
        stepsTried: data.stepsTried ?? null,
      }),
    );
    const sendEmail = vi.fn(async (_email: RequestEmailInput) => ({ id: 'email-id' }));

    const result = await createSupportRequest(validInput, { save, sendEmail });

    expect(result.kind).toBe('created');
    if (result.kind !== 'created') throw new Error('Expected a created request');
    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({ device: 'Laptop', operatingSystem: 'Windows 11' }),
    );
    expect(result.request).toMatchObject({ device: 'Laptop', operatingSystem: 'Windows 11' });
  });

  it('keeps older request responses readable when device fields are absent', () => {
    const legacyRequest = { ...savedRequest };
    delete legacyRequest.device;
    delete legacyRequest.operatingSystem;

    expect(SupportRequestItem.parse(legacyRequest)).not.toHaveProperty('device');
    expect(SupportRequestItem.parse(legacyRequest)).not.toHaveProperty('operatingSystem');
  });

  it('sends the requester receipt to the submitted address after the request is saved', async () => {
    const events: string[] = [];
    const save = vi.fn(async () => {
      events.push('saved');
      return savedRequest;
    });
    const sendEmail = vi.fn(async (email: RequestEmailInput) => {
      events.push(`email:${email.to}`);
      return { id: `email-${events.length}` };
    });

    const result = await createSupportRequest(validInput, { save, sendEmail });

    expect(result.kind).toBe('created');
    expect(events).toEqual(['saved', 'email:taylor@example.test']);
    expect(sendEmail).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        to: 'taylor@example.test',
        subject: 'IT support request received',
        text: expect.stringContaining('We’ve received your IT support request.'),
      }),
    );
  });

  it('returns saved status when requester receipt and owner notification both fail', async () => {
    const sendEmail = vi.fn(async (_email: RequestEmailInput) => {
      throw new Error('Email delivery unavailable');
    });
    const result = await createSupportRequest(validInput, {
      save: async () => savedRequest,
      ownerEmail: 'configured-owner@example.test',
      sendEmail,
    });

    expect(result.kind).toBe('created');
    if (result.kind !== 'created') throw new Error('Expected a created request');
    expect(result.request.requesterReceipt).toBe('failed');
    expect(result.request.ownerNotification).toBe('failed');

    const confirmation = renderToStaticMarkup(
      createElement(RequestConfirmation, {
        status: {
          requesterReceipt: result.request.requesterReceipt,
          ownerNotification: result.request.ownerNotification,
        },
      }),
    );
    expect(confirmation).toContain('Your request has been saved.');
    expect(confirmation).toContain('could not send a receipt email');
    expect(confirmation).toContain('could not be notified automatically');
  });

  it('sends a request notification to the configured POLSIA_OWNER_EMAIL value', async () => {
    const sendEmail = vi.fn(async (_email: RequestEmailInput) => ({ id: 'email-id' }));

    await createSupportRequest(validInput, {
      save: async () => savedRequest,
      ownerEmail: 'configured-owner@example.test',
      sendEmail,
    });

    expect(sendEmail).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        to: 'configured-owner@example.test',
        subject: 'New IT support request',
        text: expect.stringContaining('Request ID: request-123'),
      }),
    );
    expect(sendEmail.mock.calls[1]?.[0].text).toContain('Laptop cannot connect to Wi-Fi');
  });

  it('attempts both owner notifications after saving, even when either destination fails', async () => {
    const ownerEmails = ['configured-owner@example.test', 'contact@byteharborit.net'];

    for (const failedRecipient of ownerEmails) {
      const events: string[] = [];
      const save = vi.fn(async () => {
        events.push('saved');
        return savedRequest;
      });
      const sendEmail = vi.fn(async (email: RequestEmailInput) => {
        events.push(`email:${email.to}`);
        if (email.to === failedRecipient) throw new Error('Email delivery unavailable');
        return { id: `email-${events.length}` };
      });

      const result = await createSupportRequest(validInput, {
        save,
        ownerEmail: ownerEmails[0],
        additionalOwnerEmail: ownerEmails[1],
        sendEmail,
      });

      expect(result.kind).toBe('created');
      if (result.kind !== 'created') throw new Error('Expected a created request');
      expect(result.request.id).toBe(savedRequest.id);
      expect(save).toHaveBeenCalledTimes(1);
      expect(events).toEqual([
        'saved',
        `email:${savedRequest.requesterEmail}`,
        'email:configured-owner@example.test',
        'email:contact@byteharborit.net',
      ]);
      expect(sendEmail).toHaveBeenCalledWith(
        expect.objectContaining({ to: failedRecipient, subject: 'New IT support request' }),
      );
    }
  });

  it('returns and notifies the owner with the final edited guide context saved in issue details', async () => {
    const finalDetails =
      'Guide title: My edited Wi-Fi issue\nGuide URL: https://byteharbor.example.test/wifi-help?source=visitor\nThe disconnect happens during calls.';
    const sendEmail = vi.fn(async (_email: RequestEmailInput) => ({ id: 'email-id' }));
    const save = vi.fn(async (data: ReturnType<typeof SupportRequestCreate.parse>) =>
      SupportRequestItem.parse({
        ...savedRequest,
        ...data,
        requesterPhone: data.requesterPhone ?? null,
        businessName: data.businessName ?? null,
        stepsTried: data.stepsTried ?? null,
      }),
    );

    const result = await createSupportRequest(
      { ...validInput, issueDetails: finalDetails },
      { save, ownerEmail: 'configured-owner@example.test', sendEmail },
    );

    expect(result.kind).toBe('created');
    if (result.kind !== 'created') throw new Error('Expected a created request');
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ issueDetails: finalDetails }));
    expect(result.request.issueDetails).toBe(finalDetails);
    expect(sendEmail.mock.calls[1]?.[0].text).toContain('Guide title: My edited Wi-Fi issue');
    expect(sendEmail.mock.calls[1]?.[0].text).toContain(
      'Guide URL: https://byteharbor.example.test/wifi-help?source=visitor',
    );
  });

  it('keeps private follow-up dates out of submission results and customer emails', async () => {
    const sendEmail = vi.fn(async (_email: RequestEmailInput) => ({ id: 'email-id' }));
    const result = await createSupportRequest(validInput, {
      save: async () => ({ ...savedRequest, followUpDueDate: '2026-12-01' }),
      ownerEmail: 'configured-owner@example.test',
      sendEmail,
    });

    expect(result.kind).toBe('created');
    expect(JSON.stringify(result)).not.toContain('followUpDueDate');
    expect(JSON.stringify(sendEmail.mock.calls)).not.toContain('2026-12-01');
  });

  it('keeps the request and receipt when owner email is unset, and renders the configuration notice', async () => {
    const sendEmail = vi.fn(async (_email: RequestEmailInput) => ({ id: 'email-id' }));
    const result = await createSupportRequest(validInput, {
      save: async () => savedRequest,
      ownerEmail: undefined,
      sendEmail,
    });

    expect(result.kind).toBe('created');
    if (result.kind !== 'created') throw new Error('Expected a created request');
    expect(result.request.requesterReceipt).toBe('sent');
    expect(result.request.ownerNotification).toBe('not_configured');
    expect(sendEmail).toHaveBeenCalledTimes(1);

    const html = renderToStaticMarkup(
      createElement(RequestConfirmation, {
        status: {
          requesterReceipt: result.request.requesterReceipt,
          ownerNotification: result.request.ownerNotification,
        },
      }),
    );
    expect(html).toContain('Owner notification is not configured');
    expect(html).toContain('the team has not been notified');
    expect(html).toContain('A receipt email was sent.');
  });

  it('returns field errors for invalid submissions without saving or sending email', async () => {
    const save = vi.fn(async () => savedRequest);
    const sendEmail = vi.fn(async (_email: RequestEmailInput) => ({ id: 'email-id' }));

    const result = await createSupportRequest(
      { ...validInput, requesterEmail: 'not-an-email' },
      { save, sendEmail, ownerEmail: 'configured-owner@example.test' },
    );

    expect(result).toEqual({
      kind: 'invalid',
      errors: { requesterEmail: 'Invalid email' },
    });
    expect(save).not.toHaveBeenCalled();
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it('does not send emails when persistence fails', async () => {
    const save = vi.fn(async () => {
      throw new Error('Database unavailable');
    });
    const sendEmail = vi.fn(async (_email: RequestEmailInput) => ({ id: 'email-id' }));

    await expect(
      createSupportRequest(validInput, {
        save,
        sendEmail,
        ownerEmail: 'configured-owner@example.test',
      }),
    ).rejects.toThrow('Database unavailable');
    expect(sendEmail).not.toHaveBeenCalled();
  });
});
