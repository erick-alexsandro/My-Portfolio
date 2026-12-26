begin;

-- Expose only the ordered names of images in the public gallery bucket.
-- This deliberately does not grant access to the underlying storage tables.
create or replace function public.portfolio_gallery_catalog()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    jsonb_agg(
      jsonb_build_object('name', o.name, 'created_at', o.created_at)
      order by o.created_at desc, o.name asc
    ),
    '[]'::jsonb
  )
  from storage.objects as o
  join storage.buckets as b on b.id = o.bucket_id
  where o.bucket_id = 'gallery'
    and b.public is true
    and (
      o.metadata ->> 'mimetype' like 'image/%'
      or (
        coalesce(o.metadata ->> 'mimetype', '') in ('', 'application/octet-stream')
        and o.name ~* '\.(avif|bmp|gif|heic|heif|ico|jpe?g|png|svg|tiff?|webp)$'
      )
    );
$$;

revoke all on function public.portfolio_gallery_catalog() from public, anon, authenticated;
grant execute on function public.portfolio_gallery_catalog() to anon, authenticated;

commit;
