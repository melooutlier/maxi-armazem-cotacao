import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';
import { imageOptimizationAction } from '@/lib/image-optimization.functions';
import { optimizeProductImage } from '@/lib/product-image-optimizer';

type Item=Tables<'image_optimization_items'>;
const key=['image-optimization'];
export function ImageOptimizationPanel({onImagesChanged,products}:{onImagesChanged:()=>Promise<void>;products:Pick<Tables<'products'>,'id'|'code'|'name'>[]}) {
  const queryClient=useQueryClient();
  const rpc=useServerFn(imageOptimizationAction);
  const [running,setRunning]=useState(false),[selected,setSelected]=useState(''),[confirmRestore,setConfirmRestore]=useState(false);
  const stop=useRef(false),worker=useRef(false);
  const query=useQuery({queryKey:key,queryFn:async()=>{
    const {data:jobs,error}=await supabase.from('image_optimization_jobs').select('*').order('created_at',{ascending:false}).limit(20);
    if(error) throw error;
    const job=jobs?.[0]??null;
    if(!job) return {job:null,items:[] as Item[],approved:false};
    const {data:items,error:itemError}=await supabase.from('image_optimization_items').select('*').eq('job_id',job.id).order('created_at').order('id');
    if(itemError) throw itemError;
    return {job,items:items??[],approved:(jobs??[]).some(j=>j.mode==='pilot'&&j.approved&&j.status==='done')};
  }});
  const refresh=async()=>{await queryClient.invalidateQueries({queryKey:key});};
  useEffect(()=>{
    let timer:ReturnType<typeof setTimeout>|undefined;
    const channel=supabase.channel('image-optimization',{config:{private:true}})
      .on('broadcast',{event:'changed'},()=>{ if(!timer) timer=setTimeout(()=>{timer=undefined;void queryClient.invalidateQueries({queryKey:key});},300); })
      .subscribe(status=>{if(status==='SUBSCRIBED') void queryClient.invalidateQueries({queryKey:key});});
    const onFocus=()=>void queryClient.invalidateQueries({queryKey:key});window.addEventListener('focus',onFocus);
    return ()=>{stop.current=true;if(timer) clearTimeout(timer);void supabase.removeChannel(channel);window.removeEventListener('focus',onFocus);};
  },[queryClient]);
  const run=async(job:string)=>{
    if(worker.current) return;
    worker.current=true;stop.current=false;setRunning(true);
    try {
      while(!stop.current) {
        const batch=await rpc({data:{action:'claim',job}}) as unknown as Item[];
        if(!batch.length) break;
        // Two reservations per batch; process sequentially to bound memory.
        for(const item of batch) {
          if(!item.lease_token) continue;
          try {
            if(!item.original_url) throw new Error('Produto sem fotografia.');
            const blob=await optimizeProductImage(item.original_url);
            const path=`optimized/${job}/${item.id}-${item.lease_token}.webp`;
            const {error}=await supabase.storage.from('product-images').upload(path,blob,{contentType:'image/webp',upsert:false,cacheControl:'31536000'});
            if(error) throw error;
            const url=supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl;
            await rpc({data:{action:'finish',job,item:item.id,token:item.lease_token,url}});
          } catch(error) {
            await rpc({data:{action:'fail',job,item:item.id,token:item.lease_token,error:(error instanceof Error?error.message:'Falha ao processar a imagem.').slice(0,300)}});
          }
          await refresh();
        }
      }
    } catch(error) { toast.error(error instanceof Error?error.message:'Processamento interrompido. Pode retomar a fila.'); }
    finally {worker.current=false;setRunning(false);await refresh();await onImagesChanged();}
  };
  const mutation=useMutation({mutationFn:async(action:'pilot'|'all'|'pause'|'resume'|'retry'|'approve'|'restore')=>{
    const job=query.data?.job?.id;
    if(action==='pause') stop.current=true;
    const result=await rpc({data:{action,...(job?{job}:{})}});
    await refresh();
    if(action==='restore') {setConfirmRestore(false);await onImagesChanged();}
    if(['pilot','all','resume','retry'].includes(action)) {
      const id=(result as {job_id?:string})?.job_id;
      if(id) void run(id);
    }
  },onError:(error)=>toast.error(error.message)});
  const job=query.data?.job,items=query.data?.items??[];
  const done=items.filter(i=>i.status==='done').length,errors=items.filter(i=>i.status==='error').length;
  const pending=items.filter(i=>i.status==='pending'||i.status==='processing').length;
  const restored=items.filter(i=>i.status==='restored').length;
  const percent=items.length?Math.round((done+errors+restored)/items.length*100):0;
  const preview=items.find(i=>i.id===selected)??items.find(i=>i.optimized_url)??items[0];
  const blocked=running||mutation.isPending;
  const productLabel=(id:string)=>{const product=products.find(p=>p.id===id);return product?`${product.code} · ${product.name}`:id;};
  return <section className="space-y-3 rounded-xl border bg-card p-3 text-card-foreground sm:p-4" aria-label="Otimização das fotografias">
    <div><h3 className="text-base font-bold">Otimização das fotografias</h3><p className="mt-1 text-xs text-muted-foreground">1600 × 1600 px · upscale 2× · WebP 95% · fundo branco · produto centrado · originais preservados</p></div>
    <p className="text-xs text-muted-foreground">Sem APIs pagas. Mantenha esta página aberta enquanto processa; ao fechar, a fila fica guardada e pode ser retomada. Se o fundo não puder ser identificado com segurança, a imagem inteira é preservada e a optimização continua. Uma falha individual não interrompe os restantes produtos.</p>
    {mutation.isError&&<p role="alert">{mutation.error.message}</p>}
    {query.isPending&&<p role="status">A carregar a fila…</p>}
    {query.isError&&<div role="alert">Não foi possível carregar a fila. <Button variant="outline" onClick={()=>void query.refetch()}>Tentar novamente</Button></div>}
    <div className="flex flex-wrap gap-1.5">
      <Button size="sm" disabled={blocked||query.isPending||query.isError||job?.status==='running'||job?.status==='paused'} onClick={()=>mutation.mutate('pilot')}>Testar 10 produtos</Button>
      <Button size="sm" disabled={blocked||!query.data?.approved||job?.status==='running'||job?.status==='paused'} onClick={()=>mutation.mutate('all')}>Otimizar todas as imagens</Button>
      {job&&job.status!=='restored'&&<>
        {(job.status==='running'||job.status==='paused')&&<Button size="sm" variant="outline" disabled={blocked} onClick={()=>mutation.mutate('resume')}>Retomar fila</Button>}
        {(running||job.status==='running')&&<Button variant="outline" disabled={mutation.isPending} onClick={()=>mutation.mutate('pause')}>Pausar</Button>}
        {errors>0&&<Button variant="outline" disabled={blocked||job.status==='running'||job.status==='paused'} onClick={()=>mutation.mutate('retry')}>Repetir imagens com erros</Button>}
        {job.mode==='pilot'&&done===10&&job.status==='done'&&!job.approved&&<Button size="sm" disabled={blocked} onClick={()=>mutation.mutate('approve')}>Aprovar teste de 10 imagens</Button>}
        <Button variant="outline" disabled={blocked||job.status==='running'||items.some(i=>i.status==='processing'&&i.lease_until&&new Date(i.lease_until)>new Date())} onClick={()=>setConfirmRestore(true)}>Restaurar imagens originais</Button>
      </>}
    </div>
    {!query.data?.approved&&<p className="text-[11px] text-muted-foreground">O catálogo completo só fica disponível após concluir 10 imagens e aprovar a comparação antes/depois.</p>}
    {job&&<>
      <div className="flex flex-wrap justify-between gap-2 text-sm"><strong>{job.mode==='pilot'?'Teste de 10 produtos':'Catálogo completo'}</strong><span role="status">{running?'A processar':job.status==='paused'?'Em pausa':job.status==='done'?'Concluído':job.status==='restored'?'Originais restaurados':'Fila guardada — clique em Retomar fila'} · {percent}%</span></div>
      <progress aria-label="Progresso da otimização" max={100} value={percent} className="h-3 w-full accent-primary"/>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{[['Processadas',done],['Pendentes',pending],['Com erros',errors],['Restauradas',restored]].map(([label,count])=><div key={label} className="rounded-lg border bg-muted p-2"><p className="text-[11px] text-muted-foreground">{label}</p><strong className="text-lg tabular-nums">{count}</strong></div>)}</div>
      {preview&&<div className="mx-auto max-w-lg space-y-2"><label className="block text-xs font-medium">Comparar fotografia<select aria-label="Comparar fotografia" className="mt-1 w-full rounded-lg border bg-card px-3 py-2" value={preview.id} onChange={e=>setSelected(e.target.value)}>{items.map((i,index)=><option key={i.id} value={i.id}>{index+1}. {productLabel(i.product_id)} · {i.status==='done'?'Processada':i.status==='error'?'Erro':i.status==='restored'?'Restaurada':'Pendente'}</option>)}</select></label>
        <div className="grid grid-cols-2 gap-2">{[['Antes',preview.original_url],['Depois',preview.optimized_url]].map(([label,url])=><figure key={label} className="min-w-0"><div className="product-photo aspect-square max-h-44 overflow-hidden rounded-lg border p-1.5">{url?<img loading="lazy" width={800} height={800} src={url} alt={`${label} da otimização`} className="h-full w-full object-contain"/>:<div className="flex h-full items-center justify-center text-sm text-muted-foreground">Ainda sem imagem</div>}</div><figcaption className="mt-1 text-center text-xs font-medium">{label}</figcaption></figure>)}</div></div>}
      {errors>0&&<details className="rounded-lg border p-3"><summary className="cursor-pointer text-sm font-semibold">Ver erros ({errors})</summary><ul className="mt-2 space-y-2 text-sm">{items.filter(i=>i.status==='error').map(i=><li key={i.id}><strong>{productLabel(i.product_id)}</strong>: {i.error??'Falha ao processar.'}</li>)}</ul></details>}
    </>}
    {confirmRestore&&<div role="alertdialog" aria-label="Confirmar restauração" className="space-y-3 rounded-lg border bg-muted p-4"><p className="text-sm">Restaurar as fotografias deste trabalho? Fotografias alteradas depois serão mantidas. Os originais e as cópias otimizadas não serão apagados.</p><div className="flex gap-2"><Button disabled={blocked} onClick={()=>mutation.mutate('restore')}>Confirmar restauração</Button><Button variant="outline" onClick={()=>setConfirmRestore(false)}>Cancelar</Button></div></div>}
  </section>;
}
