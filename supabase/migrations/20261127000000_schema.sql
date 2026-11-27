-- La ruta de los tomatitos · esquema
-- Todo el acceso pasa por la API propia del servidor (service role).
-- RLS activado en todas las tablas y SIN políticas: anon/authenticated no ven nada.

-- ───────────────────────── Tipos ─────────────────────────

create type stop_status as enum ('hidden', 'locked', 'active', 'unlocked', 'completed');
create type stop_kind as enum ('fixed', 'optional');
create type photo_kind as enum ('challenge', 'free');

-- ───────────────────────── Contenido (solo servidor) ─────────────────────────

-- Textos globales de la experiencia (bloqueo, anagrama, revelación, maleta, epílogo…).
create table content (
  key   text primary key,
  value jsonb not null
);

-- Las 8 pruebas de la Fase 0.
create table phase0_challenges (
  id         smallint primary key,            -- 1..8, también es el orden
  letter     char(1)  not null,
  kind       text     not null check (kind in ('question', 'riddle', 'memory', 'final')),
  icon       text     not null,
  prompt     text,                            -- null en el memory
  answers    text[]   not null default '{}',  -- vacío = no aplica / cualquier texto
  accept_any boolean  not null default false, -- reto 8: vale cualquier texto no vacío
  hint       text                             -- sale tras 3 fallos
);

-- Paradas del finde (Fases 1–3).
create table stops (
  id              text primary key,           -- slug: piso, teteria, paseo…
  phase           smallint not null check (phase between 1 and 3),
  ord             smallint not null unique,   -- orden global en la ruta
  day             text     not null check (day in ('viernes', 'sabado', 'domingo')),
  day_label       text     not null,          -- «Viernes», «Sábado», «Domingo»
  day_ord         smallint not null,          -- «Parada 2 · Viernes»
  kind            stop_kind not null,
  name            text     not null,          -- nombre corto (mapa ya superada, pie del collage)
  admin_name      text     not null,          -- nombre en el panel de Miguel
  icon            text     not null,
  points          int      not null,
  bonus_points    int      not null default 0,

  -- Estado «active»
  hint            text,                       -- pista al activarse (null = sin pista)
  activation_note jsonb,                      -- {"ifHidden": "<stop>", "text": "..."} (cena)
  pre             jsonb,                      -- pregunta previa o adivina el sitio (ver seed)

  -- Palabra clave
  keyword_answers text[] not null,
  keyword_prompt  text,                       -- null = texto común
  keyword_hint    text,                       -- pista tras 3 fallos (epílogo)

  -- Estado «unlocked»
  screen_title    text,
  screen_text     text,
  challenges      jsonb  not null default '[]'::jsonb,
  after_photo_text text,                      -- cena: «Disfruta de la cena…»

  -- Estado «completed»
  reward_phrase   text,
  reward_letter   text,                       -- cena: carta larga
  links           jsonb  not null default '[]'::jsonb, -- reglas del texto de enlace

  -- Solo panel
  admin_secret    text,                       -- cena: restaurante y hora reales
  admin_note      text
);

-- ───────────────────────── Estado ─────────────────────────

create table stop_state (
  stop_id          text primary key references stops(id) on delete cascade,
  status           stop_status not null default 'locked',
  pre_solved       boolean not null default false,  -- pregunta previa / adivina el sitio acertado
  pre_skipped      boolean not null default false,  -- «Ya lo veré al llegar»
  pre_fails        int not null default 0,
  keyword_fails    int not null default 0,
  activation_text  text,                            -- texto previo mostrado al activar (cena)
  link_text        text,                            -- texto de enlace que salió al completar
  letter_released  boolean not null default false,  -- Miguel ha pulsado «Abrir carta 💌»
  letter_released_at timestamptz,
  hidden_at        timestamptz,
  activated_at     timestamptz,
  unlocked_at      timestamptz,
  completed_at     timestamptz,
  updated_at       timestamptz not null default now()
);

-- Estado global (una sola fila).
create table game (
  id                  boolean primary key default true check (id),
  lock_passed         boolean not null default false,
  lock_fails          int not null default 0,
  phase0_solved       smallint[] not null default '{}',  -- ids de pruebas superadas
  phase0_fails        jsonb not null default '{}'::jsonb, -- {"1": 2, "4": 5}
  anagram_solved      boolean not null default false,
  destination_guessed boolean not null default false,
  destination_fails   int not null default 0,
  revealed_at         timestamptz,                        -- momento de la revelación
  suitcase_checked    smallint[] not null default '{}',   -- índices marcados de la maleta
  suitcase_done_at    timestamptz,
  last_visit_at       timestamptz,
  updated_at          timestamptz not null default now()
);

-- Libro de puntos: el total es la suma. Así «Reiniciar parada» o canjear un vale
-- es borrar/insertar filas, y nunca se descuadra.
create table points_log (
  id         bigint generated always as identity primary key,
  source     text not null,   -- 'phase0:3', 'destination', 'stop:piso', 'bonus:churros', 'gift', 'voucher:2'
  amount     int  not null,
  created_at timestamptz not null default now()
);
create index points_log_source_idx on points_log (source);

-- Lo que escribe ella (y resultados de minijuegos).
create table answers (
  id           bigint generated always as identity primary key,
  scope        text not null,   -- 'phase0' o id de parada
  challenge_id text not null,   -- id del reto ('8', 'te', 'rps'…)
  value        text not null,
  created_at   timestamptz not null default now(),
  unique (scope, challenge_id)
);

create table photos (
  id            uuid primary key default gen_random_uuid(),
  kind          photo_kind not null,
  stop_id       text references stops(id) on delete set null,  -- null en las libres
  challenge_id  text,
  original_path text not null,
  medium_path   text,
  thumb_path    text,
  mime_type     text,
  width         int,
  height        int,
  created_at    timestamptz not null default now()
);
create index photos_created_idx on photos (created_at);

create table vouchers (
  id          smallint primary key,
  cost        int  not null,
  text        text not null,
  redeemed_at timestamptz
);

-- ───────────────────────── Seguridad ─────────────────────────

alter table content           enable row level security;
alter table phase0_challenges enable row level security;
alter table stops             enable row level security;
alter table stop_state        enable row level security;
alter table game              enable row level security;
alter table points_log        enable row level security;
alter table answers           enable row level security;
alter table photos            enable row level security;
alter table vouchers          enable row level security;

revoke all on all tables    in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke all on all functions in schema public from anon, authenticated;

-- ───────────────────────── Funciones ─────────────────────────

create or replace function total_tomatoes() returns int
language sql stable as $$
  select coalesce(sum(amount), 0)::int from points_log;
$$;
revoke all on function total_tomatoes() from public, anon, authenticated;

-- ───────────────────────── Storage ─────────────────────────

insert into storage.buckets (id, name, public)
values ('photos', 'photos', false)
on conflict (id) do update set public = false;
