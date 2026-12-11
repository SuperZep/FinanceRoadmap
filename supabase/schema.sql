-- Investitore Junior: classi, studenti, risultati dei quiz, graduatoria.
--
-- Sicurezza (studenti minorenni):
--  * Le tabelle hanno RLS attivo e NESSUNA policy: con la chiave pubblica non si
--    possono leggere né scrivere direttamente.
--  * Tutto passa da poche funzioni (RPC) "security definer" che controllano chi chiama:
--    - lo studente si identifica con un segreto casuale salvato nel suo browser
--      (nel database ne teniamo solo l'impronta sha256), quindi può scrivere solo i
--      propri risultati;
--    - la graduatoria mostra solo nickname, avatar e punti, e solo ai compagni della
--      stessa classe;
--    - nome completo e dettagli dei quiz li vede solo il docente, con codice classe +
--      password docente (salvata con bcrypt).

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.classes (
  code text primary key check (code ~ '^[A-Z0-9-]{3,20}$'),
  name text not null default '',
  teacher_pw_hash text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  secret_hash text not null unique,
  class_code text not null references public.classes(code) on delete cascade,
  full_name text not null check (char_length(full_name) between 1 and 60),
  nickname text not null check (char_length(nickname) between 3 and 24),
  avatar text not null default '🐷' check (char_length(avatar) <= 16),
  streak int not null default 0,
  coins int not null default 0,
  created_at timestamptz not null default now(),
  last_seen timestamptz not null default now()
);
create unique index if not exists students_class_nick on public.students (class_code, lower(nickname));

create table if not exists public.quiz_results (
  id uuid primary key,
  student_id uuid not null references public.students(id) on delete cascade,
  lesson_id int not null check (lesson_id between 1 and 13),
  attempt int not null default 1,
  score int not null check (score >= 0),
  total int not null check (total between 1 and 50 and score <= total),
  percent int not null check (percent between 0 and 100),
  passed boolean not null,
  duration_sec int,
  lang text,
  wrong_concepts text[] not null default '{}',
  answers jsonb,
  done_at timestamptz not null,
  received_at timestamptz not null default now()
);
create index if not exists quiz_results_student on public.quiz_results (student_id, lesson_id);

alter table public.classes enable row level security;
alter table public.students enable row level security;
alter table public.quiz_results enable row level security;
revoke all on public.classes, public.students, public.quiz_results from anon, authenticated;

-- Punti: per ogni lezione miglior % x 10 (max 1000) + 300 se superata; + 20 per giorno di
-- serie (max 30 giorni). Le monete si mostrano ma non contano (sono solo nel browser).
create or replace function public._points(p_student uuid)
returns table(points int, lessons_passed int, quizzes int)
language sql stable security definer set search_path = '' as $$
  with best as (
    select lesson_id, max(percent) as best, bool_or(passed) as passed, count(*) as n
    from public.quiz_results where student_id = p_student group by lesson_id
  )
  select
    (coalesce(sum(best * 10 + case when passed then 300 else 0 end), 0)
      + 20 * least(coalesce((select streak from public.students where id = p_student), 0), 30))::int,
    coalesce(count(*) filter (where passed), 0)::int,
    coalesce(sum(n), 0)::int
  from best;
$$;

create or replace function public._student(p_secret text)
returns public.students language sql stable security definer set search_path = '' as $$
  select * from public.students
  where secret_hash = encode(extensions.digest(p_secret, 'sha256'), 'hex');
$$;

-- Studente: entra in una classe (o aggiorna nome/nickname/classe).
create or replace function public.join_class(p_secret text, p_class text, p_full_name text, p_nickname text, p_avatar text default '🐷')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_hash text; v_code text := upper(trim(p_class)); v_nick text := trim(p_nickname); v_id uuid;
begin
  if p_secret is null or char_length(p_secret) < 20 then return jsonb_build_object('ok', false, 'error', 'bad_secret'); end if;
  if not exists (select 1 from public.classes where code = v_code) then
    return jsonb_build_object('ok', false, 'error', 'class_not_found');
  end if;
  if char_length(v_nick) < 3 or char_length(v_nick) > 24 then return jsonb_build_object('ok', false, 'error', 'bad_nickname'); end if;
  if char_length(trim(coalesce(p_full_name, ''))) < 1 then return jsonb_build_object('ok', false, 'error', 'bad_name'); end if;
  v_hash := encode(extensions.digest(p_secret, 'sha256'), 'hex');
  if exists (select 1 from public.students where class_code = v_code and lower(nickname) = lower(v_nick) and secret_hash <> v_hash) then
    return jsonb_build_object('ok', false, 'error', 'nickname_taken');
  end if;
  insert into public.students (secret_hash, class_code, full_name, nickname, avatar)
  values (v_hash, v_code, left(trim(p_full_name), 60), v_nick, left(coalesce(p_avatar, '🐷'), 16))
  on conflict (secret_hash) do update
    set class_code = excluded.class_code, full_name = excluded.full_name,
        nickname = excluded.nickname, avatar = excluded.avatar, last_seen = now()
  returning id into v_id;
  return jsonb_build_object('ok', true, 'class', v_code,
    'class_name', (select name from public.classes where code = v_code));
end $$;

-- Studente: invia i propri risultati (eventi quiz_completed). I doppioni sono ignorati.
create or replace function public.submit_results(p_secret text, p_events jsonb, p_streak int default 0, p_coins int default 0)
returns int language plpgsql security definer set search_path = '' as $$
declare s public.students; e jsonb; n int := 0; v_score int; v_total int;
begin
  s := public._student(p_secret);
  if s.id is null then raise exception 'not_joined'; end if;
  update public.students set streak = greatest(0, least(coalesce(p_streak, 0), 3650)),
    coins = greatest(0, least(coalesce(p_coins, 0), 1000000)), last_seen = now() where id = s.id;
  if jsonb_typeof(p_events) <> 'array' then return 0; end if;
  for e in select * from jsonb_array_elements(p_events) limit 200 loop
    v_score := (e->>'score')::int; v_total := (e->>'total')::int;
    if v_total is null or v_total < 1 or v_score is null or v_score < 0 or v_score > v_total then continue; end if;
    insert into public.quiz_results (id, student_id, lesson_id, attempt, score, total, percent, passed,
      duration_sec, lang, wrong_concepts, answers, done_at)
    values ((e->>'id')::uuid, s.id, (e->>'lessonId')::int, coalesce((e->>'attempt')::int, 1),
      v_score, v_total, round(100.0 * v_score / v_total)::int, v_score::numeric / v_total >= 0.8,
      (e->>'durationSec')::int, left(e->>'lang', 5),
      coalesce(array(select jsonb_array_elements_text(e->'wrongConcepts')), '{}'),
      e->'answers', least(coalesce((e->>'at')::timestamptz, now()), now()))
    on conflict (id) do nothing;
    if found then n := n + 1; end if;
  end loop;
  return n;
end $$;

-- Studente: graduatoria della propria classe (solo nickname, avatar e punti).
create or replace function public.get_leaderboard(p_secret text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare s public.students;
begin
  s := public._student(p_secret);
  if s.id is null then raise exception 'not_joined'; end if;
  return jsonb_build_object(
    'class', s.class_code,
    'class_name', (select name from public.classes where code = s.class_code),
    'rows', coalesce((
      select jsonb_agg(r order by r.points desc, r.nickname)
      from (
        select st.nickname, st.avatar, p.points, p.lessons_passed, st.streak, (st.id = s.id) as me
        from public.students st cross join lateral public._points(st.id) p
        where st.class_code = s.class_code
      ) r), '[]'::jsonb));
end $$;

-- Docente: crea una classe con una password.
create or replace function public.create_class(p_code text, p_name text, p_password text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_code text := upper(trim(p_code));
begin
  if v_code !~ '^[A-Z0-9-]{3,20}$' then return jsonb_build_object('ok', false, 'error', 'bad_code'); end if;
  if char_length(coalesce(p_password, '')) < 8 then return jsonb_build_object('ok', false, 'error', 'weak_password'); end if;
  if exists (select 1 from public.classes where code = v_code) then return jsonb_build_object('ok', false, 'error', 'code_taken'); end if;
  insert into public.classes (code, name, teacher_pw_hash)
  values (v_code, left(coalesce(trim(p_name), ''), 60), extensions.crypt(p_password, extensions.gen_salt('bf', 10)));
  return jsonb_build_object('ok', true, 'class', v_code);
end $$;

create or replace function public._teacher_ok(p_code text, p_password text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.classes where code = upper(trim(p_code))
    and teacher_pw_hash = extensions.crypt(coalesce(p_password, ''), teacher_pw_hash));
$$;

-- Docente: tutti i risultati della classe, con nome completo.
create or replace function public.teacher_results(p_code text, p_password text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_code text := upper(trim(p_code));
begin
  if not public._teacher_ok(v_code, p_password) then
    perform pg_sleep(1); raise exception 'wrong_password';
  end if;
  return jsonb_build_object(
    'class', v_code,
    'class_name', (select name from public.classes where code = v_code),
    'students', coalesce((
      select jsonb_agg(x order by (x->>'points')::int desc)
      from (
        select jsonb_build_object(
          'id', st.id, 'full_name', st.full_name, 'nickname', st.nickname, 'avatar', st.avatar,
          'streak', st.streak, 'coins', st.coins, 'joined', st.created_at, 'last_seen', st.last_seen,
          'points', p.points, 'lessons_passed', p.lessons_passed, 'quizzes', p.quizzes,
          'lessons', coalesce((
            select jsonb_object_agg(l.lesson_id, jsonb_build_object('best', l.best, 'passed', l.passed, 'attempts', l.n, 'last', l.last))
            from (select lesson_id, max(percent) best, bool_or(passed) passed, count(*) n, max(done_at) last
                  from public.quiz_results where student_id = st.id group by lesson_id) l), '{}'::jsonb),
          'wrong_concepts', coalesce((
            select jsonb_agg(jsonb_build_object('concept', c, 'n', n) order by n desc)
            from (select unnest(wrong_concepts) c, count(*) n from public.quiz_results
                  where student_id = st.id group by 1 order by 2 desc limit 8) w), '[]'::jsonb)
        ) as x
        from public.students st cross join lateral public._points(st.id) p
        where st.class_code = v_code
      ) t), '[]'::jsonb));
end $$;

-- Docente: toglie uno studente dalla classe (es. nickname non adatto).
create or replace function public.teacher_remove_student(p_code text, p_password text, p_student uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not public._teacher_ok(p_code, p_password) then perform pg_sleep(1); raise exception 'wrong_password'; end if;
  delete from public.students where id = p_student and class_code = upper(trim(p_code));
  return found;
end $$;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.join_class(text, text, text, text, text),
  public.submit_results(text, jsonb, int, int), public.get_leaderboard(text),
  public.create_class(text, text, text), public.teacher_results(text, text),
  public.teacher_remove_student(text, text, uuid) to anon, authenticated;

-- Dicembre 2026: il corso passa a 13 lezioni (la 12 è cripto e assicurazioni).
-- Per un database creato prima, questo allarga il controllo sul numero di lezione.
alter table public.quiz_results drop constraint if exists quiz_results_lesson_id_check;
alter table public.quiz_results add constraint quiz_results_lesson_id_check check (lesson_id between 1 and 13);

-- Dicembre 2026: corso 2 "Investitore Professionale". I suoi moduli 1-11 arrivano come
-- lezioni 101-111 (stessi studenti e classi; i punti si sommano ai due corsi).
alter table public.quiz_results drop constraint if exists quiz_results_lesson_id_check;
alter table public.quiz_results add constraint quiz_results_lesson_id_check check ((lesson_id between 1 and 13) or (lesson_id between 101 and 111));
