alter type public.integration_provider add value if not exists 'facebook_pages';
alter type public.integration_provider add value if not exists 'supabase_monitor';
alter type public.integration_provider add value if not exists 'github';
alter type public.integration_provider add value if not exists 'sentry';
alter type public.integration_provider add value if not exists 'uptimerobot';

create unique index if not exists workspaces_tenant_id_pair on public.workspaces(tenant_id, id);

create table public.social_posts (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  workspace_id uuid not null,
  created_by uuid references auth.users(id) on delete set null,
  reviewed_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  caption text not null check (length(trim(caption)) between 1 and 5000),
  link_url text check (link_url is null or length(link_url) <= 2048),
  photo_url text check (photo_url is null or length(photo_url) <= 2048),
  photo_alt text check (photo_alt is null or length(trim(photo_alt)) between 1 and 500),
  state text not null default 'draft' check (state in ('draft','review','approved','scheduled','publishing','published','held','unknown','cancelled')),
  page_id text check (page_id is null or page_id ~ '^[0-9]{1,32}$'),
  scheduled_for timestamptz,
  published_at timestamptz,
  provider_post_id text,
  issue text,
  revision integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (tenant_id, workspace_id) references public.workspaces(tenant_id, id) on delete cascade,
  check (state not in ('scheduled','publishing','published') or (page_id is not null and scheduled_for is not null)),
  check ((photo_url is null and photo_alt is null) or (photo_url is not null and photo_alt is not null and link_url is null)),
  check (state <> 'published' or (published_at is not null and provider_post_id is not null))
);
create index social_posts_scope_idx on public.social_posts(tenant_id, workspace_id, updated_at desc);
create index social_posts_due_idx on public.social_posts(scheduled_for) where state = 'scheduled';
create unique index social_posts_provider_result_idx on public.social_posts(page_id, provider_post_id) where provider_post_id is not null;
alter table public.social_posts enable row level security;
revoke all on public.social_posts from anon, authenticated;
grant select, insert, update on public.social_posts to service_role;

create function public.audit_social_post()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  insert into public.audit_logs (tenant_id, actor_id, action, target, metadata)
  values (new.tenant_id, new.updated_by, 'social.post.' || new.state, new.id::text,
    jsonb_build_object('workspace_id', new.workspace_id, 'revision', new.revision, 'page_id', new.page_id));
  return new;
end;
$$;
revoke execute on function public.audit_social_post() from public, anon, authenticated;
grant execute on function public.audit_social_post() to service_role;
create trigger social_post_audit after insert or update on public.social_posts
  for each row execute function public.audit_social_post();

create function public.claim_social_posts(batch_size integer)
returns setof public.social_posts
language sql
set search_path = ''
as $$
  with candidates as (
    select id from public.social_posts
    where state = 'scheduled' and scheduled_for <= now()
    order by scheduled_for, id
    limit greatest(1, least(batch_size, 5))
    for update skip locked
  )
  update public.social_posts p
  set state = 'publishing', revision = p.revision + 1, updated_at = now(), updated_by = null
  from candidates where p.id = candidates.id
  returning p.*;
$$;
revoke execute on function public.claim_social_posts(integer) from public, anon, authenticated;
grant execute on function public.claim_social_posts(integer) to service_role;
