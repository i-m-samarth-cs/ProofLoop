create table public.commitments (
  owner_id uuid not null references auth.users(id) on delete cascade,
  id uuid not null,
  title text not null,
  party text not null,
  category text not null,
  promise text not null,
  due date,
  expected bigint check (expected between 0 and 999999999999),
  currency text not null check (currency in ('INR','USD','EUR','GBP')),
  created_at timestamptz not null default now(),
  primary key (owner_id,id)
);
create table public.commitment_events (
  owner_id uuid not null,
  case_id uuid not null,
  sequence integer not null check(sequence between 1 and 500),
  event jsonb not null check(jsonb_typeof(event)='object'),
  primary key(owner_id,case_id,sequence),
  foreign key(owner_id,case_id) references public.commitments(owner_id,id) on delete cascade
);
alter table public.commitments enable row level security;
alter table public.commitment_events enable row level security;
revoke all on public.commitments, public.commitment_events from anon, authenticated;
grant select on public.commitments, public.commitment_events to authenticated;
create policy read_own_cases on public.commitments for select to authenticated using(auth.uid()=owner_id);
create policy read_own_events on public.commitment_events for select to authenticated using(auth.uid()=owner_id);
create function public.save_commitment(case_data jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare owner uuid := auth.uid(); target uuid := (case_data->>'id')::uuid; current_case public.commitments; n integer;
begin
  if owner is null then raise insufficient_privilege; end if;
  if jsonb_typeof(case_data->'events') is distinct from 'array' or jsonb_array_length(case_data->'events') not between 2 and 500 or octet_length(case_data::text)>1000000 then raise data_exception; end if;
  insert into public.commitments(owner_id,id,title,party,category,promise,due,expected,currency)
  values(owner,target,case_data->>'title',case_data->>'party',case_data->>'category',case_data->>'promise',nullif(case_data->>'due','')::date,(case_data->>'expected')::bigint,case_data->>'currency') on conflict do nothing;
  select * into current_case from public.commitments where owner_id=owner and id=target for update;
  if current_case.title is distinct from case_data->>'title' or current_case.party is distinct from case_data->>'party' or current_case.promise is distinct from case_data->>'promise' or current_case.category is distinct from case_data->>'category' or current_case.due is distinct from nullif(case_data->>'due','')::date or current_case.expected is distinct from (case_data->>'expected')::bigint or current_case.currency is distinct from case_data->>'currency' then raise serialization_failure; end if;
  select count(*) into n from public.commitment_events where owner_id=owner and case_id=target;
  if n>jsonb_array_length(case_data->'events') or exists(select 1 from public.commitment_events where owner_id=owner and case_id=target and event is distinct from (case_data->'events'->(sequence-1))) then raise serialization_failure; end if;
  insert into public.commitment_events(owner_id,case_id,sequence,event)
  select owner,target,ordinality::integer,value from jsonb_array_elements(case_data->'events') with ordinality where ordinality>n;
end;
$$;
revoke all on function public.save_commitment(jsonb) from public, anon;
grant execute on function public.save_commitment(jsonb) to authenticated;

create table public.processing_usage (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  window_start timestamptz not null,
  calls integer not null check(calls between 1 and 10)
);
alter table public.processing_usage enable row level security;
revoke all on public.processing_usage from anon, authenticated;
create function public.consume_processing_quota() returns boolean
language plpgsql security definer set search_path = '' as $$
declare owner uuid := auth.uid(); allowed boolean;
begin
  if owner is null then raise insufficient_privilege; end if;
  insert into public.processing_usage as usage(owner_id,window_start,calls)
  values(owner,now(),1)
  on conflict(owner_id) do update set
    window_start=case when usage.window_start<now()-interval '1 hour' then now() else usage.window_start end,
    calls=case when usage.window_start<now()-interval '1 hour' then 1 else usage.calls+1 end
  where usage.calls<10 or usage.window_start<now()-interval '1 hour'
  returning true into allowed;
  return coalesce(allowed,false);
end;
$$;
revoke all on function public.consume_processing_quota() from public, anon;
grant execute on function public.consume_processing_quota() to authenticated;
