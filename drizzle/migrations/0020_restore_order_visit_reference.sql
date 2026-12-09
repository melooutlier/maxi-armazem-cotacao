ALTER TABLE public.orders ADD COLUMN route_visit_id uuid REFERENCES public.route_visits(id) ON DELETE SET NULL;
CREATE INDEX orders_route_visit_id_idx ON public.orders(route_visit_id);