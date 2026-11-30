-- Income configuration per month per user
create table if not exists income_config (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  month text not null, -- format: YYYY-MM
  salary decimal(10,2) not null default 0,
  other_income decimal(10,2) not null default 0,
  created_at timestamptz default now(),
  unique(user_id, month)
);

alter table income_config enable row level security;

create policy "Users can view own income config" on income_config for select using (auth.uid() = user_id);
create policy "Users can insert own income config" on income_config for insert with check (auth.uid() = user_id);
create policy "Users can update own income config" on income_config for update using (auth.uid() = user_id);
create policy "Users can delete own income config" on income_config for delete using (auth.uid() = user_id);
