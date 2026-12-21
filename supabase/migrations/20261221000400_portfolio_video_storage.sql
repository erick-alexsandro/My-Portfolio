begin;

-- Public playback with uploads managed by Supabase dashboard editors.
insert into storage.buckets (id, name, public, allowed_mime_types)
values ('portfolio-videos', 'portfolio-videos', true, array['video/mp4']);

-- Preserve existing repository paths while accepting keys in the video bucket.
alter table public.portfolio_projects
  drop constraint portfolio_projects_video_check,
  add constraint portfolio_projects_video_check check (
    video ~ '^(/images/)?([A-Za-z0-9][A-Za-z0-9._-]*/)*[A-Za-z0-9][A-Za-z0-9._-]*$'
  );

grant update (video) on public.portfolio_projects to service_role;

commit;
