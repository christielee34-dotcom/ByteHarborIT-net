// @polsia:user-owned
'use client';

import { type FormEvent, useEffect, useRef, useState } from 'react';
import {
  RequestConfirmation,
  type RequestConfirmationStatus,
} from '@/components/custom/request-confirmation';
import { Button } from '@/components/ui/button';
import { apiFetch } from '@/lib/api-client';
import { formatGuideIssueDetails } from '@/lib/business/guide-request-context';
import {
  SupportRequestCreate,
  SupportRequestCreated,
  type SupportRequestFormValues,
} from '@/lib/contracts/support-request';

const issueTypes = [
  ['network', 'Wi-Fi or network'],
  ['device', 'Computer or device'],
  ['security', 'Security concern'],
  ['account_access', 'Account or sign-in access'],
  ['files_data', 'Files or data'],
  ['other', 'Something else'],
] as const;

const initialValues: SupportRequestFormValues = {
  requesterName: '',
  requesterEmail: '',
  requesterPhone: '',
  requesterType: 'individual',
  businessName: '',
  issueType: 'other',
  riskLevel: 'routine',
  deviceOrService: '',
  device: '',
  operatingSystem: '',
  issueSummary: '',
  issueDetails: '',
  stepsTried: '',
};

type FieldName = keyof SupportRequestFormValues;
type FieldErrors = Partial<Record<FieldName, string>>;

export function RequestForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState(initialValues);
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<RequestConfirmationStatus | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const guideContext = formatGuideIssueDetails(params.get('guideTitle'), params.get('guideUrl'));
    if (guideContext) {
      setValues((current) =>
        current.issueDetails.length > 0 ? current : { ...current, issueDetails: guideContext },
      );
    }
  }, []);

  function update<K extends FieldName>(field: K, value: SupportRequestFormValues[K]) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function errorText(field: FieldName) {
    const message = errors[field];
    return message ? (
      <span className="bh-field-error" id={`${field}-error`}>
        {message}
      </span>
    ) : null;
  }

  function nextStep() {
    if (!formRef.current?.reportValidity()) return;
    setSubmitError(null);
    setStep((current) => Math.min(current + 1, 3));
  }

  function previousStep() {
    setSubmitError(null);
    setStep((current) => Math.max(current - 1, 1));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);
    const parsed = SupportRequestCreate.safeParse(values);
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const [field, messages] of Object.entries(parsed.error.flatten().fieldErrors)) {
        const message = messages?.[0];
        if (message) nextErrors[field as FieldName] = message;
      }
      setErrors(nextErrors);
      if (nextErrors.requesterName || nextErrors.requesterEmail || nextErrors.requesterPhone) {
        setStep(3);
      } else if (
        nextErrors.deviceOrService ||
        nextErrors.device ||
        nextErrors.operatingSystem ||
        nextErrors.issueSummary ||
        nextErrors.issueDetails ||
        nextErrors.stepsTried
      ) {
        setStep(2);
      } else {
        setStep(1);
      }
      return;
    }

    setSubmitting(true);
    try {
      const result = await apiFetch('/api/requests', {
        method: 'POST',
        body: JSON.stringify(parsed.data),
        schema: SupportRequestCreated,
      });
      setSubmitted({
        requesterReceipt: result.requesterReceipt,
        ownerNotification: result.ownerNotification,
      });
    } catch (error) {
      const cause = error instanceof Error ? error.cause : undefined;
      if (typeof cause === 'object' && cause !== null && 'errors' in cause) {
        const serverErrors = (cause as { errors?: Record<string, string> }).errors;
        if (serverErrors) {
          const nextErrors: FieldErrors = {};
          for (const [field, message] of Object.entries(serverErrors)) {
            if (message) nextErrors[field as FieldName] = message;
          }
          setErrors(nextErrors);
          if (nextErrors.requesterName || nextErrors.requesterEmail || nextErrors.requesterPhone) {
            setStep(3);
          } else if (
            nextErrors.deviceOrService ||
            nextErrors.device ||
            nextErrors.operatingSystem ||
            nextErrors.issueSummary ||
            nextErrors.issueDetails ||
            nextErrors.stepsTried
          ) {
            setStep(2);
          } else {
            setStep(1);
          }
          return;
        }
      }
      setSubmitError('We could not save your request just now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return <RequestConfirmation status={submitted} />;
  }

  return (
    <section className="bh-request-card" aria-labelledby="form-title">
      <div className="bh-form-heading">
        <div>
          <p className="bh-form-kicker">Step {step} of 3</p>
          <h2 id="form-title">
            {step === 1
              ? 'What is happening?'
              : step === 2
                ? 'Tell us a little more.'
                : 'How can we reach you?'}
          </h2>
        </div>
        <span className="bh-form-step-count" aria-hidden="true">
          0{step}
          <span> / 03</span>
        </span>
      </div>
      <div className="bh-form-progress" aria-hidden="true">
        {[1, 2, 3].map((item) => (
          <span key={item} className={item <= step ? 'is-complete' : ''} />
        ))}
      </div>

      <form ref={formRef} onSubmit={handleSubmit} noValidate>
        {step === 1 ? (
          <div className="bh-form-fields">
            <fieldset className="bh-fieldset">
              <legend>Who are you requesting help for?</legend>
              <div className="bh-choice-row">
                <label
                  className={
                    values.requesterType === 'individual' ? 'bh-choice is-selected' : 'bh-choice'
                  }
                >
                  <input
                    type="radio"
                    name="requesterType"
                    value="individual"
                    checked={values.requesterType === 'individual'}
                    onChange={() => update('requesterType', 'individual')}
                  />
                  <span>Myself or my household</span>
                </label>
                <label
                  className={
                    values.requesterType === 'small_business'
                      ? 'bh-choice is-selected'
                      : 'bh-choice'
                  }
                >
                  <input
                    type="radio"
                    name="requesterType"
                    value="small_business"
                    checked={values.requesterType === 'small_business'}
                    onChange={() => update('requesterType', 'small_business')}
                  />
                  <span>My small business</span>
                </label>
              </div>
            </fieldset>

            {values.requesterType === 'small_business' ? (
              <div className="bh-field">
                <label htmlFor="businessName">Business name</label>
                <input
                  id="businessName"
                  name="businessName"
                  value={values.businessName}
                  onChange={(event) => update('businessName', event.currentTarget.value)}
                  required
                  maxLength={120}
                  aria-invalid={Boolean(errors.businessName)}
                  aria-describedby={errors.businessName ? 'businessName-error' : undefined}
                />
                {errorText('businessName')}
              </div>
            ) : null}

            <div className="bh-field">
              <label htmlFor="issueType">Which area is affected?</label>
              <select
                id="issueType"
                name="issueType"
                value={values.issueType}
                onChange={(event) =>
                  update(
                    'issueType',
                    event.currentTarget.value as SupportRequestFormValues['issueType'],
                  )
                }
                required
              >
                {issueTypes.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              {errorText('issueType')}
            </div>

            <fieldset className="bh-fieldset">
              <legend>How risky does this feel right now?</legend>
              <div className="bh-risk-options">
                <label
                  className={
                    values.riskLevel === 'routine' ? 'bh-risk-choice is-selected' : 'bh-risk-choice'
                  }
                >
                  <input
                    type="radio"
                    name="riskLevel"
                    value="routine"
                    checked={values.riskLevel === 'routine'}
                    onChange={() => update('riskLevel', 'routine')}
                    required
                  />
                  <span>
                    <strong>Unresolved issue</strong>
                    <small>A problem is stopping work or getting in the way.</small>
                  </span>
                </label>
                <label
                  className={
                    values.riskLevel === 'security_concern'
                      ? 'bh-risk-choice is-selected'
                      : 'bh-risk-choice'
                  }
                >
                  <input
                    type="radio"
                    name="riskLevel"
                    value="security_concern"
                    checked={values.riskLevel === 'security_concern'}
                    onChange={() => update('riskLevel', 'security_concern')}
                  />
                  <span>
                    <strong>Security concern</strong>
                    <small>Something unexpected could affect access or safety.</small>
                  </span>
                </label>
                <label
                  className={
                    values.riskLevel === 'data_at_risk'
                      ? 'bh-risk-choice is-selected'
                      : 'bh-risk-choice'
                  }
                >
                  <input
                    type="radio"
                    name="riskLevel"
                    value="data_at_risk"
                    checked={values.riskLevel === 'data_at_risk'}
                    onChange={() => update('riskLevel', 'data_at_risk')}
                  />
                  <span>
                    <strong>Files or device at risk</strong>
                    <small>Important data or hardware may be affected.</small>
                  </span>
                </label>
              </div>
            </fieldset>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="bh-form-fields">
            <div className="bh-field">
              <label htmlFor="deviceOrService">Device or service</label>
              <input
                id="deviceOrService"
                name="deviceOrService"
                placeholder="For example, office Wi-Fi or a work laptop"
                value={values.deviceOrService}
                onChange={(event) => update('deviceOrService', event.currentTarget.value)}
                required
                minLength={2}
                maxLength={120}
                aria-invalid={Boolean(errors.deviceOrService)}
                aria-describedby={errors.deviceOrService ? 'deviceOrService-error' : undefined}
              />
              {errorText('deviceOrService')}
            </div>
            <div className="bh-field">
              <label htmlFor="device">Device</label>
              <input
                id="device"
                name="device"
                placeholder="e.g., laptop or desktop"
                value={values.device}
                onChange={(event) => update('device', event.currentTarget.value)}
                required
                minLength={2}
                maxLength={120}
                aria-invalid={Boolean(errors.device)}
                aria-describedby={errors.device ? 'device-error' : undefined}
              />
              {errorText('device')}
            </div>
            <div className="bh-field">
              <label htmlFor="operatingSystem">Operating system</label>
              <input
                id="operatingSystem"
                name="operatingSystem"
                placeholder="e.g., Windows, macOS, iOS, Android, or Linux"
                value={values.operatingSystem}
                onChange={(event) => update('operatingSystem', event.currentTarget.value)}
                required
                minLength={2}
                maxLength={120}
                aria-invalid={Boolean(errors.operatingSystem)}
                aria-describedby={errors.operatingSystem ? 'operatingSystem-error' : undefined}
              />
              {errorText('operatingSystem')}
            </div>
            <div className="bh-field">
              <label htmlFor="issueSummary">Short summary</label>
              <input
                id="issueSummary"
                name="issueSummary"
                placeholder="What is the main problem?"
                value={values.issueSummary}
                onChange={(event) => update('issueSummary', event.currentTarget.value)}
                required
                minLength={5}
                maxLength={140}
                aria-invalid={Boolean(errors.issueSummary)}
                aria-describedby={errors.issueSummary ? 'issueSummary-error' : undefined}
              />
              {errorText('issueSummary')}
            </div>
            <div className="bh-field">
              <label htmlFor="issueDetails">What have you noticed?</label>
              <textarea
                id="issueDetails"
                name="issueDetails"
                placeholder="Include any message you see and when the issue started."
                value={values.issueDetails}
                onChange={(event) => update('issueDetails', event.currentTarget.value)}
                required
                minLength={20}
                maxLength={4000}
                rows={5}
                aria-invalid={Boolean(errors.issueDetails)}
                aria-describedby={
                  errors.issueDetails
                    ? 'issueDetails-error issueDetails-hint issueDetails-safety'
                    : 'issueDetails-hint issueDetails-safety'
                }
              />
              {errorText('issueDetails')}
              <span id="issueDetails-hint" className="bh-field-hint">
                A few sentences help us understand what is still unresolved.
              </span>
              <p id="issueDetails-safety" className="bh-request-reminder">
                Please do not share passwords, verification codes, or payment details. A description
                of what happened is enough for us to understand the issue.
              </p>
            </div>
            <div className="bh-field">
              <label htmlFor="stepsTried">
                What have you already tried? <span>Optional</span>
              </label>
              <textarea
                id="stepsTried"
                name="stepsTried"
                placeholder="List any steps and what happened."
                value={values.stepsTried}
                onChange={(event) => update('stepsTried', event.currentTarget.value)}
                maxLength={2000}
                rows={3}
                aria-invalid={Boolean(errors.stepsTried)}
                aria-describedby={errors.stepsTried ? 'stepsTried-error' : undefined}
              />
              {errorText('stepsTried')}
            </div>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="bh-form-fields">
            <p className="bh-contact-intro">
              Add contact details for this request. You do not need to create or sign in to an
              account.
            </p>
            <div className="bh-field">
              <label htmlFor="requesterName">Your name</label>
              <input
                id="requesterName"
                name="requesterName"
                autoComplete="name"
                value={values.requesterName}
                onChange={(event) => update('requesterName', event.currentTarget.value)}
                required
                minLength={2}
                maxLength={100}
                aria-invalid={Boolean(errors.requesterName)}
                aria-describedby={errors.requesterName ? 'requesterName-error' : undefined}
              />
              {errorText('requesterName')}
            </div>
            <div className="bh-field">
              <label htmlFor="requesterEmail">Email address</label>
              <input
                id="requesterEmail"
                name="requesterEmail"
                type="email"
                autoComplete="email"
                value={values.requesterEmail}
                onChange={(event) => update('requesterEmail', event.currentTarget.value)}
                required
                maxLength={254}
                aria-invalid={Boolean(errors.requesterEmail)}
                aria-describedby={errors.requesterEmail ? 'requesterEmail-error' : undefined}
              />
              {errorText('requesterEmail')}
            </div>
            <div className="bh-field">
              <label htmlFor="requesterPhone">
                Phone number <span>Optional</span>
              </label>
              <input
                id="requesterPhone"
                name="requesterPhone"
                type="tel"
                autoComplete="tel"
                value={values.requesterPhone}
                onChange={(event) => update('requesterPhone', event.currentTarget.value)}
                maxLength={30}
                aria-invalid={Boolean(errors.requesterPhone)}
                aria-describedby={errors.requesterPhone ? 'requesterPhone-error' : undefined}
              />
              {errorText('requesterPhone')}
            </div>
            <aside className="bh-request-pricing-notice" aria-label="Consulting fee">
              <h3>Consulting fee</h3>
              <p>
                The flat consulting fee is 20$. It is not charged upfront and is due only at the end
                of service.
              </p>
            </aside>
          </div>
        ) : null}

        {submitError ? (
          <p className="bh-form-submit-error" role="alert">
            {submitError}
          </p>
        ) : null}
        <div className="bh-form-actions">
          {step > 1 ? (
            <Button type="button" variant="outline" onClick={previousStep} disabled={submitting}>
              Back
            </Button>
          ) : (
            <span />
          )}
          {step < 3 ? (
            <Button
              type="button"
              onClick={(event) => {
                event.preventDefault();
                nextStep();
              }}
            >
              Continue
            </Button>
          ) : (
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Saving request…' : 'Submit request'}
            </Button>
          )}
        </div>
      </form>
      <p className="bh-form-footnote">
        We’ll try to email you a receipt once your request is saved. No account is required.
      </p>
    </section>
  );
}
