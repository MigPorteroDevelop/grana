-- Freno a la fuerza bruta del PIN del panel (4 dígitos = 10.000 combinaciones).
create table admin_auth (
  id           boolean primary key default true check (id),
  fails        int not null default 0,
  locked_until timestamptz
);
insert into admin_auth (id) values (true) on conflict do nothing;

alter table admin_auth enable row level security;
revoke all on admin_auth from anon, authenticated;
grant all on admin_auth to service_role;
