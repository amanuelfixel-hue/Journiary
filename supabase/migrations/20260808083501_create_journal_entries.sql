/*
# Create journal entries for the Journiary prototype

1. New Tables
- `journal_entries` stores short personal reflections for the shared prototype workspace.
- `id` is the unique entry identifier.
- `title` is the optional entry title shown in the archive.
- `content` stores the reflection text.
- `mood` stores the selected mood label.
- `prompt` stores the prompt used for the reflection, when applicable.
- `created_at` records when the entry was written.
- `updated_at` records the latest edit time.

2. Security
- Row level security is enabled.
- This prototype has no sign-in screen, so anon and authenticated clients receive CRUD access to the intentionally shared demo workspace.

3. Important Notes
- This is a single-tenant prototype for short-term demonstration and does not include user accounts or private journals.
- Entries are ordered newest first by the client.
*/

CREATE TABLE IF NOT EXISTS public.journal_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL DEFAULT '',
  content text NOT NULL,
  mood text NOT NULL DEFAULT 'Thoughtful',
  prompt text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.journal_entries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read journal entries" ON public.journal_entries;
CREATE POLICY "Public can read journal entries"
ON public.journal_entries FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Public can create journal entries" ON public.journal_entries;
CREATE POLICY "Public can create journal entries"
ON public.journal_entries FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Public can update journal entries" ON public.journal_entries;
CREATE POLICY "Public can update journal entries"
ON public.journal_entries FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Public can delete journal entries" ON public.journal_entries;
CREATE POLICY "Public can delete journal entries"
ON public.journal_entries FOR DELETE
TO anon, authenticated
USING (true);
