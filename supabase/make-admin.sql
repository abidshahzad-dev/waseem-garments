-- Give dashboard access to a user.
-- 1) Supabase -> Authentication -> Users -> "Add user" -> enter the admin email and a strong password
--    (tick "Auto Confirm User").
-- 2) Replace the email below and run this in Supabase -> SQL Editor.

insert into public.admins (user_id, email)
select id, email from auth.users where email = 'admin@waseemgarments.com'
on conflict (user_id) do nothing;

-- To remove access later:
-- delete from public.admins where email = 'admin@waseemgarments.com';
