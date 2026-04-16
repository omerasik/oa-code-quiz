begin;

-- Curated seed users with realistic names, roles, avatars and score history.
-- Run this after you cleaned demo data.
-- Password for all seeded users: Artevelde2026!

create temp table seed_users (
  id uuid primary key,
  email text not null unique,
  password text not null,
  first_name text not null,
  last_name text not null,
  nickname text not null,
  role text not null,
  birth_date date not null,
  avatar_url text not null
) on commit drop;

insert into seed_users (id, email, password, first_name, last_name, nickname, role, birth_date, avatar_url)
values
  (
    '0f6f0d5b-5542-4a3d-9b4d-0da2ad1a1011',
    'noor.peeters@student.arteveldehs.be',
    'Artevelde2026!',
    'Noor',
    'Peeters',
    'noorcodes',
    'student',
    '2002-04-19',
    'https://api.dicebear.com/9.x/notionists-neutral/png?seed=noor-peeters&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf'
  ),
  (
    '2e03f3ab-4ad0-4d95-8df4-52db6f7e1022',
    'mila.verhoeven@student.arteveldehs.be',
    'Artevelde2026!',
    'Mila',
    'Verhoeven',
    'milabyte',
    'student',
    '2001-11-08',
    'https://api.dicebear.com/9.x/lorelei-neutral/png?seed=mila-verhoeven&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf'
  ),
  (
    '34cb0c99-0d32-4337-a35b-7788297b1033',
    'yassin.elamrani@student.arteveldehs.be',
    'Artevelde2026!',
    'Yassin',
    'El Amrani',
    'yassindev',
    'student',
    '2000-09-14',
    'https://api.dicebear.com/9.x/personas/png?seed=yassin-el-amrani&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf'
  ),
  (
    '49719350-2a61-43f0-a75d-d856fe4b1044',
    'lotte.mertens@student.arteveldehs.be',
    'Artevelde2026!',
    'Lotte',
    'Mertens',
    'lottem',
    'student',
    '2003-01-27',
    'https://api.dicebear.com/9.x/adventurer-neutral/png?seed=lotte-mertens&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf'
  ),
  (
    '52f52cb9-d977-4dca-a8f2-8a3f6a731055',
    'mathis.declercq@student.arteveldehs.be',
    'Artevelde2026!',
    'Mathis',
    'Declercq',
    'mathisux',
    'student',
    '2001-06-11',
    'https://api.dicebear.com/9.x/notionists/png?seed=mathis-declercq&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf'
  ),
  (
    '6b3ad0a8-8f94-4f7f-8c2d-f1d4dd221066',
    'sarah.ozdemir@student.arteveldehs.be',
    'Artevelde2026!',
    'Sarah',
    'Ozdemir',
    'sarahflow',
    'student',
    '2002-12-02',
    'https://api.dicebear.com/9.x/lorelei/png?seed=sarah-ozdemir&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf'
  ),
  (
    '73de8cc6-d18c-4db8-8c03-84f03a751077',
    'jonas.vanlaere@student.arteveldehs.be',
    'Artevelde2026!',
    'Jonas',
    'Van Laere',
    'jonaslab',
    'student',
    '2000-03-30',
    'https://api.dicebear.com/9.x/micah/png?seed=jonas-van-laere&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf'
  ),
  (
    '8cf1cbf4-e810-4fb5-9b53-c580d1151088',
    'ines.maes@student.arteveldehs.be',
    'Artevelde2026!',
    'Ines',
    'Maes',
    'inesbuilds',
    'student',
    '2002-08-22',
    'https://api.dicebear.com/9.x/adventurer/png?seed=ines-maes&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf'
  ),
  (
    '9d8084fb-b4c8-43d0-b6e7-a63236651099',
    'emma.vandenberghe@student.arteveldehs.be',
    'Artevelde2026!',
    'Emma',
    'Vandenberghe',
    'emmaui',
    'student',
    '2001-10-17',
    'https://api.dicebear.com/9.x/notionists-neutral/png?seed=emma-vandenberghe&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf'
  ),
  (
    'aebf3e9a-fcd0-4d54-97f7-bf9656fd10aa',
    'lena.vermeersch@arteveldehs.be',
    'Artevelde2026!',
    'Lena',
    'Vermeersch',
    'lena-docent',
    'docent',
    '1989-05-05',
    'https://api.dicebear.com/9.x/personas/png?seed=lena-vermeersch&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf'
  );

-- Remove old copies of the same seeded users if they exist.
delete from auth.identities where user_id in (select id from seed_users);
delete from public.user_badges where user_id in (select id from seed_users);
delete from public.user_question_answers where user_id in (select id from seed_users);
delete from public.user_quiz_attempts where user_id in (select id from seed_users);
delete from public.profiles where id in (select id from seed_users);
delete from auth.users where id in (select id from seed_users);

insert into auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
)
select
  '00000000-0000-0000-0000-000000000000'::uuid,
  id,
  'authenticated',
  'authenticated',
  email,
  extensions.crypt(password, extensions.gen_salt('bf')),
  now(),
  jsonb_build_object('provider', 'email', 'providers', array['email']),
  jsonb_build_object(
    'first_name', first_name,
    'last_name', last_name,
    'nickname', nickname,
    'role', role,
    'avatar_url', avatar_url
  ),
  now(),
  now(),
  '',
  '',
  '',
  ''
from seed_users;

insert into auth.identities (
  id,
  user_id,
  identity_data,
  provider,
  provider_id,
  last_sign_in_at,
  created_at,
  updated_at
)
select
  gen_random_uuid(),
  id,
  jsonb_build_object(
    'sub', id::text,
    'email', email,
    'email_verified', true
  ),
  'email',
  email,
  now(),
  now(),
  now()
from seed_users;

insert into public.profiles (
  id,
  first_name,
  last_name,
  nickname,
  avatar_url,
  birth_date,
  total_score,
  role,
  created_at,
  updated_at
)
select
  id,
  first_name,
  last_name,
  nickname,
  avatar_url,
  birth_date,
  0,
  role,
  now(),
  now()
from seed_users
on conflict (id) do update
set
  first_name = excluded.first_name,
  last_name = excluded.last_name,
  nickname = excluded.nickname,
  avatar_url = excluded.avatar_url,
  birth_date = excluded.birth_date,
  total_score = excluded.total_score,
  role = excluded.role,
  updated_at = now();

create temp table seed_attempts (
  user_id uuid not null,
  quiz_id bigint not null,
  score integer not null,
  max_score integer not null default 50,
  is_completed boolean not null default true
) on commit drop;

insert into seed_attempts (user_id, quiz_id, score)
values
  ('0f6f0d5b-5542-4a3d-9b4d-0da2ad1a1011', 1, 40),
  ('0f6f0d5b-5542-4a3d-9b4d-0da2ad1a1011', 3, 50),
  ('0f6f0d5b-5542-4a3d-9b4d-0da2ad1a1011', 7, 40),
  ('0f6f0d5b-5542-4a3d-9b4d-0da2ad1a1011', 11, 50),

  ('2e03f3ab-4ad0-4d95-8df4-52db6f7e1022', 1, 30),
  ('2e03f3ab-4ad0-4d95-8df4-52db6f7e1022', 4, 40),
  ('2e03f3ab-4ad0-4d95-8df4-52db6f7e1022', 8, 40),
  ('2e03f3ab-4ad0-4d95-8df4-52db6f7e1022', 10, 50),
  ('2e03f3ab-4ad0-4d95-8df4-52db6f7e1022', 12, 40),

  ('34cb0c99-0d32-4337-a35b-7788297b1033', 2, 50),
  ('34cb0c99-0d32-4337-a35b-7788297b1033', 5, 50),
  ('34cb0c99-0d32-4337-a35b-7788297b1033', 6, 40),
  ('34cb0c99-0d32-4337-a35b-7788297b1033', 9, 50),
  ('34cb0c99-0d32-4337-a35b-7788297b1033', 11, 40),
  ('34cb0c99-0d32-4337-a35b-7788297b1033', 12, 50),

  ('49719350-2a61-43f0-a75d-d856fe4b1044', 3, 20),
  ('49719350-2a61-43f0-a75d-d856fe4b1044', 4, 30),
  ('49719350-2a61-43f0-a75d-d856fe4b1044', 7, 40),
  ('49719350-2a61-43f0-a75d-d856fe4b1044', 8, 30),

  ('52f52cb9-d977-4dca-a8f2-8a3f6a731055', 1, 50),
  ('52f52cb9-d977-4dca-a8f2-8a3f6a731055', 2, 40),
  ('52f52cb9-d977-4dca-a8f2-8a3f6a731055', 5, 40),
  ('52f52cb9-d977-4dca-a8f2-8a3f6a731055', 9, 50),
  ('52f52cb9-d977-4dca-a8f2-8a3f6a731055', 10, 50),
  ('52f52cb9-d977-4dca-a8f2-8a3f6a731055', 12, 40),

  ('6b3ad0a8-8f94-4f7f-8c2d-f1d4dd221066', 4, 40),
  ('6b3ad0a8-8f94-4f7f-8c2d-f1d4dd221066', 6, 50),
  ('6b3ad0a8-8f94-4f7f-8c2d-f1d4dd221066', 8, 50),
  ('6b3ad0a8-8f94-4f7f-8c2d-f1d4dd221066', 10, 40),
  ('6b3ad0a8-8f94-4f7f-8c2d-f1d4dd221066', 11, 50),
  ('6b3ad0a8-8f94-4f7f-8c2d-f1d4dd221066', 12, 50),

  ('73de8cc6-d18c-4db8-8c03-84f03a751077', 1, 20),
  ('73de8cc6-d18c-4db8-8c03-84f03a751077', 2, 20),
  ('73de8cc6-d18c-4db8-8c03-84f03a751077', 3, 30),
  ('73de8cc6-d18c-4db8-8c03-84f03a751077', 7, 30),
  ('73de8cc6-d18c-4db8-8c03-84f03a751077', 11, 40),

  ('8cf1cbf4-e810-4fb5-9b53-c580d1151088', 5, 30),
  ('8cf1cbf4-e810-4fb5-9b53-c580d1151088', 7, 40),
  ('8cf1cbf4-e810-4fb5-9b53-c580d1151088', 8, 40),
  ('8cf1cbf4-e810-4fb5-9b53-c580d1151088', 10, 50),

  ('9d8084fb-b4c8-43d0-b6e7-a63236651099', 2, 50),
  ('9d8084fb-b4c8-43d0-b6e7-a63236651099', 4, 50),
  ('9d8084fb-b4c8-43d0-b6e7-a63236651099', 6, 50),
  ('9d8084fb-b4c8-43d0-b6e7-a63236651099', 8, 40),
  ('9d8084fb-b4c8-43d0-b6e7-a63236651099', 10, 50),
  ('9d8084fb-b4c8-43d0-b6e7-a63236651099', 11, 50),
  ('9d8084fb-b4c8-43d0-b6e7-a63236651099', 12, 40);

insert into public.user_quiz_attempts (user_id, quiz_id, score, max_score, is_completed, created_at)
select user_id, quiz_id, score, max_score, is_completed, now()
from seed_attempts;

update public.profiles p
set
  total_score = coalesce(scores.total_score, 0),
  updated_at = now()
from (
  select user_id, sum(score) as total_score
  from public.user_quiz_attempts
  group by user_id
) as scores
where p.id = scores.user_id;

insert into public.user_badges (user_id, badge_id, earned_at)
select distinct a.user_id, b.id, now()
from public.user_quiz_attempts a
join public.badges b on b.name = 'Eerste Stap'
where a.is_completed = true
on conflict do nothing;

insert into public.user_badges (user_id, badge_id, earned_at)
select distinct a.user_id, b.id, now()
from public.user_quiz_attempts a
join public.badges b on b.name = 'Volle 100%'
where a.score = a.max_score
on conflict do nothing;

insert into public.user_badges (user_id, badge_id, earned_at)
select p.id, b.id, now()
from public.profiles p
join public.badges b on b.name = 'Quiz Master'
where p.total_score >= 240
on conflict do nothing;

commit;

-- Seeded accounts overview
-- students:
--   noor.peeters@student.arteveldehs.be
--   mila.verhoeven@student.arteveldehs.be
--   yassin.elamrani@student.arteveldehs.be
--   lotte.mertens@student.arteveldehs.be
--   mathis.declercq@student.arteveldehs.be
--   sarah.ozdemir@student.arteveldehs.be
--   jonas.vanlaere@student.arteveldehs.be
--   ines.maes@student.arteveldehs.be
--   emma.vandenberghe@student.arteveldehs.be
-- teacher:
--   lena.vermeersch@arteveldehs.be
--
-- Password for all of them:
--   Artevelde2026!
