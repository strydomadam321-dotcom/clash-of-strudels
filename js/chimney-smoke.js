export const CHIMNEY_SMOKE_FILE='elixir-chimney-smoke.png';
export const CHIMNEY_SMOKE_SECONDS=3.8;
export const CHIMNEY_SMOKE_FRAMES=[{"x":184,"y":210,"w":79,"h":137,"anchorX":34,"anchorY":137},{"x":616,"y":168,"w":102,"h":178,"anchorX":46,"anchorY":178},{"x":1050,"y":121,"w":120,"h":225,"anchorX":54,"anchorY":225},{"x":1486,"y":86,"w":144,"h":260,"anchorX":62,"anchorY":260},{"x":154,"y":529,"w":156,"h":266,"anchorX":64,"anchorY":266},{"x":606,"y":558,"w":138,"h":236,"anchorX":56,"anchorY":236},{"x":1062,"y":615,"w":91,"h":180,"anchorX":42.5,"anchorY":180},{"x":1517,"y":644,"w":78,"h":151,"anchorX":31,"anchorY":151}];
const maxHeight=Math.max(...CHIMNEY_SMOKE_FRAMES.map(f=>f.h));
export function smokeFrameMix(time,phase=0){
 const pos=((Number.isFinite(time)?time:0)/CHIMNEY_SMOKE_SECONDS+phase)%1;
 const cursor=((pos+1)%1)*8,frame=Math.floor(cursor),t=cursor-frame;
 return{frame,next:(frame+1)%8,mix:t*t*(3-2*t)};
}
const phaseFor=b=>{let n=0;for(const c of String(b?.id??'elixir'))n=(n*31+c.charCodeAt(0))>>>0;return(n%997)/997;};
export class ChimneySmoke{
 constructor(){
  this.ready=false;this.image=new Image();this.texture=null;
  this.image.onload=()=>{try{
   const canvas=document.createElement('canvas');canvas.width=this.image.naturalWidth;canvas.height=this.image.naturalHeight;
   if(canvas.width!==1774||canvas.height!==887)throw new Error('Unexpected chimney sprite dimensions');
   const c=canvas.getContext('2d',{willReadFrequently:true});c.drawImage(this.image,0,0);
   const d=c.getImageData(0,0,canvas.width,canvas.height);
   // These are vapor gradients: preserve alpha3..255, never threshold at190.
   for(let i=3;i<d.data.length;i+=4)if(d.data[i]<=2)d.data[i]=0;
   c.putImageData(d,0,0);this.texture=canvas;this.ready=true;
  }catch{this.ready=false;this.texture=null;}};
  this.image.onerror=()=>{this.ready=false;this.texture=null;};this.image.src='./assets/'+CHIMNEY_SMOKE_FILE;
 }
 draw(world,b,p,w){
  if(!this.ready||!this.texture)return false;
  if(b?.ruined||b?.hp<=0||!Number.isFinite(w)||w<=0)return true;
  const c=world.ctx,s=world.zoom*(world.base/35),height=Math.min(w*.36,40*s),k=height/maxHeight;
  const x=p.x-.12*w,y=p.y-.71*w,{frame,next,mix}=smokeFrameMix(world.time,phaseFor(b));
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  for(const[index,weight]of [[frame,1-mix],[next,mix]]){
   if(weight<=0)continue;const f=CHIMNEY_SMOKE_FRAMES[index];c.save();c.globalAlpha*=.4*weight;
   c.drawImage(this.texture,f.x,f.y,f.w,f.h,x-f.anchorX*k,y-f.anchorY*k,f.w*k,f.h*k);c.restore();
  }
  c.restore();return true;
 }
}

