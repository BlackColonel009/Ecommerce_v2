BEGIN;
CREATE TABLE IF NOT EXISTS homepage_themes (
 theme text PRIMARY KEY CHECK (theme IN ('christmas','newyear')),
 starts_at timestamptz NOT NULL,
 ends_at timestamptz NOT NULL,
 enabled boolean NOT NULL DEFAULT true,
 animations boolean NOT NULL DEFAULT true,
 message varchar(120) NOT NULL,
 CHECK (starts_at < ends_at)
);
INSERT INTO homepage_themes(theme, starts_at, ends_at, message) VALUES
('christmas','2026-12-10 00:00+00','2026-12-27 00:00+00','Joyeux Noël de la part de New Technologies !'),
('newyear','2026-12-27 00:00+00','2027-01-11 00:00+00','Bonne et heureuse année 2027 !')
ON CONFLICT (theme) DO NOTHING;
COMMIT;
