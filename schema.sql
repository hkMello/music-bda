-- Palco e Ensaio: cole tudo no SQL Editor do Supabase e clique em Run (uma vez)
create table bands (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  code text not null unique default upper(substr(replace(gen_random_uuid()::text,'-',''),1,10))
);
create table members (
  band_id uuid not null references bands on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  primary key (band_id, user_id)
);
create table items (
  band_id uuid not null references bands on delete cascade,
  kind text not null check (kind in ('song','set')),
  id text not null,
  data jsonb not null default '{}' check (pg_column_size(data) < 100000),
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (band_id, kind, id)
);

create function is_member(b uuid) returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from members where band_id = b and user_id = auth.uid()) $$;

create function create_band(band_name text) returns bands
language plpgsql security definer set search_path = public as $$
declare b bands;
begin
  if auth.uid() is null then raise exception 'faça login'; end if;
  insert into bands (name) values (band_name) returning * into b;
  insert into members values (b.id, auth.uid());
  return b;
end $$;

create function join_band(invite text) returns bands
language plpgsql security definer set search_path = public as $$
declare b bands;
begin
  if auth.uid() is null then raise exception 'faça login'; end if;
  select * into b from bands where code = upper(trim(invite));
  if not found then raise exception 'código não encontrado'; end if;
  insert into members values (b.id, auth.uid()) on conflict do nothing;
  return b;
end $$;

-- segurança: cada pessoa só enxerga o que é da própria banda
alter table bands enable row level security;
alter table members enable row level security;
alter table items enable row level security;
create policy "ver minha banda" on bands for select to authenticated using (is_member(id));
create policy "ver meus vínculos" on members for select to authenticated using (user_id = auth.uid());
create policy "sair da banda" on members for delete to authenticated using (user_id = auth.uid());
create policy "ler itens" on items for select to authenticated using (is_member(band_id));
create policy "criar itens" on items for insert to authenticated with check (is_member(band_id));
create policy "editar itens" on items for update to authenticated using (is_member(band_id)) with check (is_member(band_id));

grant select on bands to authenticated;
grant select, delete on members to authenticated;
grant select, insert, update on items to authenticated;
revoke execute on function create_band(text), join_band(text) from public, anon;
grant execute on function create_band(text), join_band(text) to authenticated;

-- tempo real
alter publication supabase_realtime add table items;
