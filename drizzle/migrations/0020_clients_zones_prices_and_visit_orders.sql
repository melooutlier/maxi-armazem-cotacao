-- NESPECTION: client details, operational zones, product prices and visit-linked orders.
CREATE TABLE IF NOT EXISTS public.zones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  area text NOT NULL,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT zones_area_name_unique UNIQUE (area, name)
);

ALTER TABLE public.companies
  ADD COLUMN IF NOT EXISTS short_name text,
  ADD COLUMN IF NOT EXISTS address text,
  ADD COLUMN IF NOT EXISTS reference text,
  ADD COLUMN IF NOT EXISTS zone_id uuid REFERENCES public.zones(id) ON DELETE SET NULL;

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS price numeric(12,2) NOT NULL DEFAULT 0;

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS route_visit_id uuid REFERENCES public.route_visits(id) ON DELETE SET NULL;

ALTER TABLE public.zones ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.zones TO authenticated;
GRANT ALL ON public.zones TO service_role;

DROP POLICY IF EXISTS "Staff can read zones" ON public.zones;
CREATE POLICY "Staff can read zones" ON public.zones
  FOR SELECT TO authenticated USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admins manage zones" ON public.zones;
CREATE POLICY "Admins manage zones" ON public.zones
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

NOTIFY pgrst, 'reload schema';
