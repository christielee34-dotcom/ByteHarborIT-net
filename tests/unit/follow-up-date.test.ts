// @polsia:user-owned
import { describe, expect, it } from 'vitest';
import { isFollowUpOverdue, localCalendarDate } from '@/lib/business/follow-up';

describe('follow-up overdue dates', () => {
  it('marks only dates earlier than today as overdue', () => {
    expect(isFollowUpOverdue('2026-11-26', '2026-11-27')).toBe(true);
    expect(isFollowUpOverdue('2026-11-27', '2026-11-27')).toBe(false);
    expect(isFollowUpOverdue('2026-11-28', '2026-11-27')).toBe(false);
    expect(isFollowUpOverdue(null, '2026-11-27')).toBe(false);
  });

  it('uses the local calendar date rather than converting a date-only value through UTC', () => {
    const localMorning = new Date(2026, 10, 27, 1, 30);
    expect(localCalendarDate(localMorning)).toBe('2026-11-27');
  });
});
