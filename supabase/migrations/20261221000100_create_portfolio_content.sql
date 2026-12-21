begin;

create table public.portfolio_site (
  id integer primary key default 1 check (id = 1),
  name text not null,
  wordmark text not null,
  email text not null,
  nav_hrefs jsonb not null check (jsonb_typeof(nav_hrefs) = 'object'),
  hero_image text not null check (hero_image like '/images/%')
);

create table public.portfolio_skills (
  locale text primary key check (locale in ('en', 'pt-br')),
  skills text[] not null
);

create table public.portfolio_social_links (
  id bigint generated always as identity primary key,
  position integer not null default 0,
  locale text check (locale in ('en', 'pt-br')),
  label text not null,
  href text not null check (href ~ '^https?://')
);

create table public.portfolio_copy (
  locale text check (locale in ('en', 'pt-br')),
  section text check (section in (
    'meta', 'nav', 'hero', 'projects', 'about', 'experience',
    'education', 'contact', 'footer', 'notFound'
  )),
  content jsonb not null check (jsonb_typeof(content) = 'object'),
  primary key (locale, section)
);

create table public.portfolio_projects (
  slug text primary key check (slug ~ '^[A-Za-z0-9][A-Za-z0-9_-]*$'),
  position integer not null default 0,
  year integer not null check (year between 1 and 9999),
  stack text[] not null default '{}',
  image text not null check (image like '/images/%'),
  video text check (video like '/images/%'),
  href text check (href ~ '^https?://'),
  repo text check (repo ~ '^https?://')
);

create table public.portfolio_project_copy (
  project_slug text references public.portfolio_projects (slug)
    on update cascade on delete cascade,
  locale text check (locale in ('en', 'pt-br')),
  title text not null,
  category text not null,
  summary text not null,
  description text not null,
  primary key (project_slug, locale)
);

-- Dashboard editors use their project permissions. Data API roles can only
-- read these public fields, with no RLS policies allowing inserts or writes.
do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'portfolio_site', 'portfolio_skills', 'portfolio_social_links',
    'portfolio_copy', 'portfolio_projects', 'portfolio_project_copy'
  ] loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format('revoke all on table public.%I from public, anon, authenticated', table_name);
    execute format('grant select on table public.%I to anon, authenticated', table_name);
    execute format(
      'create policy "Public content reads" on public.%I for select to anon, authenticated using (true)',
      table_name
    );
  end loop;
end;
$$;

commit;
