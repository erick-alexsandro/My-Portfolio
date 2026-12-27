begin;

-- Public cover URLs, with file management reserved for dashboard editors.
insert into storage.buckets (id, name, public, allowed_mime_types)
values ('books', 'books', true, array['image/avif', 'image/jpeg', 'image/png', 'image/webp']);

-- Restrictive policies also prevent unrelated permissive Storage policies
-- from granting ordinary API users write access to this bucket.
create policy "Books editor-only inserts" on storage.objects
  as restrictive for insert to anon, authenticated
  with check (bucket_id <> 'books');

create policy "Books editor-only updates" on storage.objects
  as restrictive for update to anon, authenticated
  using (bucket_id <> 'books') with check (bucket_id <> 'books');

create policy "Books editor-only deletes" on storage.objects
  as restrictive for delete to anon, authenticated
  using (bucket_id <> 'books');

alter table public.portfolio_copy
  drop constraint portfolio_copy_section_check,
  add constraint portfolio_copy_section_check check (section in (
    'meta', 'nav', 'hero', 'projects', 'book', 'about', 'experience',
    'education', 'contact', 'footer', 'notFound'
  ));

commit;
