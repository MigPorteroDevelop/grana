-- Cada fuente de puntos suma una sola vez (doble toque, reintentos…).
-- Lo repetible (regalos) usa una fuente única: 'gift:<uuid>'.
drop index if exists points_log_source_idx;
create unique index points_log_source_key on points_log (source);

-- Como mucho una parada «active» o «unlocked» a la vez (sección 9).
create unique index stop_state_one_in_progress
  on stop_state ((true))
  where status in ('active', 'unlocked');
