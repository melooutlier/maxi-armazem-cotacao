ALTER TABLE public.brands ADD COLUMN IF NOT EXISTS active boolean NOT NULL DEFAULT true;
ALTER TABLE public.product_categories ADD COLUMN IF NOT EXISTS active boolean NOT NULL DEFAULT true;
ALTER TABLE public.zones ADD COLUMN IF NOT EXISTS active boolean NOT NULL DEFAULT true;
