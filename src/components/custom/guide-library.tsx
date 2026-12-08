// @polsia:user-owned
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { BookOpenText, FilePlus2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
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
  type GuideDraft,
  GuideDraftCreate,
  type GuideDraftFormValues,
  GuideDraftItem,
  GuideDraftList,
} from '@/lib/contracts/guide-draft';
import { applyServerErrors } from '@/lib/forms';

const dateFormatter = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' });

export function GuideLibrary() {
  const [drafts, setDrafts] = useState<GuideDraft[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [editingDraftId, setEditingDraftId] = useState<string | null>(null);
  const form = useForm<GuideDraftFormValues>({
    resolver: zodResolver(GuideDraftCreate),
    defaultValues: { title: '', body: '' },
  });

  useEffect(() => {
    let active = true;
    apiFetch('/api/admin/guides', { schema: GuideDraftList })
      .then(({ items }) => {
        if (active) setDrafts(items);
      })
      .catch(() => {
        if (active) setLoadError(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      const saved = await apiFetch('/api/admin/guides', {
        method: editingDraftId ? 'PATCH' : 'POST',
        body: JSON.stringify(editingDraftId ? { id: editingDraftId, ...values } : values),
        schema: GuideDraftItem,
      });

      const refreshed = await apiFetch('/api/admin/guides', { schema: GuideDraftList });
      const savedDraft = refreshed.items.find((draft) => draft.id === saved.id);
      if (
        !savedDraft ||
        savedDraft.title !== values.title ||
        savedDraft.body !== values.body ||
        savedDraft.status !== 'draft'
      ) {
        throw new Error('The saved draft could not be confirmed in the guide library.');
      }

      setDrafts(refreshed.items);
      form.reset({ title: '', body: '' });
      setIsCreating(false);
      setEditingDraftId(null);
      toast.success('Guide draft saved.');
    } catch (error) {
      const applied = error instanceof Error && applyServerErrors(error.cause, form.setError);
      if (!applied) toast.error('Could not save the guide draft. Please try again.');
    }
  });

  function startNewDraft() {
    setEditingDraftId(null);
    form.reset({ title: '', body: '' });
    setIsCreating(true);
  }

  function startEditingDraft(draft: GuideDraft) {
    setIsCreating(false);
    setEditingDraftId(draft.id);
    form.reset({ title: draft.title, body: draft.body });
  }

  function cancelEditor() {
    form.reset({ title: '', body: '' });
    setIsCreating(false);
    setEditingDraftId(null);
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium uppercase tracking-[0.16em] text-primary">
            Private content library
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">Guide drafts</h1>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Write and save troubleshooting guides for ByteHarbor. Drafts are visible only in this
            verified admin area.
          </p>
        </div>
        {!isCreating && editingDraftId === null && drafts?.length ? (
          <Button type="button" onClick={startNewDraft}>
            <FilePlus2 aria-hidden="true" className="size-4" />
            New draft
          </Button>
        ) : null}
      </header>

      {loadError ? (
        <Card role="alert" className="border-destructive/40">
          <CardHeader>
            <CardTitle>Guides could not be loaded</CardTitle>
            <CardDescription>Refresh the page and try again.</CardDescription>
          </CardHeader>
        </Card>
      ) : drafts === null ? (
        <div
          className="rounded-xl border border-border bg-card px-6 py-10 text-sm text-muted-foreground"
          aria-live="polite"
        >
          Loading guide drafts…
        </div>
      ) : drafts.length === 0 && !isCreating ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-start gap-5 px-6 py-10 sm:px-8">
            <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
              <BookOpenText aria-hidden="true" className="size-5" />
            </span>
            <div className="space-y-2">
              <h2 className="text-xl font-semibold tracking-tight">No guide drafts yet</h2>
              <p className="max-w-xl text-sm leading-6 text-muted-foreground">
                Start the library with a title and body. Your first draft will stay private here
                until you decide what to do with it later.
              </p>
            </div>
            <Button type="button" onClick={startNewDraft}>
              <FilePlus2 aria-hidden="true" className="size-4" />
              Create first draft
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {isCreating || editingDraftId !== null ? (
        <Card>
          <CardHeader>
            <CardTitle>{editingDraftId ? 'Edit guide draft' : 'New guide draft'}</CardTitle>
            <CardDescription>
              {editingDraftId
                ? 'Update the title and body of this saved private draft.'
                : 'Enter a title and the guide body to save a private draft.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input maxLength={160} autoComplete="off" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="body"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Guide body</FormLabel>
                      <FormControl>
                        <Textarea
                          className="min-h-56 resize-y leading-6"
                          maxLength={20000}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex flex-wrap gap-3">
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? 'Saving…' : 'Save draft'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={form.formState.isSubmitting}
                    onClick={cancelEditor}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      ) : null}

      {drafts && drafts.length > 0 ? (
        <section className="flex flex-col gap-4" aria-labelledby="saved-guides-heading">
          <div className="flex items-center justify-between gap-4">
            <h2 id="saved-guides-heading" className="text-lg font-semibold tracking-tight">
              Saved drafts
            </h2>
            <span className="text-sm text-muted-foreground">
              {drafts.length} {drafts.length === 1 ? 'draft' : 'drafts'}
            </span>
          </div>
          <div className="flex flex-col gap-4">
            {drafts.map((draft) => (
              <Card key={draft.id}>
                <CardHeader className="gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1">
                    <CardTitle className="break-words text-lg">{draft.title}</CardTitle>
                    <CardDescription>
                      Draft · Saved {dateFormatter.format(new Date(draft.createdAt))}
                    </CardDescription>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    aria-pressed={editingDraftId === draft.id}
                    onClick={() => startEditingDraft(draft)}
                  >
                    {editingDraftId === draft.id ? 'Editing draft' : 'Edit draft'}
                  </Button>
                </CardHeader>
                <CardContent>
                  <p className="whitespace-pre-wrap break-words text-sm leading-6 text-card-foreground">
                    {draft.body}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
