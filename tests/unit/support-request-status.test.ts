import { describe, expect, it, vi } from 'vitest';
import { SupportRequestItem } from '@/lib/contracts/support-request';
import { persistSupportRequestStatus } from '@/lib/business/support-request-status';

const request = SupportRequestItem.parse({
  id: 'request-1',
  requesterName: 'Taylor Reed',
  requesterEmail: 'taylor@example.test',
  requesterPhone: null,
  requesterType: 'individual',
  businessName: null,
  issueType: 'device',
  riskLevel: 'routine',
  deviceOrService: 'Laptop',
  issueSummary: 'Laptop cannot connect to Wi-Fi',
  issueDetails: 'The laptop disconnects whenever a video call starts.',
  stepsTried: null,
  status: 'new',
  createdAt: '2026-11-25T12:00:00.000Z',
});

describe('persistSupportRequestStatus', () => {
  it('returns either status only after the save resolves with the persisted record', async () => {
    for (const status of ['new', 'contacted'] as const) {
      const persisted = { ...request, status };
      const save = vi.fn().mockResolvedValue(persisted);

      await expect(persistSupportRequestStatus(request, status, save)).resolves.toEqual(persisted);
      expect(save).toHaveBeenCalledWith(request.id, status);
    }
    expect(request.status).toBe('new');
  });

  it('keeps the existing request unchanged when saving fails', async () => {
    const save = vi.fn().mockRejectedValue(new Error('Network error'));

    await expect(persistSupportRequestStatus(request, 'contacted', save)).rejects.toThrow(
      'Network error',
    );
    expect(request.status).toBe('new');
  });

  it('does not accept a response for another request or a different saved status', async () => {
    await expect(
      persistSupportRequestStatus(request, 'contacted', async () => ({
        ...request,
        status: 'new',
      })),
    ).rejects.toThrow('The request status was not saved.');
    await expect(
      persistSupportRequestStatus(request, 'contacted', async () => ({
        ...request,
        id: 'another-request',
        status: 'contacted',
      })),
    ).rejects.toThrow('The request status was not saved.');
  });
});
