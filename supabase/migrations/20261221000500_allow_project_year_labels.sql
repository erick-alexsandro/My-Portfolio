begin;

alter table public.portfolio_projects
  drop constraint portfolio_projects_year_check,
  alter column year type text using year::text,
  add constraint portfolio_projects_year_check check (btrim(year) <> '');

commit;
