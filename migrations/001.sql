begin;
create schema if not exists conf;
revoke all on schema conf from public;
create table if not exists conf.editions(
 year integer primary key, starts timestamptz not null, ends timestamptz not null,
 opens timestamptz not null, closes timestamptz not null, review_start date not null, review_end date not null, lineup date not null,
 platform text default '', registration boolean default true, partnerships boolean default true,
 check(opens<closes and closes<=starts and starts<ends and review_start<=review_end and review_end<=lineup));
insert into conf.editions values (2027,'2027-01-31 16:00+05:30','2027-01-31 23:00+05:30','2027-01-01 00:00+05:30','2027-01-16 00:00+05:30','2027-01-16','2027-01-18','2027-01-20') on conflict do nothing;
create table if not exists conf.entries(
 id uuid primary key default gen_random_uuid(), edition int references conf.editions not null,
 kind text not null check(kind in ('register','cfp','partners','contact','newsletter')),
 email text not null, details jsonb not null, photo bytea, status text not null default 'Submitted',
 created timestamptz not null default now(), mail text default 'Not configured');
create unique index if not exists attendee on conf.entries(edition,kind,lower(email)) where kind in ('register','newsletter');
create index if not exists recent on conf.entries(edition,kind,created desc);
create table if not exists conf.audit(actor text not null, action text not null, target text not null, created timestamptz default now());
create table if not exists conf.limits(bucket text primary key, hits int not null, expires timestamptz not null);
alter table conf.editions enable row level security;
alter table conf.entries enable row level security;
alter table conf.audit enable row level security;
alter table conf.limits enable row level security;
-- Default deny. Only the server-side migration owner accesses this private schema.
commit;
