begin;

-- Public portfolio documents are read by URL. Storage uploads remain restricted
-- to project dashboard editors, including when unrelated permissive policies exist.
insert into storage.buckets (id, name, public, allowed_mime_types)
values ('resume', 'resume', true, array['application/pdf'])
on conflict (id) do update set
  public = excluded.public,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Resume editor-only inserts" on storage.objects
  as restrictive for insert to anon, authenticated
  with check (bucket_id <> 'resume');

create policy "Resume editor-only updates" on storage.objects
  as restrictive for update to anon, authenticated
  using (bucket_id <> 'resume') with check (bucket_id <> 'resume');

create policy "Resume editor-only deletes" on storage.objects
  as restrictive for delete to anon, authenticated
  using (bucket_id <> 'resume');

commit;
