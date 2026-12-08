// @polsia:user-owned
/** Compare canonical calendar dates without applying a timezone conversion. */
export function isFollowUpOverdue(dueDate: string | null, today: string): boolean {
  return dueDate !== null && dueDate < today;
}

/** Format a date-only value in the browser's local calendar without UTC shifting it. */
export function formatFollowUpDate(value: string): string {
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(0);
  date.setFullYear(year ?? 1, (month ?? 1) - 1, day ?? 1);
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(date);
}

/** Today's date in the local calendar used by the owner viewing the queue. */
export function localCalendarDate(now: Date = new Date()): string {
  const year = String(now.getFullYear()).padStart(4, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
