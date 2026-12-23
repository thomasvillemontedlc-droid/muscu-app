-- Défis entre amis : tout ce qui est stocké en ligne. À coller une fois dans
-- l'éditeur SQL de Supabase (rejouable sans perte).
--
-- Principe : les tables sont dans un schéma que l'API n'expose pas. L'app ne
-- peut que lancer les fonctions du bas, qui vérifient qui appelle. Rien
-- d'autre que le prénom, le défi et le score : ni poids, ni sommeil, ni repas,
-- ni détail des séances.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.challenges (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  type text not null check (type in ('seances', 'minutes')),
  target int not null check (target between 1 and 5000),
  starts date not null,
  ends date not null check (ends > starts and ends <= starts + 28),
  created_at timestamptz not null default now()
);

create table if not exists private.members (
  challenge_id uuid not null references private.challenges on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  name text not null check (char_length(name) between 1 and 20),
  score int not null default 0 check (score between 0 and 10000),
  joined_at timestamptz not null default now(),
  primary key (challenge_id, user_id)
);
create index if not exists members_user on private.members (user_id);

-- Deuxième verrou : même si le schéma était exposé par erreur, aucune règle
-- n'autorise la lecture directe.
alter table private.challenges enable row level security;
alter table private.members enable row level security;
revoke all on all tables in schema private from public, anon, authenticated;

-- Plus personne dans un défi : il disparaît.
create or replace function private.drop_empty_challenge() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from private.challenges c
  where c.id = old.challenge_id
    and not exists (select 1 from private.members m where m.challenge_id = c.id);
  return null;
end $$;
drop trigger if exists drop_empty_challenge on private.members;
create trigger drop_empty_challenge after delete on private.members
  for each row execute function private.drop_empty_challenge();

-- Compte appelant, ou refus.
create or replace function private.caller() returns uuid
language plpgsql stable set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  return auth.uid();
end $$;

create or replace function private.clean_name(name text) returns text
language plpgsql immutable set search_path = '' as $$
declare cleaned text := left(btrim(regexp_replace(coalesce(name, ''), '[[:cntrl:][:space:]]+', ' ', 'g')), 20);
begin
  if cleaned = '' then raise exception 'bad_name'; end if;
  return cleaned;
end $$;

-- 10 défis en cours par personne au maximum.
create or replace function private.check_quota(who uuid) returns void
language plpgsql set search_path = '' as $$
begin
  -- Un seul appel à la fois par personne : le compte ne peut pas être contourné.
  perform pg_advisory_xact_lock(hashtextextended(who::text, 0));
  if (select count(*) from private.members m join private.challenges c on c.id = m.challenge_id
      where m.user_id = who and c.ends >= current_date) >= 10 then
    raise exception 'too_many';
  end if;
end $$;

-- Mes défis, avec le prénom et le score de ceux qui y participent. Les
-- identifiants des autres comptes ne sortent jamais.
create or replace function public.my_challenges() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare who uuid := private.caller();
begin
  -- Rien n'est gardé plus de 30 jours après la fin.
  delete from private.challenges c where c.ends < current_date - 30;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', c.id, 'code', c.code, 'type', c.type, 'target', c.target, 'starts', c.starts, 'ends', c.ends,
      'members', (select jsonb_agg(jsonb_build_object('name', m.name, 'score', m.score, 'me', m.user_id = who)
                                   order by m.score desc, m.joined_at)
                  from private.members m where m.challenge_id = c.id)
    ) order by c.ends desc, c.created_at desc)
    from private.challenges c
    where exists (select 1 from private.members m where m.challenge_id = c.id and m.user_id = who)
  ), '[]'::jsonb);
end $$;

create or replace function public.create_challenge(type text, target int, starts date, days int, name text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  who uuid := private.caller();
  letters constant text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  bytes bytea := uuid_send(gen_random_uuid());
  new_code text := '';
  new_id uuid;
begin
  if days is null or days not in (7, 14, 28) then raise exception 'bad_days'; end if;
  -- Un jour de marge : le téléphone n'est pas forcément à l'heure du serveur.
  if starts is null or starts not between current_date - 1 and current_date + 1 then raise exception 'bad_start'; end if;
  perform private.check_quota(who);
  -- 8 caractères tirés au hasard (32^8 codes). Les octets 6 et 8 d'un UUID
  -- sont en partie fixes : non utilisés.
  for i in 1..8 loop
    new_code := new_code || substr(letters, (get_byte(bytes, (array[0,1,2,3,4,5,10,11])[i]) % 32) + 1, 1);
  end loop;
  insert into private.challenges (code, type, target, starts, ends)
  values (new_code, create_challenge.type, create_challenge.target, create_challenge.starts, create_challenge.starts + days - 1)
  returning id into new_id;
  insert into private.members (challenge_id, user_id, name) values (new_id, who, private.clean_name(create_challenge.name));
  return new_code;
end $$;

-- Aperçu d'une invitation : il faut connaître le code. Ouvert sans compte :
-- regarder un défi ne doit rien créer.
create or replace function public.preview_challenge(code text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare found jsonb;
begin
  select jsonb_build_object('code', c.code, 'type', c.type, 'target', c.target, 'starts', c.starts, 'ends', c.ends,
    'from', (select m.name from private.members m where m.challenge_id = c.id order by m.joined_at limit 1))
  into found from private.challenges c where c.code = preview_challenge.code and c.ends >= current_date;
  if found is null then raise exception 'unknown_code'; end if;
  return found;
end $$;

create or replace function public.join_challenge(code text, name text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  who uuid := private.caller();
  target_id uuid;
begin
  -- Verrou sur le défi : la limite de participants tient même à plusieurs.
  select c.id into target_id from private.challenges c
  where c.code = join_challenge.code and c.ends >= current_date for update;
  if target_id is null then raise exception 'unknown_code'; end if;
  if exists (select 1 from private.members m where m.challenge_id = target_id and m.user_id = who) then return; end if;
  perform private.check_quota(who);
  if (select count(*) from private.members m where m.challenge_id = target_id) >= 20 then raise exception 'full'; end if;
  insert into private.members (challenge_id, user_id, name) values (target_id, who, private.clean_name(join_challenge.name));
end $$;

-- Seulement SON score, pendant le défi et les 2 jours qui suivent.
create or replace function public.send_score(challenge uuid, score int) returns void
language plpgsql security definer set search_path = '' as $$
declare who uuid := private.caller();
begin
  update private.members m set score = send_score.score
  from private.challenges c
  where m.challenge_id = challenge and m.user_id = who and c.id = m.challenge_id
    and current_date between c.starts - 1 and c.ends + 2;
end $$;

create or replace function public.leave_challenge(challenge uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare who uuid := private.caller();
begin
  delete from private.members m where m.challenge_id = challenge and m.user_id = who;
end $$;

-- Efface le compte, son prénom et tous ses scores.
create or replace function public.delete_account() returns void
language plpgsql security definer set search_path = '' as $$
declare who uuid := private.caller();
begin
  delete from auth.users u where u.id = who;
end $$;

-- Fonctions fermées par défaut, puis ouvertes aux seuls comptes connectés.
revoke execute on all functions in schema private from public, anon, authenticated;
revoke execute on function public.my_challenges(), public.create_challenge(text, int, date, int, text),
  public.preview_challenge(text), public.join_challenge(text, text), public.send_score(uuid, int),
  public.leave_challenge(uuid), public.delete_account() from public, anon, authenticated;
grant execute on function public.my_challenges(), public.create_challenge(text, int, date, int, text),
  public.preview_challenge(text), public.join_challenge(text, text), public.send_score(uuid, int),
  public.leave_challenge(uuid), public.delete_account() to authenticated;
grant execute on function public.preview_challenge(text) to anon;
