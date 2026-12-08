import { describe,it,expect } from 'vitest';
import { IMAGE_SIZE,IMAGE_FILL,WEBP_QUALITY,fitProduct,inspectBackground,enhanceModerately } from '@/lib/product-image-optimizer';
function pixels(width:number,height:number) {const data=new Uint8ClampedArray(width*height*4);data.fill(255);return data;}
function dot(data:Uint8ClampedArray,width:number,x:number,y:number,color:number[]) {for(let c=0;c<3;c++) data[(y*width+x)*4+c]=color[c]??0;}
describe('normalização conservadora de fotografias',()=>{
 it('usa 800 px e WebP qualidade 85%',()=>{expect(IMAGE_SIZE).toBe(800);expect(WEBP_QUALITY).toBe(.85);});
 it('centra o produto a 85% da dimensão útil sem distorção',()=>{const fit=fitProduct({x:10,y:20,width:100,height:200});expect(IMAGE_FILL).toBe(.85);expect(fit).toEqual({x:230,y:60,width:340,height:680});expect(fit.width/fit.height).toBe(.5);});
 it('remove margens uniformes mas conserva detalhes isolados e margem de segurança',()=>{const data=pixels(100,100);for(let y=30;y<70;y++) for(let x=40;x<60;x++) dot(data,100,x,y,[200,30,40]);dot(data,100,15,20,[100,100,100]);const {crop,mask}=inspectBackground(data,100,100);expect(crop).toEqual({x:13,y:18,width:49,height:54});expect(mask[0]).toBe(1);expect(mask[20*100+15]).toBe(0);expect(mask[50*100+50]).toBe(0);});
 it('não remove textos brancos dentro da embalagem',()=>{const data=pixels(30,30);for(let y=5;y<25;y++)for(let x=5;x<25;x++)dot(data,30,x,y,[200,30,40]);dot(data,30,15,15,[255,255,255]);expect(inspectBackground(data,30,30).mask[15*30+15]).toBe(0);});
 it('recusa fundos ambíguos em vez de cortar a embalagem',()=>{const data=pixels(30,30);for(let y=0;y<30;y++)for(let x=0;x<30;x++)dot(data,30,x,y,[(x+y)%2?50:200,100,100]);expect(()=>inspectBackground(data,30,30)).toThrow('Fundo não uniforme');});
 it('recusa imagem vazia',()=>{expect(()=>inspectBackground(pixels(20,20),20,20)).toThrow('identificar o produto');});
 it('preserva branco puro e aplica ajustes limitados',()=>{const data=pixels(10,10);dot(data,10,5,5,[100,110,120]);enhanceModerately(data,10,10);expect([...data.slice(0,4)]).toEqual([255,255,255,255]);expect(data[(5*10+5)*4]).toBeGreaterThan(80);expect(data[(5*10+5)*4]).toBeLessThan(101);});
});
