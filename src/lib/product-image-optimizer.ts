/** Deterministic processing only: no AI, text reconstruction, or package recolouring. */
export const IMAGE_SIZE = 1600;
export const IMAGE_FILL = 0.85;
export const WEBP_QUALITY = 0.95;
export type Crop = { x: number; y: number; width: number; height: number };
export function fitProduct(crop: Crop) {
  const scale = IMAGE_SIZE * IMAGE_FILL / Math.max(crop.width, crop.height);
  const width = crop.width * scale, height = crop.height * scale;
  return { x: (IMAGE_SIZE - width) / 2, y: (IMAGE_SIZE - height) / 2, width, height };
}

/** Only perimeter-connected, almost identical background pixels are removed. */
export function inspectBackground(pixels: Uint8ClampedArray, width: number, height: number) {
  if (width < 2 || height < 2 || pixels.length !== width * height * 4) throw new Error('Imagem inválida.');
  const samples: number[] = [];
  for (let x = 0; x < width; x += Math.max(1, Math.floor(width / 32))) samples.push(x, (height - 1) * width + x);
  for (let y = 0; y < height; y += Math.max(1, Math.floor(height / 32))) samples.push(y * width, y * width + width - 1);
  const median = (channel: number) => {
    const values = samples.map(i => pixels[i * 4 + channel] ?? 255).sort((a,b) => a-b);
    return values[Math.floor(values.length / 2)] ?? 255;
  };
  const background = [median(0), median(1), median(2)];
  const matches = (i: number) => (pixels[i * 4 + 3] ?? 0) < 12 || background.every((c,k) => Math.abs((pixels[i * 4 + k] ?? 0) - c) <= 10);
  if (samples.filter(matches).length / samples.length < 0.90) {
    throw new Error('Fundo não uniforme: requer revisão para preservar a embalagem.');
  }
  const mask = new Uint8Array(width * height), stack = new Int32Array(width * height);
  let count = 0;
  const push = (i: number) => { if (!mask[i] && matches(i)) { mask[i] = 1; stack[count++] = i; } };
  for (let x=0;x<width;x++) { push(x); push((height-1)*width+x); }
  for (let y=0;y<height;y++) { push(y*width); push(y*width+width-1); }
  while (count) {
    const i = stack[--count]; if (i === undefined) continue;
    const x=i%width,y=Math.floor(i/width);
    if(x>0) push(i-1); if(x+1<width) push(i+1); if(y>0) push(i-width); if(y+1<height) push(i+width);
  }
  let left=width,top=height,right=-1,bottom=-1;
  for(let i=0;i<mask.length;i++) if(!mask[i] && (pixels[i*4+3]??0)>12) {
    const x=i%width,y=Math.floor(i/width); left=Math.min(left,x); right=Math.max(right,x); top=Math.min(top,y); bottom=Math.max(bottom,y);
  }
  if(right<left || bottom<top) throw new Error('Não foi possível identificar o produto com segurança.');
  // Conservative safety margin protects fine white outlines and isolated text.
  const pad=Math.max(2,Math.ceil(Math.max(width,height)*0.015));
  left=Math.max(0,left-pad); top=Math.max(0,top-pad); right=Math.min(width-1,right+pad); bottom=Math.min(height-1,bottom+pad);
  return { mask, crop: { x:left,y:top,width:right-left+1,height:bottom-top+1 } };
}
export function enhanceModerately(pixels: Uint8ClampedArray, width: number, height: number) {
  const source = new Uint8ClampedArray(pixels);
  for(let y=1;y<height-1;y++) for(let x=1;x<width-1;x++) {
    const i=(y*width+x)*4;
    // Keep pure white background unchanged; don't sharpen it into a halo.
    if((source[i]??0)>=250 && (source[i+1]??0)>=250 && (source[i+2]??0)>=250) continue;
    for(let c=0;c<3;c++) {
      const original=source[i+c]??0;
      const neighbours=((source[i-4+c]??original)+(source[i+4+c]??original)+(source[i-width*4+c]??original)+(source[i+width*4+c]??original))/4;
      pixels[i+c]=Math.max(0,Math.min(255,Math.round((original+0.10*(original-neighbours)-128)*1.015+128)));
    }
  }
}
export async function optimizeProductImage(url: string): Promise<Blob> {
  const response=await fetch(url,{signal:AbortSignal.timeout(30000)});
  if(!response.ok) throw new Error('Não foi possível obter a fotografia original.');
  const blob=await response.blob();
  if(blob.size>20*1024*1024) throw new Error('Imagem acima do limite de 20 MB.');
  const bitmap=await createImageBitmap(blob);
  try {
    const {width,height}=bitmap;
    if(width*height>24_000_000 || Math.max(width,height)>8192) throw new Error('Imagem demasiado grande para processar com segurança neste navegador.');
    const source=document.createElement('canvas'); source.width=width; source.height=height;
    const ctx=source.getContext('2d',{willReadFrequently:true}); if(!ctx) throw new Error('Canvas indisponível.');
    ctx.drawImage(bitmap,0,0);
    const data=ctx.getImageData(0,0,width,height);
    // Se o fundo for ambíguo, não bloquear a fila: preservar a imagem inteira
    // evita remover detalhes da embalagem e permite continuar a optimização.
    let crop: Crop;
    try {
      const inspected=inspectBackground(data.data,width,height);
      crop=inspected.crop;
      for(let i=0;i<inspected.mask.length;i++) if(inspected.mask[i]) { data.data[i*4]=255;data.data[i*4+1]=255;data.data[i*4+2]=255;data.data[i*4+3]=255; }
    } catch {
      crop={x:0,y:0,width,height};
    }
    ctx.putImageData(data,0,0);
    const canvas=document.createElement('canvas'); canvas.width=IMAGE_SIZE; canvas.height=IMAGE_SIZE;
    const out=canvas.getContext('2d',{willReadFrequently:true}); if(!out) throw new Error('Canvas indisponível.');
    out.fillStyle='#ffffff'; out.fillRect(0,0,IMAGE_SIZE,IMAGE_SIZE); out.imageSmoothingEnabled=true;out.imageSmoothingQuality='high';
    const fit=fitProduct(crop);
    out.drawImage(source,crop.x,crop.y,crop.width,crop.height,fit.x,fit.y,fit.width,fit.height);
    const output=out.getImageData(0,0,IMAGE_SIZE,IMAGE_SIZE);enhanceModerately(output.data,IMAGE_SIZE,IMAGE_SIZE);out.putImageData(output,0,0);
    const webp=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/webp',WEBP_QUALITY));
    if(!webp || webp.type!=='image/webp') throw new Error('Este navegador não suporta exportação WebP.');
    return webp;
  } finally { bitmap.close(); }
}
