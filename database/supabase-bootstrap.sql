-- Webpooyan Studio: run once in a NEW Supabase project via SQL Editor.
-- No data from existing applications is imported.
begin;
create schema if not exists studio_private;
revoke all on schema studio_private from public, anon, authenticated;

create table public.studio_documents (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  parent_id uuid,
  title text not null check (length(btrim(title)) between 1 and 240),
  kind text not null default 'document' check (kind in ('folder','document')),
  summary text not null default '' check (length(summary)<=4000),
  tags text[] not null default '{}' check (cardinality(tags)<=30),
  schema_json jsonb not null default '{}' check (jsonb_typeof(schema_json)='object'),
  content_json jsonb not null default '{}' check (jsonb_typeof(content_json)='object'),
  revision integer not null default 1 check (revision>0),
  change_reason text not null check (length(btrim(change_reason)) between 1 and 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(owner_id,id),
  foreign key(owner_id,parent_id) references public.studio_documents(owner_id,id),
  check (id is distinct from parent_id)
);
create index studio_docs_parent on public.studio_documents(owner_id,parent_id);

create table public.studio_revisions (
  owner_id uuid not null,
  document_id uuid not null,
  revision integer not null,
  snapshot jsonb not null,
  change_reason text not null,
  created_at timestamptz not null default now(),
  primary key(document_id,revision),
  foreign key(owner_id,document_id) references public.studio_documents(owner_id,id) on delete cascade
);
create index studio_revisions_owner on public.studio_revisions(owner_id);
create table public.studio_relations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid(),
  source_id uuid not null,
  target_id uuid not null,
  relation_type text not null check (relation_type in ('RELATED_TO','DEPENDS_ON','USES','REFERENCES','IMPLEMENTS','VARIANT_OF','TESTS')),
  created_at timestamptz not null default now(),
  foreign key(owner_id,source_id) references public.studio_documents(owner_id,id) on delete cascade,
  foreign key(owner_id,target_id) references public.studio_documents(owner_id,id) on delete cascade,
  unique(source_id,target_id,relation_type),
  check(source_id<>target_id)
);
create index studio_relations_owner on public.studio_relations(owner_id);
create index studio_relations_target on public.studio_relations(owner_id,target_id);

-- Only the owner may read or author. This first milestone is private per user,
-- not a shared organizational workspace. Clients cannot alter owner, revision,
-- parent after creation, timestamps or snapshots, nor delete records.
alter table public.studio_documents enable row level security;
alter table public.studio_revisions enable row level security;
alter table public.studio_relations enable row level security;
revoke all on public.studio_documents, public.studio_revisions, public.studio_relations from public, anon, authenticated;
grant select on public.studio_documents, public.studio_revisions, public.studio_relations to authenticated;
grant insert (parent_id,title,kind,summary,tags,schema_json,content_json,change_reason) on public.studio_documents to authenticated;
grant update (title,summary,tags,schema_json,content_json,change_reason) on public.studio_documents to authenticated;
grant insert (source_id,target_id,relation_type) on public.studio_relations to authenticated;
create policy studio_doc_select on public.studio_documents for select to authenticated using ((select auth.uid())=owner_id);
create policy studio_doc_insert on public.studio_documents for insert to authenticated with check ((select auth.uid())=owner_id);
create policy studio_doc_update on public.studio_documents for update to authenticated using ((select auth.uid())=owner_id) with check ((select auth.uid())=owner_id);
create policy studio_rev_select on public.studio_revisions for select to authenticated using ((select auth.uid())=owner_id);
create policy studio_rel_select on public.studio_relations for select to authenticated using ((select auth.uid())=owner_id);
create policy studio_rel_insert on public.studio_relations for insert to authenticated with check ((select auth.uid())=owner_id);

create function studio_private.studio_bump_revision() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.revision := old.revision+1;
  new.updated_at := now();
  return new;
end $$;
revoke all on function studio_private.studio_bump_revision() from public, anon, authenticated;
create trigger studio_bump_revision before update on public.studio_documents
for each row execute function studio_private.studio_bump_revision();

-- Restricted trigger is the only client-originated path that writes history.
-- SECURITY DEFINER is necessary because clients have no INSERT on history.
create function studio_private.studio_snapshot() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or auth.uid() <> new.owner_id then
    raise exception 'Authenticated document owner required';
  end if;
  insert into public.studio_revisions(owner_id,document_id,revision,snapshot,change_reason)
  values(new.owner_id,new.id,new.revision,to_jsonb(new)-'owner_id',new.change_reason);
  return new;
end $$;
revoke all on function studio_private.studio_snapshot() from public, anon, authenticated;
create trigger studio_snapshot after insert or update on public.studio_documents
for each row execute function studio_private.studio_snapshot();
commit;
