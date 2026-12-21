begin;

-- Portfolio images can be viewed by URL. Dashboard editors manage uploads.
-- No Storage object policies grant write access to public Data API roles.
insert into storage.buckets (id, name, public, allowed_mime_types)
values (
  'portfolio-images',
  'portfolio-images',
  true,
  array['image/avif', 'image/gif', 'image/jpeg', 'image/png', 'image/webp']
);

-- Keep existing local references valid until their uploads are verified.
alter table public.portfolio_site
  drop constraint portfolio_site_hero_image_check,
  add constraint portfolio_site_hero_image_check check (
    hero_image ~ '^(/images/)?([A-Za-z0-9][A-Za-z0-9._-]*/)*[A-Za-z0-9][A-Za-z0-9._-]*$'
  );

alter table public.portfolio_projects
  drop constraint portfolio_projects_image_check,
  add constraint portfolio_projects_image_check check (
    image ~ '^(/images/)?([A-Za-z0-9][A-Za-z0-9._-]*/)*[A-Za-z0-9][A-Za-z0-9._-]*$'
  );

-- The one-time server-side importer updates only image references.
grant select on public.portfolio_site, public.portfolio_projects to service_role;
grant update (hero_image) on public.portfolio_site to service_role;
grant update (image) on public.portfolio_projects to service_role;

commit;
