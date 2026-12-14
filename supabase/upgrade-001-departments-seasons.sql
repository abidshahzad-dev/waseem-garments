-- Only for a database created with the FIRST version of schema.sql (kids-only, with a "gender" column).
-- A new project does not need this: schema.sql already has these columns.
-- Adds women's / men's departments and summer / winter / festive seasons.

alter table public.products rename column gender to department;
alter table public.products drop constraint if exists products_gender_check;
alter table public.products
  add constraint products_department_check check (department in ('women','men','unisex','girls','boys','baby'));

alter table public.products add column if not exists season text not null default 'all';
alter table public.products drop constraint if exists products_season_check;
alter table public.products
  add constraint products_season_check check (season in ('summer','winter','festive','all'));
