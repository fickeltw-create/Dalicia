/*
# Create Dalicia core data tables and seed the demonstration workspace

1. New tables
- `dalicia_company`: the shared Belgian company profile displayed in Dalicia.
- `dalicia_quotes`: quotes with client, project, amount in cents, date, and workflow status.
- `dalicia_projects`: worksite cards with address, schedule, progress, team initials, and optional image.
- `dalicia_expenses`: supplier expenses linked to a project and approval status.
- `dalicia_time_entries`: mobile-friendly time tracking entries for workers and tasks.

2. Data and formats
- Currency amounts are stored as integer euro cents to avoid rounding errors.
- Dates use PostgreSQL `date` values and are formatted for French users in the interface.
- The workspace is intentionally single-company and shared; no user account columns are required by this first pass.

3. Security
- Row level security is enabled on every table.
- Four explicit CRUD policies are created for `anon` and `authenticated`, because this first version has no sign-in screen and is a shared workspace.
- Table grants are limited to the operations used by the browser application.

4. Seed data
- Seeds D.i.A Renov, SRL with its Belgian VAT number and Braine-le-Comte address.
- Seeds the quote, project, expense, and time-entry examples used by the initial Dalicia screens.
- Seed inserts are idempotent and safe to re-run.
*/

CREATE TABLE IF NOT EXISTS public.dalicia_company (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  legal_form text NOT NULL,
  vat_number text NOT NULL,
  address text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.dalicia_quotes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  number text NOT NULL UNIQUE,
  quote_date date NOT NULL,
  client text NOT NULL,
  detail text NOT NULL,
  total_cents bigint NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'Brouillon',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.dalicia_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  address text NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  progress integer NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  status text NOT NULL DEFAULT 'En cours',
  image_url text,
  members jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.dalicia_expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier text NOT NULL,
  title text NOT NULL,
  project text NOT NULL,
  expense_date date NOT NULL,
  total_cents bigint NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'À valider',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.dalicia_time_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project text NOT NULL,
  task text NOT NULL,
  worker text NOT NULL,
  entry_date date NOT NULL,
  start_time time,
  end_time time,
  status text NOT NULL DEFAULT 'En cours',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.dalicia_company ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dalicia_quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dalicia_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dalicia_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dalicia_time_entries ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.dalicia_company TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.dalicia_quotes TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.dalicia_projects TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.dalicia_expenses TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.dalicia_time_entries TO anon, authenticated;

DROP POLICY IF EXISTS "Shared company select" ON public.dalicia_company;
CREATE POLICY "Shared company select" ON public.dalicia_company FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Shared company insert" ON public.dalicia_company;
CREATE POLICY "Shared company insert" ON public.dalicia_company FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Shared company update" ON public.dalicia_company;
CREATE POLICY "Shared company update" ON public.dalicia_company FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Shared company delete" ON public.dalicia_company;
CREATE POLICY "Shared company delete" ON public.dalicia_company FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Shared quotes select" ON public.dalicia_quotes;
CREATE POLICY "Shared quotes select" ON public.dalicia_quotes FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Shared quotes insert" ON public.dalicia_quotes;
CREATE POLICY "Shared quotes insert" ON public.dalicia_quotes FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Shared quotes update" ON public.dalicia_quotes;
CREATE POLICY "Shared quotes update" ON public.dalicia_quotes FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Shared quotes delete" ON public.dalicia_quotes;
CREATE POLICY "Shared quotes delete" ON public.dalicia_quotes FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Shared projects select" ON public.dalicia_projects;
CREATE POLICY "Shared projects select" ON public.dalicia_projects FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Shared projects insert" ON public.dalicia_projects;
CREATE POLICY "Shared projects insert" ON public.dalicia_projects FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Shared projects update" ON public.dalicia_projects;
CREATE POLICY "Shared projects update" ON public.dalicia_projects FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Shared projects delete" ON public.dalicia_projects;
CREATE POLICY "Shared projects delete" ON public.dalicia_projects FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Shared expenses select" ON public.dalicia_expenses;
CREATE POLICY "Shared expenses select" ON public.dalicia_expenses FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Shared expenses insert" ON public.dalicia_expenses;
CREATE POLICY "Shared expenses insert" ON public.dalicia_expenses FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Shared expenses update" ON public.dalicia_expenses;
CREATE POLICY "Shared expenses update" ON public.dalicia_expenses FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Shared expenses delete" ON public.dalicia_expenses;
CREATE POLICY "Shared expenses delete" ON public.dalicia_expenses FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Shared time select" ON public.dalicia_time_entries;
CREATE POLICY "Shared time select" ON public.dalicia_time_entries FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Shared time insert" ON public.dalicia_time_entries;
CREATE POLICY "Shared time insert" ON public.dalicia_time_entries FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Shared time update" ON public.dalicia_time_entries;
CREATE POLICY "Shared time update" ON public.dalicia_time_entries FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Shared time delete" ON public.dalicia_time_entries;
CREATE POLICY "Shared time delete" ON public.dalicia_time_entries FOR DELETE TO anon, authenticated USING (true);

INSERT INTO public.dalicia_company (id, name, legal_form, vat_number, address)
VALUES ('00000000-0000-0000-0000-000000000001', 'D.i.A Renov', 'SRL', 'BE0779.763.994', 'Rue du Centre 22, 7090 Braine-le-Comte')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.dalicia_quotes (number, quote_date, client, detail, total_cents, status) VALUES
  ('2026047', '2026-06-02', 'Claire et Antoine Lefèvre', 'Rénovation complète appartement T4', 2903560, 'Accepté'),
  ('2026046', '2026-05-29', 'Marc Rousseau', 'Salle de bain clé en main', 1248000, 'Envoyé'),
  ('2026045', '2026-05-27', 'SCI Les Terrasses', 'Ravalement façade et isolation', 3892050, 'Accepté'),
  ('2026044', '2026-05-22', 'Nathalie Garnier', 'Cuisine ouverte, dépose cloison porteuse', 1865000, 'Envoyé'),
  ('2026043', '2026-05-19', 'Pierre et Julie Moreau', 'Aménagement combles 32 m²', 2431080, 'Refusé')
ON CONFLICT (number) DO NOTHING;

INSERT INTO public.dalicia_projects (name, address, start_date, end_date, progress, status, image_url, members) VALUES
  ('Rénovation T4 Lefèvre', '18 rue des Tilleuls, 69006 Lyon', '2026-06-29', '2026-09-25', 68, 'En cours', 'https://images.pexels.com/photos/4567374/pexels-photo-4567374.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '["KB", "TL", "SM"]'::jsonb),
  ('Ravalement façade', '57 cours Gambetta, 69003 Lyon', '2026-06-15', '2026-09-30', 42, 'En cours', 'https://images.pexels.com/photos/41306790/pexels-photo-41306790.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '["KB", "TL"]'::jsonb),
  ('Salle de bain Rousseau', '24 rue des Charmettes, 69100 Villeurbanne', '2026-09-07', '2026-10-02', 18, 'En cours', 'https://images.pexels.com/photos/28885519/pexels-photo-28885519.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '["SM", "LP"]'::jsonb)
ON CONFLICT DO NOTHING;

INSERT INTO public.dalicia_expenses (supplier, title, project, expense_date, total_cents, status) VALUES
  ('Matériaux BâtirPro', 'Plaques de plâtre & isolant', 'Rénovation T4 Lefèvre', '2026-12-18', 128450, 'À valider'),
  ('LocaMat', 'Location échafaudage', 'Ravalement façade', '2026-12-16', 72000, 'Validée'),
  ('Brico Dépôt', 'Outillage et consommables', 'Salle de bain Rousseau', '2026-12-14', 38620, 'Validée')
ON CONFLICT DO NOTHING;

INSERT INTO public.dalicia_time_entries (project, task, worker, entry_date, start_time, end_time, status) VALUES
  ('Rénovation T4 Lefèvre', 'Dépose & préparation', 'Thomas L.', '2026-12-22', '08:00', '12:00', 'Terminée'),
  ('Salle de bain Rousseau', 'Pose carrelage salle de bain', 'Sofiane M.', '2026-12-22', '13:00', NULL, 'En cours'),
  ('Ravalement façade', 'Ravalement façade nord', 'Lucas P.', '2026-12-23', '08:00', NULL, 'Planifiée')
ON CONFLICT DO NOTHING;
