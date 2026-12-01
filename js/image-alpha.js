// One alpha upload per drawn texture, shared by roof bounds and pointer picking.
export class ImageAlphaCache{
 constructor(){this.images=new WeakMap();this.frames=new WeakMap();}
 read(image){
  if(!image)return null;if(this.images.has(image))return this.images.get(image);
  const width=image.naturalWidth||image.width,height=image.naturalHeight||image.height;if(!width||!height)return null;
  try{let rgba=image.data;if(!rgba){const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const c=canvas.getContext('2d',{willReadFrequently:true});c.drawImage(image,0,0);rgba=c.getImageData(0,0,width,height).data;}
   const alpha=new Uint8Array(width*height);for(let i=0;i<alpha.length;i++)alpha[i]=rgba[i*4+3];const result={width,height,alpha};this.images.set(image,result);return result;
  }catch{return null;}
 }
 bounds(image,f){
  const data=this.read(image);if(!data)return null;let frames=this.frames.get(image);if(!frames)this.frames.set(image,frames=new Map());const key=[f.x,f.y,f.w,f.h].join(':');if(frames.has(key))return frames.get(key);
  let x0=Infinity,y0=Infinity,x1=-1,y1=-1;for(let y=Math.max(0,Math.floor(f.y));y<Math.min(data.height,f.y+f.h);y++)for(let x=Math.max(0,Math.floor(f.x));x<Math.min(data.width,f.x+f.w);x++)if(data.alpha[y*data.width+x]>24){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
  const result=x1<0?null:{x:x0-f.x,y:y0-f.y,w:x1-x0+1,h:y1-y0+1};frames.set(key,result);return result;
 }
 hit(layer,x,y){
  if(layer.alpha<=.02||x<layer.x||x>=layer.x+layer.width||y<layer.y||y>=layer.y+layer.height)return false;
  if(layer.clipTop!==undefined&&y<layer.clipTop)return false;const data=this.read(layer.image);if(!data)return null;
  let u=(x-layer.x)/layer.width;if(layer.flip)u=1-u;
  const sx=Math.min(data.width-1,Math.max(0,Math.floor(layer.frame.x+u*layer.frame.w))),sy=Math.min(data.height-1,Math.max(0,Math.floor(layer.frame.y+(y-layer.y)/layer.height*layer.frame.h)));
  return data.alpha[sy*data.width+sx]*layer.alpha>24;
 }
}
