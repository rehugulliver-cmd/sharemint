-- Guide Storage Foundation
-- Creates the two Storage buckets used by the Creator Upload workflow and
-- locks them down with RLS policies scoped to storage.objects.
--
-- Path convention (enforced by policy): {creator_id}/{guide_id}/{uuid}.{ext}
-- The first path segment must equal the uploading user's auth.uid(), so a
-- creator can never read/write another creator's folder.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('guide-files', 'guide-files', false, 104857600, array['application/pdf']),
  ('guide-thumbnails', 'guide-thumbnails', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- guide-files: private PDF storage. Only the owning creator may read/write.
-- No policy is created for anon/public access, so unauthenticated users and
-- other creators are denied by default (RLS default-deny).
-- ---------------------------------------------------------------------------

create policy "Creators can read own guide files"
on storage.objects for select
to authenticated
using (
  bucket_id = 'guide-files'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Creators can upload own guide files"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'guide-files'
  and (storage.foldername(name))[1] = auth.uid()::text
  and exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.creator_enabled = true
  )
);

create policy "Creators can update own guide files"
on storage.objects for update
to authenticated
using (
  bucket_id = 'guide-files'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'guide-files'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Creators can delete own guide files"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'guide-files'
  and (storage.foldername(name))[1] = auth.uid()::text
);

-- ---------------------------------------------------------------------------
-- guide-thumbnails: public marketplace artwork. Anyone can view; only the
-- owning creator can upload/update/delete inside their own folder.
-- ---------------------------------------------------------------------------

create policy "Public can view guide thumbnails"
on storage.objects for select
to public
using (bucket_id = 'guide-thumbnails');

create policy "Creators can upload own guide thumbnails"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'guide-thumbnails'
  and (storage.foldername(name))[1] = auth.uid()::text
  and exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.creator_enabled = true
  )
);

create policy "Creators can update own guide thumbnails"
on storage.objects for update
to authenticated
using (
  bucket_id = 'guide-thumbnails'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'guide-thumbnails'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Creators can delete own guide thumbnails"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'guide-thumbnails'
  and (storage.foldername(name))[1] = auth.uid()::text
);
