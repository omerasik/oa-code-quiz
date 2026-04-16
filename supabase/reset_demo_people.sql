begin;

-- Safe cleanup script:
-- only deletes tables/buckets if they really exist in the current project.

do $$
begin
  if to_regclass('public.user_badges') is not null then
    execute 'delete from public.user_badges';
  end if;

  if to_regclass('public.user_question_answers') is not null then
    execute 'delete from public.user_question_answers';
  end if;

  if to_regclass('public.user_quiz_attempts') is not null then
    execute 'delete from public.user_quiz_attempts';
  end if;

  if to_regclass('public.profiles') is not null then
    execute 'delete from public.profiles';
  end if;
end $$;

-- Avatar files are not deleted here.
-- Supabase blocks direct SQL deletes on storage.objects.
-- Remove files from the "avatars" bucket using the Storage UI
-- or via the Storage API with a service-role key.

commit;

-- Optional: if you also want to remove old Auth accounts from Supabase Auth,
-- run this block separately in the SQL editor.
--
-- do $$
-- declare
--   auth_user record;
-- begin
--   for auth_user in select id from auth.users loop
--     delete from auth.users where id = auth_user.id;
--   end loop;
-- end $$;
