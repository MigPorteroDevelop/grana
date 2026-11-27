-- Los proyectos nuevos de Supabase no conceden privilegios automáticos a los roles de la API.
-- Solo el servidor (service_role) accede a las tablas; anon/authenticated siguen sin nada.
grant usage on schema public to service_role;
grant all on all tables    in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

alter default privileges in schema public grant all on tables    to service_role;
alter default privileges in schema public grant all on sequences to service_role;
alter default privileges in schema public grant execute on functions to service_role;
