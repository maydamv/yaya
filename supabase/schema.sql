-- Yaya: una fila por familia con todo lo que contó en el alta y sus llamadas.
-- Pégalo entero en Supabase → SQL Editor → New query → Run.

create table if not exists public.familias (
  user_id uuid primary key references auth.users (id) on delete cascade,
  estado jsonb not null,
  actualizado timestamptz not null default now()
);

alter table public.familias enable row level security;

-- Cada cuenta solo ve, crea y cambia su propia fila.
drop policy if exists "ver lo suyo" on public.familias;
create policy "ver lo suyo" on public.familias
  for select using (auth.uid() = user_id);

drop policy if exists "crear lo suyo" on public.familias;
create policy "crear lo suyo" on public.familias
  for insert with check (auth.uid() = user_id);

drop policy if exists "cambiar lo suyo" on public.familias;
create policy "cambiar lo suyo" on public.familias
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "borrar lo suyo" on public.familias;
create policy "borrar lo suyo" on public.familias
  for delete using (auth.uid() = user_id);
