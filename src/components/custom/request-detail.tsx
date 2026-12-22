// @polsia:user-owned
'use client';

import { ArrowLeft, Mail } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { apiFetch } from '@/lib/api-client';
import { useIsAdmin, useSession } from '@/lib/auth-client';
import { formatFollowUpDate, isFollowUpOverdue, localCalendarDate } from '@/lib/business/follow-up';
import { persistSupportRequestStatus } from '@/lib/business/support-request-status';
import {
  type SupportRequest,
  SupportRequestDetail,
  type SupportRequestDetailData,
  SupportRequestFollowUpDate,
  SupportRequestInternalNote,
  SupportRequestStatusUpdate,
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
  dateStyle: 'long',
  timeStyle: 'short',
});

function supportRequestFollowUpHref(requesterEmail: string, issueSummary: string): string {
  const subject = `Following up on your support request: ${issueSummary}`;
  return `mailto:${encodeURIComponent(requesterEmail)}?subject=${encodeURIComponent(subject)}&body=`;
}

interface RequestDetailProps {
  requestId: string;
}

export function RequestDetail({ requestId }: RequestDetailProps) {
  const isAdmin = useIsAdmin();
  const { data: session, isPending: sessionPending } = useSession();
  const [request, setRequest] = useState<SupportRequestDetailData | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<SupportRequest['status']>('new');
  const [savingStatus, setSavingStatus] = useState(false);
  const [statusSaveError, setStatusSaveError] = useState(false);
  const [statusSaved, setStatusSaved] = useState(false);
  const [internalNote, setInternalNote] = useState('');
  const [savedInternalNote, setSavedInternalNote] = useState<string | null>(null);
  const [savingNote, setSavingNote] = useState(false);
  const [noteSaveError, setNoteSaveError] = useState(false);
  const [noteSaved, setNoteSaved] = useState(false);
  const [followUpDate, setFollowUpDate] = useState('');
  const [savedFollowUpDate, setSavedFollowUpDate] = useState<string | null>(null);
  const [savingFollowUp, setSavingFollowUp] = useState(false);
  const [followUpSaveError, setFollowUpSaveError] = useState(false);
  const [followUpSaved, setFollowUpSaved] = useState(false);
  const [completingConsultation, setCompletingConsultation] = useState(false);
  const [completionError, setCompletionError] = useState(false);
  const canManageRequest = !sessionPending && isAdmin && session?.user.emailVerified === true;

  useEffect(() => {
    let active = true;
    setRequest(null);
    setLoadError(false);
    setSelectedStatus('new');
    setStatusSaveError(false);
    setStatusSaved(false);
    setInternalNote('');
    setSavedInternalNote(null);
    setNoteSaveError(false);
    setNoteSaved(false);
    setFollowUpDate('');
    setSavedFollowUpDate(null);
    setFollowUpSaveError(false);
    setFollowUpSaved(false);
    apiFetch(`/api/requests/${encodeURIComponent(requestId)}`, { schema: SupportRequestDetail })
      .then((item) => {
        if (active) {
          setRequest(item);
          setSelectedStatus(item.status);
          setInternalNote(item.internalNote ?? '');
          setSavedInternalNote(item.internalNote);
          setFollowUpDate(item.followUpDueDate ?? '');
          setSavedFollowUpDate(item.followUpDueDate);
        }
      })
      .catch(() => {
        if (active) setLoadError(true);
      });
    return () => {
      active = false;
    };
  }, [requestId]);

  async function saveRequestStatus() {
    if (!request || selectedStatus === request.status || savingStatus || !canManageRequest) return;
    setSavingStatus(true);
    setStatusSaveError(false);
    setStatusSaved(false);
    try {
      const persisted = await persistSupportRequestStatus(request, selectedStatus, (id, status) =>
        apiFetch(`/api/requests/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          body: JSON.stringify(SupportRequestStatusUpdate.parse({ status })),
          schema: SupportRequestDetail,
        }),
      );
      setRequest(persisted);
      setSelectedStatus(persisted.status);
      setStatusSaved(true);
      toast.success('Follow-up status updated.');
    } catch {
      setStatusSaveError(true);
      toast.error('Could not save the follow-up status. Your choice is still here; please retry.');
    } finally {
      setSavingStatus(false);
    }
  }

  async function saveFollowUpDate(value: string | null) {
    if (!request || savingFollowUp) return;
    setSavingFollowUp(true);
    setFollowUpSaveError(false);
    setFollowUpSaved(false);
    try {
      const persisted = await apiFetch(
        `/api/requests/${encodeURIComponent(request.id)}/follow-up`,
        {
          method: 'PATCH',
          body: JSON.stringify({ followUpDueDate: value }),
          schema: SupportRequestFollowUpDate,
        },
      );
      if (persisted.requestId !== request.id) {
        throw new Error('The saved date did not match this request.');
      }
      setFollowUpDate(persisted.followUpDueDate ?? '');
      setSavedFollowUpDate(persisted.followUpDueDate);
      setRequest((current) =>
        current ? { ...current, followUpDueDate: persisted.followUpDueDate } : current,
      );
      setFollowUpSaved(true);
    } catch {
      setFollowUpSaveError(true);
    } finally {
      setSavingFollowUp(false);
    }
  }

  async function saveInternalNote() {
    if (!request || savingNote || internalNote === (savedInternalNote ?? '')) return;
    setSavingNote(true);
    setNoteSaveError(false);
    setNoteSaved(false);
    try {
      const persisted = await apiFetch(`/api/requests/${encodeURIComponent(request.id)}/note`, {
        method: 'PUT',
        body: JSON.stringify({ note: internalNote }),
        schema: SupportRequestInternalNote,
      });
      if (persisted.requestId !== request.id) {
        throw new Error('The saved note did not match this request.');
      }
      const savedNote = persisted.note;
      setInternalNote(savedNote ?? '');
      setSavedInternalNote(savedNote);
      setNoteSaved(true);
    } catch {
      setNoteSaveError(true);
    } finally {
      setSavingNote(false);
    }
  }

  async function refreshRequest() {
    if (!request) return;
    const latest = await apiFetch(`/api/requests/${encodeURIComponent(request.id)}`, {
      schema: SupportRequestDetail,
    });
    setRequest(latest);
    setSelectedStatus(latest.status);
  }

  async function completeConsultation() {
    if (
      !request ||
      !canManageRequest ||
      completingConsultation ||
      request.paymentLinkStatus === 'unknown'
    ) {
      return;
    }
    setCompletingConsultation(true);
    setCompletionError(false);
    try {
      const updated = await apiFetch(`/api/requests/${encodeURIComponent(request.id)}/complete`, {
        method: 'POST',
        body: JSON.stringify({}),
        schema: SupportRequestDetail,
      });
      setRequest(updated);
      setSelectedStatus(updated.status);
      if (updated.paymentLinkUrl) {
        toast.success('Consultation completed. The $20 payment link is ready to send.');
      } else if (updated.paymentLinkStatus === 'creating') {
        toast('Consultation completed. The payment link is being prepared.');
      }
    } catch {
      setCompletionError(true);
      toast.error('Could not confirm the payment link. Refresh the request before trying again.');
      try {
        await refreshRequest();
      } catch {
        // The next page load will read the persisted completion and link state.
      }
    } finally {
      setCompletingConsultation(false);
    }
  }

  async function copyPaymentLink() {
    if (!request?.paymentLinkUrl) return;
    try {
      await navigator.clipboard.writeText(request.paymentLinkUrl);
      toast.success('Payment link copied.');
    } catch {
      toast.error('Copy failed. Select the link and copy it.');
    }
  }

  if (loadError) {
    return (
      <div className="bh-request-detail-page">
        <Link className="bh-request-detail-back" href="/admin">
          <ArrowLeft aria-hidden="true" /> Back to requests
        </Link>
        <div className="bh-queue-state" role="alert">
          <h2>Request could not be loaded.</h2>
          <p>Return to the queue and try opening the request again.</p>
        </div>
      </div>
    );
  }

  if (!request || request.id !== requestId) {
    return (
      <div className="bh-request-detail-page" aria-live="polite">
        <Link className="bh-request-detail-back" href="/admin">
          <ArrowLeft aria-hidden="true" /> Back to requests
        </Link>
        <div className="bh-queue-state">
          <p>Loading request details…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bh-request-detail-page">
      <Link className="bh-request-detail-back" href="/admin">
        <ArrowLeft aria-hidden="true" /> Back to requests
      </Link>

      <header className="bh-request-detail-heading">
        <div className="bh-request-detail-title">
          <p className="bh-request-eyebrow">
            Submitted {dateFormatter.format(new Date(request.createdAt))}
          </p>
          <h1>{request.issueSummary}</h1>
          <div className="bh-queue-tags">
            <span>{issueLabels[request.issueType]}</span>
            <span>{riskLabels[request.riskLevel]}</span>
          </div>
        </div>
        <div className="bh-request-detail-action">
          <Badge
            variant={request.status === 'new' ? 'outline' : 'secondary'}
            className="bh-queue-status"
          >
            {request.status === 'new'
              ? 'New'
              : request.status === 'contacted'
                ? 'Contacted'
                : 'Completed'}
          </Badge>
          {request.status === 'new' && !request.ownerNotifiedAt ? (
            <p className="bh-owner-not-notified" role="status">
              <Badge variant="destructive">Owner not notified</Badge>
              <span>The owner notification email did not send — follow up manually.</span>
            </p>
          ) : null}
          {canManageRequest && request.status !== 'completed' ? (
            <div
              className="bh-request-status-controls"
              aria-busy={savingStatus}
              aria-describedby={statusSaveError ? 'request-status-error' : undefined}
            >
              <label htmlFor="request-follow-up-status">Follow-up status</label>
              <select
                id="request-follow-up-status"
                value={selectedStatus}
                disabled={savingStatus}
                onChange={(event) => {
                  setSelectedStatus(
                    SupportRequestStatusUpdate.parse({ status: event.currentTarget.value }).status,
                  );
                  setStatusSaveError(false);
                  setStatusSaved(false);
                }}
              >
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
              </select>
              <Button
                type="button"
                onClick={saveRequestStatus}
                disabled={savingStatus || selectedStatus === request.status}
                className="bh-request-contact-button"
              >
                {savingStatus ? 'Saving status…' : statusSaveError ? 'Retry save' : 'Save status'}
              </Button>
              {statusSaveError ? (
                <p className="bh-request-status-error" id="request-status-error" role="alert">
                  Could not save the status. Your selection is still here; try again.
                </p>
              ) : null}
              {statusSaved ? (
                <output className="bh-request-status-success" aria-live="polite">
                  Follow-up status saved.
                </output>
              ) : null}
            </div>
          ) : null}
          {canManageRequest ? (
            <Button asChild variant="outline" className="bh-request-email-button">
              <Link href={supportRequestFollowUpHref(request.requesterEmail, request.issueSummary)}>
                <Mail aria-hidden="true" />
                Email requester
              </Link>
            </Button>
          ) : null}
        </div>
      </header>

      <div className="bh-request-detail-grid">
        <section className="bh-request-detail-card" aria-labelledby="request-contact-heading">
          <p className="bh-request-eyebrow">Requester</p>
          <h2 id="request-contact-heading">Contact information</h2>
          <dl className="bh-request-detail-fields">
            <div>
              <dt>Name</dt>
              <dd>{request.requesterName}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${request.requesterEmail}`}>{request.requesterEmail}</a>
              </dd>
            </div>
            <div>
              <dt>Requester type</dt>
              <dd>
                {request.requesterType === 'small_business' ? 'Small business' : 'Individual'}
              </dd>
            </div>
            {request.requesterPhone ? (
              <div>
                <dt>Phone</dt>
                <dd>
                  <a href={`tel:${request.requesterPhone}`}>{request.requesterPhone}</a>
                </dd>
              </div>
            ) : null}
            {request.businessName ? (
              <div>
                <dt>Business name</dt>
                <dd>{request.businessName}</dd>
              </div>
            ) : null}
          </dl>
        </section>

        <section className="bh-request-detail-card" aria-labelledby="request-issue-heading">
          <p className="bh-request-eyebrow">Issue</p>
          <h2 id="request-issue-heading">What needs attention</h2>
          <dl className="bh-request-detail-fields">
            <div>
              <dt>Issue type</dt>
              <dd>{issueLabels[request.issueType]}</dd>
            </div>
            <div>
              <dt>Risk level</dt>
              <dd>{riskLabels[request.riskLevel]}</dd>
            </div>
            <div>
              <dt>Device or service</dt>
              <dd>{request.deviceOrService}</dd>
            </div>
            <div>
              <dt>Device</dt>
              <dd>{request.device ?? 'Not provided'}</dd>
            </div>
            <div>
              <dt>Operating system</dt>
              <dd>{request.operatingSystem ?? 'Not provided'}</dd>
            </div>
            <div className="bh-request-detail-full">
              <dt>Summary</dt>
              <dd>{request.issueSummary}</dd>
            </div>
            <div className="bh-request-detail-full">
              <dt>Full details</dt>
              <dd className="bh-request-preserve-text">{request.issueDetails}</dd>
            </div>
            {request.stepsTried ? (
              <div className="bh-request-detail-full">
                <dt>Steps already tried</dt>
                <dd className="bh-request-preserve-text">{request.stepsTried}</dd>
              </div>
            ) : null}
          </dl>
        </section>
      </div>

      {canManageRequest ? (
        <section className="bh-request-payment-card" aria-labelledby="request-payment-heading">
          <div className="bh-request-payment-heading">
            <div>
              <p className="bh-request-eyebrow">Consultation payment</p>
              <h2 id="request-payment-heading">Flat fee: 20$</h2>
              <p>The fee is not charged upfront and is due only at the end of service.</p>
            </div>
          </div>
          {request.paymentLinkUrl ? (
            <div className="bh-request-payment-link">
              <label htmlFor="request-payment-link">Hosted payment link to send</label>
              <div className="bh-request-payment-link-row">
                <input id="request-payment-link" value={request.paymentLinkUrl} readOnly />
                <Button
                  type="button"
                  onClick={copyPaymentLink}
                  className="bh-request-contact-button"
                >
                  Copy link
                </Button>
              </div>
              <p>The same saved link stays here when you reopen this request.</p>
            </div>
          ) : request.paymentLinkStatus === 'creating' ? (
            <div className="bh-request-payment-state" aria-live="polite">
              <p>A hosted payment link is being prepared. Refresh this request in a moment.</p>
              <Button type="button" variant="outline" onClick={refreshRequest}>
                Refresh link status
              </Button>
            </div>
          ) : request.paymentLinkStatus === 'unknown' ? (
            <p className="bh-request-status-error" role="alert">
              The checkout service did not confirm whether it created a link. Do not retry this
              request, to avoid creating a duplicate session; contact Polsia support to reconcile
              it.
            </p>
          ) : (
            <div className="bh-request-payment-state">
              <p>
                {request.status === 'completed'
                  ? 'The consultation is complete. No charge has been made; create the payment link when billing is available.'
                  : 'Mark the consultation complete to create the one-time hosted payment link. This action does not charge the requester.'}
              </p>
              {completionError ? (
                <p className="bh-request-status-error" role="alert">
                  Payment link creation did not finish. The consultation may already be marked
                  completed; refresh this request before trying again.
                </p>
              ) : null}
              <Button
                type="button"
                onClick={completeConsultation}
                disabled={completingConsultation}
                className="bh-request-contact-button"
              >
                {completingConsultation
                  ? 'Creating payment link…'
                  : request.status === 'completed'
                    ? 'Retry payment link creation'
                    : 'Mark complete & create payment link'}
              </Button>
            </div>
          )}
        </section>
      ) : null}

      <section className="bh-request-followup-card" aria-labelledby="request-followup-heading">
        <div className="bh-request-followup-heading">
          <div>
            <p className="bh-request-eyebrow">Private owner reminder</p>
            <h2 id="request-followup-heading">Follow-up date</h2>
          </div>
          <p>This date is visible only in the owner queue and request details.</p>
        </div>
        {request.followUpDueDate ? (
          <p className="bh-request-followup-current">
            Current date: <strong>{formatFollowUpDate(request.followUpDueDate)}</strong>
            {isFollowUpOverdue(request.followUpDueDate, localCalendarDate()) ? (
              <Badge variant="destructive">Overdue</Badge>
            ) : null}
          </p>
        ) : (
          <p className="bh-request-followup-current">No follow-up date is set.</p>
        )}
        <div className="bh-request-followup-controls">
          <div>
            <label htmlFor="request-follow-up-date">Due date</label>
            <input
              id="request-follow-up-date"
              type="date"
              value={followUpDate}
              onChange={(event) => {
                setFollowUpDate(event.currentTarget.value);
                setFollowUpSaved(false);
                setFollowUpSaveError(false);
              }}
            />
          </div>
          <div className="bh-request-followup-actions">
            <Button
              type="button"
              onClick={() => saveFollowUpDate(followUpDate || null)}
              disabled={savingFollowUp || (followUpDate || null) === savedFollowUpDate}
              className="bh-request-contact-button"
            >
              {savingFollowUp
                ? 'Saving date…'
                : followUpSaveError
                  ? 'Try saving again'
                  : 'Save date'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => saveFollowUpDate(null)}
              disabled={savingFollowUp || savedFollowUpDate === null}
            >
              Clear date
            </Button>
          </div>
        </div>
        {followUpSaveError ? (
          <p className="bh-request-note-error" role="alert">
            Could not save the follow-up date. Your changes are still here; try again.
          </p>
        ) : null}
        {followUpSaved ? (
          <output className="bh-request-note-success" aria-live="polite">
            Follow-up date saved.
          </output>
        ) : null}
      </section>

      <section className="bh-request-note-card" aria-labelledby="request-note-heading">
        <div className="bh-request-note-heading">
          <div>
            <p className="bh-request-eyebrow">Private owner note</p>
            <h2 id="request-note-heading">Follow-up context</h2>
          </div>
          <p>Only the verified ByteHarbor owner can read or change this note.</p>
        </div>
        <label htmlFor="request-internal-note">Internal note</label>
        <textarea
          id="request-internal-note"
          value={internalNote}
          maxLength={4000}
          placeholder="Follow-up context, next steps, or reminders…"
          aria-describedby="request-note-guidance"
          onChange={(event) => {
            setInternalNote(event.currentTarget.value);
            setNoteSaved(false);
            setNoteSaveError(false);
          }}
        />
        <p className="bh-request-note-guidance" id="request-note-guidance">
          Avoid storing passwords or verification codes in this note.
        </p>
        <div className="bh-request-note-actions">
          {noteSaveError ? (
            <p className="bh-request-note-error" role="alert">
              Could not save the note. Your changes are still here; try saving again.
            </p>
          ) : null}
          {noteSaved ? (
            <output className="bh-request-note-success" aria-live="polite">
              Note saved.
            </output>
          ) : null}
          <Button
            type="button"
            onClick={saveInternalNote}
            disabled={savingNote || internalNote === (savedInternalNote ?? '')}
            className="bh-request-contact-button"
          >
            {savingNote ? 'Saving note…' : noteSaveError ? 'Try saving again' : 'Save note'}
          </Button>
        </div>
      </section>
    </div>
  );
}
