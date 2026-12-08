// @polsia:user-owned
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { apiFetch } from '@/lib/api-client';
import {
  GuideFeedbackVoteResponse,
  type GuideFeedbackVoteValue,
} from '@/lib/contracts/guide-feedback';

type SubmissionState = 'idle' | 'submitting' | 'submitted' | 'error';

export function GuideFeedbackPrompt({ guideSlug }: { guideSlug: string }) {
  const [state, setState] = useState<SubmissionState>('idle');

  async function submitVote(vote: GuideFeedbackVoteValue) {
    setState('submitting');
    try {
      await apiFetch(`/api/guides/${encodeURIComponent(guideSlug)}/feedback`, {
        method: 'POST',
        body: JSON.stringify({ vote }),
        schema: GuideFeedbackVoteResponse,
      });
      setState('submitted');
    } catch {
      setState('error');
    }
  }

  return (
    <section className="mt-10 border-t border-border pt-6" aria-labelledby="guide-feedback-title">
      <fieldset disabled={state === 'submitting' || state === 'submitted'}>
        <legend id="guide-feedback-title" className="text-base font-semibold">
          Was this guide helpful?
        </legend>
        <p className="mt-1 text-sm text-muted-foreground">No sign-in or personal details needed.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button type="button" variant="outline" onClick={() => void submitVote('yes')}>
            Yes
          </Button>
          <Button type="button" variant="outline" onClick={() => void submitVote('no')}>
            No
          </Button>
        </div>
      </fieldset>
      {state === 'submitting' ? (
        <output className="mt-3 block text-sm text-muted-foreground" aria-live="polite">
          Submitting your feedback…
        </output>
      ) : null}
      {state === 'submitted' ? (
        <output className="mt-3 block text-sm font-medium text-primary" aria-live="polite">
          Thanks. Your feedback has been recorded.
        </output>
      ) : null}
      {state === 'error' ? (
        <p className="mt-3 text-sm font-medium text-destructive" role="alert" aria-live="assertive">
          Your feedback could not be submitted. Please try again.
        </p>
      ) : null}
    </section>
  );
}
