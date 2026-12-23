-- Tighten public (anon / publishable key) access on Guudleitsolutions
-- Run in Supabase SQL Editor after any permissive 004-style policies were applied.
-- Public forms may INSERT enquiry columns only; reads and writes stay authenticated.

REVOKE ALL ON TABLE public."Guudleitsolutions" FROM anon;

GRANT INSERT (
  full_name,
  email,
  phone,
  company,
  service,
  project_type,
  budget_range,
  message,
  preferred_contact_method,
  website,
  country,
  source_page
) ON TABLE public."Guudleitsolutions" TO anon;

ALTER TABLE public."Guudleitsolutions" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_insert_guudleitsolutions" ON public."Guudleitsolutions";
DROP POLICY IF EXISTS "authenticated_insert_guudleitsolutions" ON public."Guudleitsolutions";
DROP POLICY IF EXISTS "anon_select_guudleitsolutions" ON public."Guudleitsolutions";
DROP POLICY IF EXISTS "anon_update_guudleitsolutions" ON public."Guudleitsolutions";
DROP POLICY IF EXISTS "anon_delete_guudleitsolutions" ON public."Guudleitsolutions";

CREATE POLICY "anon_insert_guudleitsolutions"
  ON public."Guudleitsolutions"
  FOR INSERT
  TO anon
  WITH CHECK (
    status = 'New'
    AND archived_at IS NULL
    AND internal_notes IS NULL
    AND char_length(trim(full_name)) >= 2
    AND char_length(trim(message)) >= 1
    AND email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
  );

DROP POLICY IF EXISTS "authenticated_select_guudleitsolutions" ON public."Guudleitsolutions";
CREATE POLICY "authenticated_select_guudleitsolutions"
  ON public."Guudleitsolutions"
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "authenticated_update_guudleitsolutions" ON public."Guudleitsolutions";
CREATE POLICY "authenticated_update_guudleitsolutions"
  ON public."Guudleitsolutions"
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "authenticated_delete_guudleitsolutions" ON public."Guudleitsolutions";
CREATE POLICY "authenticated_delete_guudleitsolutions"
  ON public."Guudleitsolutions"
  FOR DELETE
  TO authenticated
  USING (true);

NOTIFY pgrst, 'reload schema';