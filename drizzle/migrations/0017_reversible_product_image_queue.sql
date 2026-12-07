CREATE TABLE public.image_optimization_jobs (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_by uuid NOT NULL, mode text NOT NULL CHECK(mode IN ('pilot','all')),
 status text NOT NULL DEFAULT 'running' CHECK(status IN ('running','paused','done','restored')), approved boolean NOT NULL DEFAULT false,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.image_optimization_jobs TO authenticated;
GRANT ALL ON public.image_optimization_jobs TO service_role;
ALTER TABLE public.image_optimization_jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read image jobs" ON public.image_optimization_jobs FOR SELECT TO authenticated USING(public.has_role(auth.uid(),'admin'));
CREATE INDEX image_jobs_created_idx ON public.image_optimization_jobs(created_at DESC);
CREATE TABLE public.image_optimization_items (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), job_id uuid NOT NULL REFERENCES public.image_optimization_jobs(id) ON DELETE CASCADE,
 product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE, original_url text, optimized_url text,
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','processing','done','error','restored')),
 attempts integer NOT NULL DEFAULT 0, error text, lease_token uuid, lease_until timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), UNIQUE(job_id,product_id)
);
GRANT SELECT ON public.image_optimization_items TO authenticated;
GRANT ALL ON public.image_optimization_items TO service_role;
ALTER TABLE public.image_optimization_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read image queue" ON public.image_optimization_items FOR SELECT TO authenticated USING(public.has_role(auth.uid(),'admin'));
CREATE INDEX image_items_queue_idx ON public.image_optimization_items(job_id,status,created_at);
CREATE INDEX image_items_product_idx ON public.image_optimization_items(product_id);
CREATE OR REPLACE FUNCTION public.image_optimization_action(_action text, _job uuid DEFAULT NULL, _item uuid DEFAULT NULL, _token uuid DEFAULT NULL, _url text DEFAULT NULL, _error text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE j public.image_optimization_jobs; i public.image_optimization_items; new_job uuid; result jsonb; path text; current_url text;
BEGIN
 IF NOT public.has_role(auth.uid(),'admin'::public.app_role) THEN RAISE EXCEPTION 'Apenas administradores.'; END IF;
 PERFORM pg_advisory_xact_lock(61080085);
 IF _action IN ('pilot','all') THEN
  IF EXISTS(SELECT 1 FROM public.image_optimization_jobs WHERE status IN ('running','paused')) THEN RAISE EXCEPTION 'Retome ou restaure o trabalho existente primeiro.'; END IF;
  IF _action='all' AND NOT EXISTS(SELECT 1 FROM public.image_optimization_jobs j WHERE mode='pilot' AND approved AND status='done' AND (SELECT count(*) FROM public.image_optimization_items i WHERE i.job_id=j.id AND i.status='done')=10) THEN RAISE EXCEPTION 'Conclua e aprove o teste de 10 imagens.'; END IF;
  INSERT INTO public.image_optimization_jobs(created_by,mode) VALUES(auth.uid(),_action) RETURNING id INTO new_job;
  INSERT INTO public.image_optimization_items(job_id,product_id,original_url,status,error)
   SELECT new_job,p.id,COALESCE((SELECT old.original_url FROM public.image_optimization_items old WHERE old.product_id=p.id AND old.status='done' AND old.optimized_url=p.image_url ORDER BY old.created_at DESC LIMIT 1),p.image_url),CASE WHEN p.image_url IS NULL OR p.image_url='' THEN 'error' ELSE 'pending' END,CASE WHEN p.image_url IS NULL OR p.image_url='' THEN 'Produto sem fotografia.' END
   FROM public.products p WHERE _action='all' OR (p.image_url IS NOT NULL AND p.image_url<>'') ORDER BY p.code,p.id LIMIT CASE WHEN _action='pilot' THEN 10 ELSE 2147483647 END;
  RETURN jsonb_build_object('job_id',new_job);
 END IF;
 SELECT * INTO j FROM public.image_optimization_jobs WHERE id=_job FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Trabalho não encontrado.'; END IF;
 IF _action='claim' THEN
  IF j.status<>'running' THEN RETURN '[]'::jsonb; END IF;
  UPDATE public.image_optimization_items SET status='pending',lease_token=NULL,lease_until=NULL WHERE job_id=_job AND status='processing' AND lease_until<now();
  WITH candidates AS (SELECT id FROM public.image_optimization_items WHERE job_id=_job AND status='pending' ORDER BY created_at,id LIMIT 2 FOR UPDATE SKIP LOCKED), claimed AS (
   UPDATE public.image_optimization_items SET status='processing',attempts=attempts+1,lease_token=gen_random_uuid(),lease_until=now()+interval '2 minutes',updated_at=now(),error=NULL WHERE id IN (SELECT id FROM candidates) RETURNING *
  ) SELECT COALESCE(jsonb_agg(to_jsonb(claimed)),'[]'::jsonb) INTO result FROM claimed;
  IF NOT EXISTS(SELECT 1 FROM public.image_optimization_items WHERE job_id=_job AND status IN ('pending','processing')) THEN UPDATE public.image_optimization_jobs SET status='done',updated_at=now() WHERE id=_job; END IF;
  RETURN result;
 ELSIF _action IN ('finish','fail') THEN
  SELECT * INTO i FROM public.image_optimization_items WHERE id=_item AND job_id=_job FOR UPDATE;
  IF NOT FOUND OR i.status<>'processing' OR i.lease_token IS DISTINCT FROM _token OR i.lease_until<now() OR j.status NOT IN ('running','paused') THEN RAISE EXCEPTION 'A reserva expirou. Retome o processamento.'; END IF;
  IF _action='finish' THEN
   path := 'optimized/'||_job::text||'/'||_item::text||'-'||_token::text||'.webp';
   IF _url IS NULL OR _url<>split_part(i.original_url,'/storage/v1/',1)||'/storage/v1/object/public/product-images/'||path OR NOT EXISTS(SELECT 1 FROM storage.objects WHERE bucket_id='product-images' AND name=path AND metadata->>'mimetype'='image/webp') THEN RAISE EXCEPTION 'Imagem otimizada inválida ou não guardada.'; END IF;
   SELECT image_url INTO current_url FROM public.products WHERE id=i.product_id FOR UPDATE;
   IF current_url IS DISTINCT FROM i.original_url AND NOT EXISTS(SELECT 1 FROM public.image_optimization_items old WHERE old.product_id=i.product_id AND old.optimized_url=current_url AND old.original_url=i.original_url AND old.status='done') THEN RAISE EXCEPTION 'A fotografia foi alterada entretanto; não foi substituída.'; END IF;
   UPDATE public.products SET image_url=_url WHERE id=i.product_id;
   UPDATE public.image_optimization_items SET status='done',optimized_url=_url,error=NULL,lease_token=NULL,lease_until=NULL,updated_at=now() WHERE id=i.id;
  ELSE
   UPDATE public.image_optimization_items SET status='error',error=left(COALESCE(_error,'Não foi possível processar a imagem.'),300),lease_token=NULL,lease_until=NULL,updated_at=now() WHERE id=i.id;
  END IF;
  IF NOT EXISTS(SELECT 1 FROM public.image_optimization_items WHERE job_id=_job AND status IN ('pending','processing')) THEN UPDATE public.image_optimization_jobs SET status='done',updated_at=now() WHERE id=_job; END IF;
 ELSIF _action='pause' THEN
  UPDATE public.image_optimization_jobs SET status='paused',updated_at=now() WHERE id=_job AND status='running';
 ELSIF _action IN ('resume','retry') THEN
  IF j.status='restored' THEN RAISE EXCEPTION 'Este trabalho já foi restaurado.'; END IF;
  IF _action='retry' THEN UPDATE public.image_optimization_items SET status='pending',error=NULL WHERE job_id=_job AND status='error' AND original_url IS NOT NULL AND original_url<>''; END IF;
  UPDATE public.image_optimization_jobs SET status='running',updated_at=now() WHERE id=_job;
 ELSIF _action='approve' THEN
  IF j.mode<>'pilot' OR j.status<>'done' OR (SELECT count(*) FROM public.image_optimization_items WHERE job_id=_job AND status='done')<>10 THEN RAISE EXCEPTION 'O teste precisa de 10 imagens concluídas.'; END IF;
  UPDATE public.image_optimization_jobs SET approved=true,updated_at=now() WHERE id=_job;
 ELSIF _action='restore' THEN
  IF j.status='running' OR EXISTS(SELECT 1 FROM public.image_optimization_items WHERE job_id=_job AND status='processing' AND lease_until>now()) THEN RAISE EXCEPTION 'Pause e aguarde o lote atual antes de restaurar.'; END IF;
  UPDATE public.products p SET image_url=i.original_url FROM public.image_optimization_items i WHERE i.job_id=_job AND i.product_id=p.id AND i.status='done' AND p.image_url=i.optimized_url;
  UPDATE public.image_optimization_items i SET status=CASE WHEN i.status='done' AND EXISTS(SELECT 1 FROM public.products p WHERE p.id=i.product_id AND p.image_url IS DISTINCT FROM i.original_url) THEN 'error' ELSE 'restored' END,error=CASE WHEN i.status='done' AND EXISTS(SELECT 1 FROM public.products p WHERE p.id=i.product_id AND p.image_url IS DISTINCT FROM i.original_url) THEN 'A fotografia mudou entretanto e foi mantida.' END,lease_token=NULL,lease_until=NULL,updated_at=now() WHERE job_id=_job;
  UPDATE public.image_optimization_jobs SET status='restored',approved=false,updated_at=now() WHERE id=_job;
 ELSE RAISE EXCEPTION 'Ação inválida.';
 END IF;
 RETURN jsonb_build_object('job_id',_job);
END; $$;
REVOKE ALL ON FUNCTION public.image_optimization_action(text,uuid,uuid,uuid,text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.image_optimization_action(text,uuid,uuid,uuid,text,text) TO authenticated;
CREATE OR REPLACE FUNCTION public.notify_image_optimization() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$ BEGIN
 PERFORM realtime.send('{}'::jsonb,'changed','image-optimization',true); RETURN NULL;
END; $$;
REVOKE ALL ON FUNCTION public.notify_image_optimization() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER image_jobs_notify AFTER INSERT OR UPDATE ON public.image_optimization_jobs FOR EACH STATEMENT EXECUTE FUNCTION public.notify_image_optimization();
CREATE TRIGGER image_items_notify AFTER UPDATE ON public.image_optimization_items FOR EACH STATEMENT EXECUTE FUNCTION public.notify_image_optimization();
CREATE POLICY "Admins receive image progress" ON realtime.messages FOR SELECT TO authenticated USING(realtime.topic()='image-optimization' AND public.has_role(auth.uid(),'admin'));
