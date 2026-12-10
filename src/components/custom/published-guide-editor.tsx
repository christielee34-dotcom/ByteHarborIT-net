// @polsia:user-owned
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { GuideReader } from '@/components/custom/published-guide-page';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { apiFetch } from '@/lib/api-client';
import {
  GUIDE_AUDIENCE_EXAMPLE,
  GUIDE_SUMMARY_EXAMPLE,
  slugFromGuideTitle,
} from '@/lib/business/guide-publication';
import { type GuideDraft, GuideDraftList } from '@/lib/contracts/guide-draft';
import {
  GuideDraftPreview,
  type GuideDraftPreviewItem,
  type PublishedGuide,
  type PublishedGuideAdmin,
  PublishedGuideItem,
  PublishedGuideList,
  PublishedGuideStatus,
  PublishGuideDraft,
  type PublishGuideDraftInput,
} from '@/lib/contracts/published-guide';
import { applyServerErrors } from '@/lib/forms';

const emptyValues: PublishGuideDraftInput = {
  draftId: '',
  slug: '',
  description: GUIDE_SUMMARY_EXAMPLE,
  audience: GUIDE_AUDIENCE_EXAMPLE,
  sources: [],
};

export function PublishedGuideEditor({ publicOrigin }: { publicOrigin: string }) {
  const [drafts, setDrafts] = useState<GuideDraft[] | null>(null);
  const [items, setItems] = useState<PublishedGuideAdmin[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [withdrawingId, setWithdrawingId] = useState<string | null>(null);
  const [publishedResult, setPublishedResult] = useState<PublishedGuide | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewRetryKey, setPreviewRetryKey] = useState(0);
  const [previewDraft, setPreviewDraft] = useState<GuideDraftPreviewItem | null>(null);
  const [previewState, setPreviewState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const form = useForm<PublishGuideDraftInput>({
    resolver: zodResolver(PublishGuideDraft),
    defaultValues: emptyValues,
  });
  const sourceFields = useFieldArray({ control: form.control, name: 'sources' });
  const selectedDraftId = form.watch('draftId');
  const selectedDraft = drafts?.find((draft) => draft.id === selectedDraftId) ?? null;
  const previewSlug = form.watch('slug') ?? '';
  const previewDescription = form.watch('description') ?? '';
  const previewAudience = form.watch('audience') ?? '';
  const previewSources = form.watch('sources') ?? [];

  useEffect(() => {
    if (!previewOpen || !selectedDraftId) return;

    let active = true;
    setPreviewDraft(null);
    setPreviewState('loading');
    const path = `/api/admin/guides/${encodeURIComponent(selectedDraftId)}/preview?slug=${encodeURIComponent(previewSlug)}&refresh=${previewRetryKey}`;
    apiFetch(path, { schema: GuideDraftPreview, cache: 'no-store' })
      .then((result) => {
        if (!active) return;
        if (result.id !== selectedDraftId || result.slug !== previewSlug) {
          setPreviewDraft(null);
          setPreviewState('error');
          return;
        }
        setPreviewDraft(result);
        setPreviewState('ready');
      })
      .catch(() => {
        if (!active) return;
        setPreviewDraft(null);
        setPreviewState('error');
      });

    return () => {
      active = false;
    };
  }, [previewOpen, previewRetryKey, previewSlug, selectedDraftId]);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch('/api/admin/guides', { schema: GuideDraftList }),
      apiFetch('/api/admin/published-guides', { schema: PublishedGuideList }),
    ])
      .then(([draftList, publishedList]) => {
        if (!active) return;
        setDrafts(draftList.items);
        setItems(publishedList.items);
      })
      .catch(() => {
        if (active) setLoadError(true);
      });
    return () => {
      active = false;
    };
  }, []);

  function selectDraft(draftId: string) {
    setPreviewDraft(null);
    setPreviewState('idle');
    const draft = drafts?.find((item) => item.id === draftId);
    if (!draft) {
      form.reset(emptyValues);
      setPublishedResult(null);
      setPreviewOpen(false);
      return;
    }

    const suggestedSlug = slugFromGuideTitle(draft.title);
    const matchingPublication =
      items?.find((item) => item.slug === suggestedSlug) ??
      items?.find((item) => item.title === draft.title);
    form.reset({
      draftId,
      slug: matchingPublication?.slug ?? suggestedSlug,
      description: matchingPublication?.description ?? GUIDE_SUMMARY_EXAMPLE,
      audience: matchingPublication?.audience ?? GUIDE_AUDIENCE_EXAMPLE,
      sources: matchingPublication?.sources ?? [],
      publishedSlug: matchingPublication?.slug,
      publishedUpdatedAt: matchingPublication?.updatedAt,
    });
    setPublishedResult(null);
  }

  function showSavedPreview() {
    if (!selectedDraft) return;
    if (previewOpen) {
      setPreviewRetryKey((current) => current + 1);
      return;
    }
    setPreviewOpen(true);
  }

  const onSubmit = form.handleSubmit(async (values) => {
    setPublishedResult(null);
    try {
      const saved = await apiFetch('/api/admin/guides/publish', {
        method: 'POST',
        body: JSON.stringify(values),
        schema: PublishedGuideItem,
      });
      setItems((current) => [
        { ...saved, isPublished: true },
        ...(current ?? []).filter(
          (item) => item.slug !== saved.slug && item.slug !== values.publishedSlug,
        ),
      ]);
      form.setValue('publishedSlug', saved.slug);
      form.setValue('publishedUpdatedAt', saved.updatedAt);
      setPublishedResult(saved);
      toast.success('Guide published.');
    } catch (error) {
      const cause = error instanceof Error ? error.cause : null;
      const code =
        typeof cause === 'object' && cause !== null && 'error' in cause ? cause.error : null;
      if (code === 'publication_changed') {
        toast.error(
          'This guide changed after you opened the editor. Reload it before publishing again.',
        );
        return;
      }
      const applied = error instanceof Error && applyServerErrors(error.cause, form.setError);
      if (!applied) toast.error('Could not publish this guide. Your draft is still private.');
    }
  });

  async function withdrawGuide(item: PublishedGuideAdmin) {
    setWithdrawingId(item.id);
    try {
      const withdrawn = await apiFetch(
        `/api/admin/published-guides/${encodeURIComponent(item.id)}/withdraw`,
        { method: 'POST', schema: PublishedGuideStatus },
      );
      setItems(
        (current) =>
          current?.map((currentItem) =>
            currentItem.id === withdrawn.id
              ? { ...currentItem, isPublished: withdrawn.isPublished }
              : currentItem,
          ) ?? current,
      );
      toast.success('Guide withdrawn from public access.');
    } catch {
      toast.error('Could not withdraw this guide. Its published state was not changed.');
    } finally {
      setWithdrawingId(null);
    }
  }

  return (
    <section className="mb-8 flex flex-col gap-4" aria-labelledby="published-guides-heading">
      <div className="space-y-1">
        <p className="text-sm font-medium uppercase tracking-[0.16em] text-primary">
          Public content
        </p>
        <h2 id="published-guides-heading" className="text-2xl font-semibold tracking-tight">
          Publish a saved guide
        </h2>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Choose a private draft. Its saved title and body become the public guide; you can edit its
          URL, summary, audience, and official source links before publishing.
        </p>
      </div>

      {loadError ? (
        <Card role="alert" className="border-destructive/40">
          <CardContent className="pt-6 text-sm">
            Guide publishing data could not be loaded.
          </CardContent>
        </Card>
      ) : drafts === null || items === null ? (
        <Card>
          <CardContent className="pt-6 text-sm text-muted-foreground" aria-live="polite">
            Loading saved guides…
          </CardContent>
        </Card>
      ) : drafts.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-sm text-muted-foreground">
            Save a guide draft before publishing it.
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="pt-6">
            <Form {...form}>
              <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
                <FormField
                  control={form.control}
                  name="draftId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Saved draft</FormLabel>
                      <FormControl>
                        <select
                          {...field}
                          value={field.value}
                          onChange={(event) => selectDraft(event.target.value)}
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                          disabled={form.formState.isSubmitting}
                        >
                          <option value="">Choose a saved draft</option>
                          {drafts.map((draft) => (
                            <option key={draft.id} value={draft.id}>
                              {draft.title}
                            </option>
                          ))}
                        </select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {selectedDraft ? (
                  <Card className="bg-muted/40">
                    <CardHeader>
                      <CardTitle className="text-lg">{selectedDraft.title}</CardTitle>
                      <CardDescription>Saved draft content that will be published</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="max-h-64 overflow-y-auto whitespace-pre-wrap break-words text-sm leading-6">
                        {selectedDraft.body}
                      </p>
                    </CardContent>
                  </Card>
                ) : null}

                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={!selectedDraft || form.formState.isSubmitting}
                    onClick={showSavedPreview}
                  >
                    {previewOpen ? 'Refresh saved preview' : 'Preview saved guide'}
                  </Button>
                  {previewOpen ? (
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => {
                        setPreviewOpen(false);
                        setPreviewDraft(null);
                      }}
                    >
                      Close preview
                    </Button>
                  ) : null}
                </div>

                {previewOpen ? (
                  <section aria-labelledby="saved-guide-preview-title">
                    <Card>
                      <CardHeader>
                        <CardTitle id="saved-guide-preview-title" className="text-lg">
                          Private guide preview
                        </CardTitle>
                        <CardDescription>
                          Preview uses the saved title and body. Unsaved draft edits appear after
                          you save them.
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        {previewState === 'loading' ? (
                          <p className="py-8 text-sm text-muted-foreground" aria-live="polite">
                            Loading saved preview…
                          </p>
                        ) : null}
                        {previewState === 'error' ? (
                          <p className="py-8 text-sm text-destructive" role="alert">
                            This saved draft preview could not be loaded. Select the draft again or
                            refresh the preview. No other draft is shown.
                          </p>
                        ) : null}
                        {previewState === 'ready' && previewDraft ? (
                          <div className="bh-wifi-guide bh-browser-guide bh-guide-private-preview">
                            <GuideReader
                              publicOrigin={publicOrigin}
                              guide={{
                                slug: previewDraft.slug,
                                title: previewDraft.title,
                                description: previewDescription,
                                audience: previewAudience,
                                body: previewDraft.body,
                                sources: previewSources,
                              }}
                            />
                          </div>
                        ) : null}
                      </CardContent>
                    </Card>
                  </section>
                ) : null}

                <FormField
                  control={form.control}
                  name="slug"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Public URL slug</FormLabel>
                      <FormControl>
                        <Input
                          maxLength={100}
                          autoComplete="off"
                          placeholder="wifi-checks"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Summary</FormLabel>
                      <FormControl>
                        <Textarea maxLength={320} rows={2} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="audience"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Audience</FormLabel>
                      <FormControl>
                        <Input maxLength={160} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <section className="flex flex-col gap-3" aria-labelledby="guide-sources-heading">
                  <div className="space-y-1">
                    <h3 id="guide-sources-heading" className="text-base font-semibold">
                      Official sources
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      These HTTPS links appear in the public guide. Existing links are prefilled
                      when you select a previously published guide.
                    </p>
                  </div>
                  {sourceFields.fields.map((source, index) => (
                    <div
                      className="grid gap-3 rounded-lg border border-border p-4 sm:grid-cols-2"
                      key={source.id}
                    >
                      <FormField
                        control={form.control}
                        name={`sources.${index}.label`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Source name</FormLabel>
                            <FormControl>
                              <Input maxLength={140} {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`sources.${index}.url`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>HTTPS URL</FormLabel>
                            <FormControl>
                              <Input type="url" inputMode="url" maxLength={2048} {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        className="sm:col-span-2 sm:justify-self-start"
                        disabled={form.formState.isSubmitting}
                        onClick={() => sourceFields.remove(index)}
                      >
                        Remove source {index + 1}
                      </Button>
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    className="self-start"
                    disabled={sourceFields.fields.length >= 24 || form.formState.isSubmitting}
                    onClick={() => sourceFields.append({ label: '', url: '' })}
                  >
                    Add source
                  </Button>
                  {form.formState.errors.sources?.message ? (
                    <p className="text-sm font-medium text-destructive" role="alert">
                      {form.formState.errors.sources.message}
                    </p>
                  ) : null}
                </section>
                <Button type="submit" disabled={form.formState.isSubmitting || !selectedDraft}>
                  {form.formState.isSubmitting ? 'Publishing…' : 'Publish selected draft'}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}

      {publishedResult ? (
        <Card role="status" className="border-primary/30">
          <CardHeader>
            <CardTitle className="text-lg">Guide published</CardTitle>
            <CardDescription>
              Public guide: <Link href={`/${publishedResult.slug}`}>/{publishedResult.slug}</Link>
            </CardDescription>
          </CardHeader>
        </Card>
      ) : null}

      {items && items.length > 0 ? (
        <section className="flex flex-col gap-3" aria-labelledby="published-guide-list-heading">
          <h3 id="published-guide-list-heading" className="text-lg font-semibold">
            Guide inventory
          </h3>
          {items.map((item) => (
            <Card key={item.id}>
              <CardHeader>
                <CardTitle className="text-lg">{item.title}</CardTitle>
                <CardDescription>
                  {item.isPublished ? (
                    <>
                      Public at <Link href={`/${item.slug}`}>/{item.slug}</Link>
                    </>
                  ) : (
                    <>Unpublished · not public at /{item.slug}</>
                  )}{' '}
                  · Audience: {item.audience}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3 pt-0">
                <p className="text-sm text-muted-foreground">
                  {item.isPublished
                    ? 'This guide is currently available to the public.'
                    : 'Content and source links are retained. Choose its saved draft above and publish with this URL to restore it.'}
                </p>
                {item.isPublished ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void withdrawGuide(item)}
                    disabled={withdrawingId === item.id}
                  >
                    {withdrawingId === item.id ? 'Withdrawing…' : 'Withdraw guide'}
                  </Button>
                ) : null}
              </CardContent>
            </Card>
          ))}
        </section>
      ) : null}
    </section>
  );
}
