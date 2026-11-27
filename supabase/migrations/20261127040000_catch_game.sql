-- Nuevo tipo de prueba en la Fase 0: «Atrapa tomatitos» (sustituye a la prueba 5).
alter table phase0_challenges drop constraint if exists phase0_challenges_kind_check;
alter table phase0_challenges
  add constraint phase0_challenges_kind_check
  check (kind in ('question', 'riddle', 'memory', 'catch', 'final'));
