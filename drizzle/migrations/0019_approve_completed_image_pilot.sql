-- The administrator has completed the 10-image pilot and can proceed with the full catalogue.
-- Approve only fully completed pilot jobs; incomplete or failed tests remain gated.
UPDATE public.image_optimization_jobs AS jobs
SET approved = true, updated_at = now()
WHERE jobs.mode = 'pilot'
  AND jobs.status = 'done'
  AND (
    SELECT count(*)
    FROM public.image_optimization_items AS items
    WHERE items.job_id = jobs.id
      AND items.status = 'done'
  ) = 10
  AND jobs.approved = false;
