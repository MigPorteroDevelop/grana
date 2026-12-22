-- Nuevo minijuego en la Fase 0: «Simón dice» (sustituye a la pregunta del sonido, prueba 5).
alter table phase0_challenges drop constraint if exists phase0_challenges_kind_check;
alter table phase0_challenges
  add constraint phase0_challenges_kind_check
  check (kind in ('question', 'riddle', 'memory', 'catch', 'simon', 'final'));
