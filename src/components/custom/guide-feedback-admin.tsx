// @polsia:user-owned
'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api-client';
import {
  type GuideFeedbackAdminItemValue,
  GuideFeedbackAdminList,
} from '@/lib/contracts/guide-feedback';

export function GuideFeedbackAdmin() {
  const [items, setItems] = useState<GuideFeedbackAdminItemValue[] | null>(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch('/api/admin/guide-feedback', { schema: GuideFeedbackAdminList })
      .then((result) => {
        if (active) setItems(result.items);
      })
      .catch(() => {
        if (active) setHasError(true);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="mb-10 space-y-4" aria-labelledby="guide-feedback-admin-title">
      <div>
        <h2 id="guide-feedback-admin-title" className="text-xl font-semibold tracking-tight">
          Guide feedback totals
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Helpful and not-helpful votes across public guides.
        </p>
      </div>
      {hasError ? (
        <p
          className="rounded-lg border border-destructive/40 p-4 text-sm text-destructive"
          role="alert"
        >
          Guide feedback totals could not be loaded.
        </p>
      ) : items === null ? (
        <output
          className="block rounded-lg border border-border p-4 text-sm text-muted-foreground"
          aria-live="polite"
        >
          Loading guide feedback totals…
        </output>
      ) : items.length === 0 ? (
        <p className="rounded-lg border border-border p-4 text-sm text-muted-foreground">
          No public troubleshooting guides are available.
        </p>
      ) : (
        <ul className="grid gap-3">
          {items.map((item) => (
            <li key={item.guideSlug} className="rounded-lg border border-border bg-card p-4">
              <h3 className="font-medium">{item.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground">/{item.guideSlug}</p>
              <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-muted-foreground">Helpful</dt>
                  <dd className="font-semibold tabular-nums">{item.helpfulCount}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Not helpful</dt>
                  <dd className="font-semibold tabular-nums">{item.notHelpfulCount}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
