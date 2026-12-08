import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';

export const imageOptimizationAction = createServerFn({method:'POST'})
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown)=>z.object({
    action:z.enum(['pilot','all','claim','finish','fail','pause','resume','retry','approve','restore']),
    job:z.string().uuid().optional(),item:z.string().uuid().optional(),token:z.string().uuid().optional(),url:z.string().url().max(2048).optional(),error:z.string().max(300).optional(),
  }).parse(input))
  .handler(async({data,context})=>{
    const {data:result,error}=await context.supabase.rpc('image_optimization_action',{
      _action:data.action,
      ...(data.job?{_job:data.job}:{}),...(data.item?{_item:data.item}:{}),
      ...(data.token?{_token:data.token}:{}),...(data.url?{_url:data.url}:{}),
      ...(data.error?{_error:data.error}:{}),
    });
    if(error) throw new Error(error.message);
    return result;
  });
