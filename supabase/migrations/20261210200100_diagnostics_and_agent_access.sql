-- Error reports and machine identities are accessible only to the server role.
alter table public.workspaces add constraint d360_workspace_tenant_pair unique (id, tenant_id);

create table public.d360_agent_keys (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  workspace_id uuid not null,
  label text not null check (length(label) between 1 and 80),
  secret_hash text not null unique check (secret_hash ~ '^[a-f0-9]{64}$'),
  key_hint text not null,
  scopes text[] not null check (cardinality(scopes) > 0 and scopes <@ array['crm:read','operations:read','tasks:write','errors:read','errors:write']),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  revoked_at timestamptz,
  last_used_at timestamptz,
  minute_start timestamptz,
  minute_count integer not null default 0,
  foreign key (workspace_id, tenant_id) references public.workspaces(id, tenant_id) on delete cascade
);
create index d360_agent_keys_tenant on public.d360_agent_keys (tenant_id, created_at desc);

create table public.d360_agent_activity (
  id uuid primary key default gen_random_uuid(),
  key_id uuid not null references public.d360_agent_keys(id) on delete cascade,
  operation text not null check (length(operation) between 1 and 60),
  authorized boolean not null,
  recorded_at timestamptz not null default now()
);
create index d360_agent_activity_by_key on public.d360_agent_activity (key_id, recorded_at desc);
create index d360_agent_activity_retention on public.d360_agent_activity (recorded_at);

create table public.d360_agent_task_requests (
  key_id uuid not null references public.d360_agent_keys(id) on delete cascade,
  request_id uuid not null,
  input_hash text not null,
  task_id uuid references public.tasks(id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (key_id, request_id)
);
create index d360_agent_task_requests_retention on public.d360_agent_task_requests (created_at);

create table public.d360_error_groups (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid references public.workspaces(id) on delete cascade,
  source text not null check (source in ('server','browser','external')),
  app text not null check (length(app) between 1 and 48),
  error_code text not null check (length(error_code) between 1 and 48),
  route text not null check (length(route) between 1 and 180),
  frame text not null check (length(frame) <= 240),
  release text not null check (length(release) <= 48),
  request_ref text not null check (length(request_ref) <= 64),
  fingerprint text not null check (fingerprint ~ '^[a-f0-9]{64}$'),
  bucket date not null default (timezone('UTC', now())::date),
  occurrences integer not null default 1,
  first_seen timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  unique nulls not distinct (workspace_id, bucket, fingerprint)
);
create index d360_error_groups_recent on public.d360_error_groups (workspace_id, last_seen desc);
create index d360_error_groups_retention on public.d360_error_groups (bucket);

create table public.d360_error_rate (
  rate_key text primary key,
  minute_start timestamptz not null,
  minute_count integer not null
);
create table public.d360_operations_maintenance (
  name text primary key,
  last_run date not null
);

alter table public.d360_agent_keys enable row level security;
alter table public.d360_agent_activity enable row level security;
alter table public.d360_agent_task_requests enable row level security;
alter table public.d360_error_groups enable row level security;
alter table public.d360_error_rate enable row level security;
alter table public.d360_operations_maintenance enable row level security;
revoke all on public.d360_agent_keys, public.d360_agent_activity, public.d360_agent_task_requests,
  public.d360_error_groups, public.d360_error_rate, public.d360_operations_maintenance from public, anon, authenticated;
grant select, insert, update on public.d360_agent_keys to service_role;
grant select, insert, delete on public.d360_agent_activity to service_role;
grant select, insert, update, delete on public.d360_agent_task_requests, public.d360_error_groups,
  public.d360_error_rate, public.d360_operations_maintenance to service_role;

create function public.d360_clean_operations() returns void
language plpgsql security invoker set search_path = '' as $$
begin
  -- Avoid taking the maintenance lock on every request.
  if exists (select 1 from public.d360_operations_maintenance where name = 'retention' and last_run >= current_date) then
    return;
  end if;
  if not pg_try_advisory_xact_lock(412391, 75620) then return; end if;
  insert into public.d360_operations_maintenance as maintenance (name, last_run)
  values ('retention', current_date)
  on conflict (name) do update set last_run = excluded.last_run where maintenance.last_run < excluded.last_run;
  if found then
    delete from public.d360_error_groups where bucket < (timezone('UTC', now())::date - 29);
    delete from public.d360_error_rate where minute_start < now() - interval '1 day';
    delete from public.d360_agent_activity where recorded_at < now() - interval '30 days';
    delete from public.d360_agent_task_requests where created_at < now() - interval '90 days';
  end if;
end;
$$;

create function public.d360_authorize_agent(p_hash text, p_scope text, p_operation text) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare
  key_row public.d360_agent_keys;
  current_minute timestamptz := date_trunc('minute', now());
  allowed boolean;
begin
  perform public.d360_clean_operations();
  select * into key_row from public.d360_agent_keys
  where secret_hash = p_hash and revoked_at is null and expires_at > now() for update;
  if not found then return jsonb_build_object('status', 401); end if;
  if key_row.minute_start = current_minute and key_row.minute_count >= 120 then
    return jsonb_build_object('status', 429);
  end if;
  allowed := p_scope is null or p_scope = any(key_row.scopes);
  update public.d360_agent_keys set
    minute_start = current_minute,
    minute_count = case when minute_start = current_minute then minute_count + 1 else 1 end,
    last_used_at = now()
  where id = key_row.id;
  insert into public.d360_agent_activity (key_id, operation, authorized) values (key_row.id, p_operation, allowed);
  if not allowed then return jsonb_build_object('status', 403); end if;
  return jsonb_build_object('status', 200, 'id', key_row.id, 'workspaceId', key_row.workspace_id, 'scopes', key_row.scopes);
end;
$$;

create function public.d360_create_agent_task(
  p_key_id uuid, p_request_id uuid, p_input_hash text, p_contact_id uuid, p_title text, p_priority integer, p_due_at timestamptz
) returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  key_row public.d360_agent_keys;
  task_request public.d360_agent_task_requests;
  created_task uuid;
begin
  select * into key_row from public.d360_agent_keys where id = p_key_id and revoked_at is null
    and expires_at > now() and 'tasks:write' = any(scopes) for update;
  if not found then return jsonb_build_object('status', 403); end if;
  select * into task_request from public.d360_agent_task_requests where key_id = p_key_id and request_id = p_request_id;
  if found then
    if task_request.input_hash <> p_input_hash or task_request.task_id is null then
      return jsonb_build_object('status', 409);
    end if;
    return jsonb_build_object('status', 200, 'id', task_request.task_id, 'replayed', true);
  end if;
  perform 1 from public.contacts where id = p_contact_id and workspace_id = key_row.workspace_id for share;
  if not found then return jsonb_build_object('status', 404); end if;
  insert into public.tasks (contact_id, title, priority, due_at)
    values (p_contact_id, p_title, p_priority, p_due_at) returning id into created_task;
  insert into public.d360_agent_task_requests (key_id, request_id, input_hash, task_id)
    values (p_key_id, p_request_id, p_input_hash, created_task);
  return jsonb_build_object('status', 201, 'id', created_task, 'replayed', false);
end;
$$;

create function public.d360_record_error(
  p_workspace_id uuid, p_source text, p_app text, p_error_code text, p_route text,
  p_frame text, p_release text, p_request_ref text, p_fingerprint text
) returns uuid language plpgsql security invoker set search_path = '' as $$
declare
  current_minute timestamptz := date_trunc('minute', now());
  group_id uuid;
begin
  perform public.d360_clean_operations();
  insert into public.d360_error_rate as rate (rate_key, minute_start, minute_count)
  values (coalesce(p_workspace_id::text, 'platform') || ':' || p_source, current_minute, 1)
  on conflict (rate_key) do update set minute_start = excluded.minute_start,
    minute_count = case when rate.minute_start = excluded.minute_start then rate.minute_count + 1 else 1 end
  where rate.minute_start <> excluded.minute_start or rate.minute_count < 60;
  if not found then return null; end if;

  insert into public.d360_error_groups as groups
    (workspace_id, source, app, error_code, route, frame, release, request_ref, fingerprint)
  values (p_workspace_id, p_source, p_app, p_error_code, p_route, p_frame, p_release, p_request_ref, p_fingerprint)
  on conflict (workspace_id, bucket, fingerprint) do update set
    occurrences = groups.occurrences + 1, last_seen = now(), request_ref = excluded.request_ref
  returning id into group_id;
  return group_id;
end;
$$;

revoke all on function public.d360_clean_operations(),
  public.d360_authorize_agent(text,text,text),
  public.d360_create_agent_task(uuid,uuid,text,uuid,text,integer,timestamptz),
  public.d360_record_error(uuid,text,text,text,text,text,text,text,text) from public, anon, authenticated;
grant execute on function public.d360_clean_operations(),
  public.d360_authorize_agent(text,text,text),
  public.d360_create_agent_task(uuid,uuid,text,uuid,text,integer,timestamptz),
  public.d360_record_error(uuid,text,text,text,text,text,text,text,text) to service_role;
