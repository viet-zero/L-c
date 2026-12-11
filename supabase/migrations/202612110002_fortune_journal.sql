create table if not exists public.loc_fortune_journal (
  player_id uuid not null references auth.users(id) on delete cascade,
  entry_id text not null check (length(entry_id) between 1 and 100),
  title text not null check (char_length(title) between 1 and 180),
  category text not null check (char_length(category) between 1 and 100),
  detail text not null check (char_length(detail) <= 1200),
  favorite boolean not null default false,
  created_at timestamptz not null,
  updated_at timestamptz not null default now(),
  primary key (player_id, entry_id)
);
create index if not exists loc_fortune_journal_recent on public.loc_fortune_journal(player_id, created_at desc);
alter table public.loc_fortune_journal enable row level security;
revoke all on public.loc_fortune_journal from public, anon, authenticated;
grant select, insert, update on public.loc_fortune_journal to authenticated;
create policy loc_fortune_journal_select_own on public.loc_fortune_journal for select to authenticated using (player_id = (select auth.uid()));
create policy loc_fortune_journal_insert_own on public.loc_fortune_journal for insert to authenticated with check (player_id = (select auth.uid()));
create policy loc_fortune_journal_update_own on public.loc_fortune_journal for update to authenticated using (player_id = (select auth.uid())) with check (player_id = (select auth.uid()));
