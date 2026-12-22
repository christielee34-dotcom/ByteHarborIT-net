// @polsia:user-owned
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { apiFetch } from '@/lib/api-client';
import { useSession } from '@/lib/auth-client';
import { formatFollowUpDate, isFollowUpOverdue, localCalendarDate } from '@/lib/business/follow-up';
import {
  type SupportRequest,
  SupportRequestAdminQueue,
  type SupportRequestAdminQueueItemData,
} from '@/lib/contracts/support-request';

const issueLabels: Record<SupportRequest['issueType'], string> = {
  network: 'Wi-Fi or network',
  device: 'Computer or device',
  security: 'Security concern',
  account_access: 'Account or sign-in access',
  files_data: 'Files or data',
  other: 'Other technology issue',
};

const riskLabels: Record<SupportRequest['riskLevel'], string> = {
  routine: 'Unresolved issue',
  security_concern: 'Security concern',
  data_at_risk: 'Files or device at risk',
};

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

type RequestStatusFilter = SupportRequest['status'] | 'all';

function isRequestStatusFilter(value: string): value is RequestStatusFilter {
  return value === 'all' || value === 'new' || value === 'contacted' || value === 'completed';
}

function statusLabel(status: SupportRequest['status']) {
  if (status === 'contacted') return 'Contacted';
  if (status === 'completed') return 'Completed';
  return 'New';
}

export function RequestQueue() {
  const { data: session } = useSession();
  const [requests, setRequests] = useState<SupportRequestAdminQueueItemData[] | null>(null);
  const [loadError, setLoadError] = useState<{ status: number | null; detail: string } | null>(
    null,
  );
  const [statusFilter, setStatusFilter] = useState<RequestStatusFilter>('all');

  const visibleRequests =
    requests?.filter((request) => statusFilter === 'all' || request.status === statusFilter) ?? [];
  const today = localCalendarDate();

  useEffect(() => {
    let active = true;
    apiFetch('/api/requests', { schema: SupportRequestAdminQueue })
      .then((data) => {
        if (active) setRequests(data.requests);
      })
      .catch((error: unknown) => {
        if (!active) return;
        const message = error instanceof Error ? error.message : String(error);
        const statusMatch = /\((\d{3})\)/.exec(message);
        setLoadError({
          status: statusMatch ? Number(statusMatch[1]) : null,
          detail: message,
        });
      });
    return () => {
      active = false;
    };
  }, []);

  const signedInEmail = session?.user?.email ?? 'no signed-in account in this browser';
  const statusLabelText = loadError?.status ? `HTTP ${loadError.status}` : 'no HTTP status';

  return (
    <div className="bh-queue-page">
      <header className="bh-queue-heading">
        <div>
          <p className="bh-request-eyebrow">Private owner queue</p>
          <h1>IT requests</h1>
          <p>New requests appear here after a visitor submits the guided form.</p>
        </div>
        {requests ? (
          <span className="bh-queue-count">
            {requests.length} {requests.length === 1 ? 'request' : 'requests'}
          </span>
        ) : null}
      </header>

      {requests !== null && !loadError ? (
        <div className="bh-queue-filter-bar">
          <label className="bh-queue-filter-label" htmlFor="request-status-filter">
            Follow-up status
          </label>
          <select
            className="bh-queue-filter-select"
            id="request-status-filter"
            value={statusFilter}
            onChange={(event) => {
              if (isRequestStatusFilter(event.currentTarget.value)) {
                setStatusFilter(event.currentTarget.value);
              }
            }}
          >
            <option value="all">All statuses</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="completed">Completed</option>
          </select>
          <p className="bh-queue-filter-count" aria-live="polite">
            Showing {visibleRequests.length} of {requests.length}{' '}
            {requests.length === 1 ? 'request' : 'requests'}
          </p>
        </div>
      ) : null}

      {loadError ? (
        <div className="bh-queue-state" role="alert">
          <h2>Requests could not be loaded.</h2>
          <p>
            The request queue answered <strong>{statusLabelText}</strong>.
          </p>
          <p>
            Signed in as <strong>{signedInEmail}</strong>.
            {loadError.status === 401 || loadError.status === 403
              ? ' That status means this session is not the owner account, so the queue stays closed.'
              : ''}
          </p>
          <p>Reload the page to try again.</p>
        </div>
      ) : requests === null ? (
        <div className="bh-queue-state" aria-live="polite">
          <p>Loading requests…</p>
        </div>
      ) : requests.length === 0 ? (
        <div className="bh-queue-state bh-queue-empty" aria-live="polite">
          <span className="bh-queue-empty-mark" aria-hidden="true">
            —
          </span>
          <h2>No requests yet</h2>
          <p>
            When someone submits the public IT request form, their details will appear in this
            private queue.
          </p>
        </div>
      ) : visibleRequests.length === 0 ? (
        <div className="bh-queue-state bh-queue-empty" aria-live="polite">
          <span className="bh-queue-empty-mark" aria-hidden="true">
            —
          </span>
          <h2>No {statusFilter === 'all' ? 'matching' : statusFilter} requests</h2>
          <p>Select All statuses to return to the full request queue.</p>
        </div>
      ) : (
        <section className="bh-queue-list" aria-label="Submitted IT requests">
          {visibleRequests.map((request) => (
            <article key={request.id} className="bh-queue-card">
              <div className="bh-queue-card-top">
                <div>
                  <p className="bh-queue-date">
                    {dateFormatter.format(new Date(request.createdAt))}
                  </p>
                  <h2>{request.issueSummary}</h2>
                </div>
                <Badge
                  variant={request.status === 'new' ? 'outline' : 'secondary'}
                  className="bh-queue-status"
                >
                  {statusLabel(request.status)}
                </Badge>
              </div>
              {request.status === 'new' && !request.ownerNotifiedAt ? (
                <p className="bh-owner-not-notified" role="status">
                  <Badge variant="destructive">Owner not notified</Badge>
                  <span>The owner notification email did not send — follow up manually.</span>
                </p>
              ) : null}
              <div className="bh-queue-tags">
                <span>{issueLabels[request.issueType]}</span>
                <span>{riskLabels[request.riskLevel]}</span>
                <span>
                  {request.requesterType === 'small_business' ? 'Small business' : 'Individual'}
                </span>
              </div>
              <div className="bh-queue-follow-up">
                <span className="bh-queue-label">Follow-up due</span>
                {request.followUpDueDate ? (
                  <>
                    <strong>{formatFollowUpDate(request.followUpDueDate)}</strong>
                    {isFollowUpOverdue(request.followUpDueDate, today) ? (
                      <Badge variant="destructive">Overdue</Badge>
                    ) : null}
                  </>
                ) : (
                  <span>No date set</span>
                )}
              </div>
              <div className="bh-queue-meta">
                <div>
                  <span className="bh-queue-label">Requested by</span>
                  <strong>
                    {request.requesterName}
                    {request.businessName ? ` · ${request.businessName}` : ''}
                  </strong>
                </div>
                <div>
                  <span className="bh-queue-label">Contact</span>
                  <strong>{request.requesterEmail}</strong>
                  {request.requesterPhone ? <span>{request.requesterPhone}</span> : null}
                </div>
                <div>
                  <span className="bh-queue-label">Device or service</span>
                  <strong>{request.deviceOrService}</strong>
                </div>
              </div>
              <div className="bh-queue-open-row">
                <Link className="bh-queue-open-link" href={`/admin/requests/${request.id}`}>
                  Open request
                </Link>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
