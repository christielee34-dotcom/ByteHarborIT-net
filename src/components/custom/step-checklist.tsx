// @polsia:user-owned
'use client';

import { useEffect, useState } from 'react';

type GuideCheck = {
  number: string;
  title: string;
  text: string;
};

type StepChecklistProps = {
  checks: readonly GuideCheck[];
  storageScope?: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function StepChecklist({ checks, storageScope }: StepChecklistProps) {
  const [triedSteps, setTriedSteps] = useState<Record<string, boolean>>({});
  const [storageReady, setStorageReady] = useState(false);
  const [resetMessage, setResetMessage] = useState('');
  const storageKey = storageScope ? `byteharbor:guide-checklist:${storageScope}` : null;

  useEffect(() => {
    if (!storageKey) {
      setStorageReady(true);
      return;
    }
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (isRecord(parsed)) {
          const restored: Record<string, boolean> = {};
          for (const check of checks) {
            if (parsed[check.number] === true) restored[check.number] = true;
          }
          setTriedSteps(restored);
        }
      }
    } catch {
      // Keep the checklist usable when browser storage is unavailable or malformed.
    }
    setStorageReady(true);
  }, [checks, storageKey]);

  function saveSteps(nextSteps: Record<string, boolean>) {
    if (!storageKey) return;
    const selectedSteps = Object.fromEntries(
      Object.entries(nextSteps).filter(([, isChecked]) => isChecked),
    );
    try {
      if (Object.keys(selectedSteps).length === 0) {
        window.localStorage.removeItem(storageKey);
      } else {
        window.localStorage.setItem(storageKey, JSON.stringify(selectedSteps));
      }
    } catch {
      // Keep the checklist usable even if the browser blocks local storage writes.
    }
  }

  function resetSteps() {
    setTriedSteps({});
    setResetMessage('All saved checklist marks were cleared.');
    if (!storageKey) return;
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // The visible checklist still resets when browser storage is unavailable.
    }
  }

  return (
    <>
      {storageKey ? (
        <div className="bh-wifi-checklist-tools">
          <p className="bh-wifi-checklist-note">
            Marks only mean you tried a step. They are saved in this browser only and are not sent
            to ByteHarbor.
          </p>
          <button
            className="bh-wifi-checklist-reset"
            type="button"
            disabled={!storageReady}
            onClick={resetSteps}
          >
            Reset checklist
          </button>
          <output aria-live="polite" className="sr-only">
            {resetMessage}
          </output>
        </div>
      ) : (
        <p className="bh-wifi-checklist-note">
          A mark means only that you tried the step; it does not mean the problem is fixed. Marks
          are not saved or sent, and they clear when you reload this page.
        </p>
      )}
      <ol className="bh-wifi-check-list">
        {checks.map((check) => {
          const inputId = `tried-step-${check.number}`;
          const descriptionId = `tried-step-description-${check.number}`;

          return (
            <li key={check.number}>
              <span className="bh-wifi-number" aria-hidden="true">
                {check.number}
              </span>
              <div className="bh-wifi-check-content">
                <div className="bh-wifi-check-heading">
                  <h3>{check.title}</h3>
                  <label className="bh-wifi-mark-label" htmlFor={inputId}>
                    <input
                      id={inputId}
                      type="checkbox"
                      checked={triedSteps[check.number] ?? false}
                      disabled={Boolean(storageKey) && !storageReady}
                      aria-label={`I tried this step: ${check.title}`}
                      aria-describedby={descriptionId}
                      onChange={(event) => {
                        const isChecked = event.currentTarget.checked;
                        const nextSteps = {
                          ...triedSteps,
                          [check.number]: isChecked,
                        };
                        setTriedSteps(nextSteps);
                        saveSteps(nextSteps);
                      }}
                    />
                    <span>I tried this step</span>
                  </label>
                </div>
                <p id={descriptionId}>{check.text}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
