import {prepareGroundTexture} from './ground-blend.js';
import {trimDestructionFrame} from './destruction.js';
const clamp=v=>Math.max(0,Math.min(1,v));
export const HALF_DAMAGE_SECONDS=.6;
// Every new building type must have an explicit damaged-art mapping. The asset
// regression checks this against BUILDINGS, so additions cannot silently omit it.
export const HALF_DAMAGE_ART={townhall:['core',0],goldmine:['core',1],elixir:['core',2],barracks:['core',3],cannon:['core',4],archertower:['core',5],storage:['core',6],wall:['walls',0],cottage:['homes',0],builderhut:['homes',1],archerlodge:['archer',1],gianthall:['giant',1]};
export function isHalfDamaged(ratio){return ratio>0&&ratio<=.5;}
export class HalfDamageVisuals{
  constructor(){
    this.records=new WeakMap();this.active=[];this.atlases={};
    for(const [key,file,cols,rows]of [['core','buildings-half-damaged.png',4,2],['homes','homes-half-damaged.png',2,1],['walls','walls-half-damaged.png',4,2]]){
      const image=new Image();this.atlases[key]={image,frames:null};image.onload=()=>{const atlas=this.atlases[key];atlas.frames=this.prepare(image,cols,rows);if(key!=='walls')atlas.texture=prepareGroundTexture(image,atlas.frames);};image.src='./assets/'+file;
    }
  }
  prepare(image,cols,rows){const canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;const c=canvas.getContext('2d',{willReadFrequently:true});c.drawImage(image,0,0);const pixels=c.getImageData(0,0,canvas.width,canvas.height).data,frames=[];for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const left=Math.floor(x*canvas.width/cols),top=Math.floor(y*canvas.height/rows),right=Math.floor((x+1)*canvas.width/cols),bottom=Math.floor((y+1)*canvas.height/rows);frames.push(trimDestructionFrame(pixels,canvas.width,left,top,right-left,bottom-top));}return frames;}
  reset(){this.records=new WeakMap();this.active=[];}
  observe(b,ratio,animate=false){
    const target=isHalfDamaged(ratio)&&!b.ruined?1:0;let r=this.records.get(b),entered=false;
    if(!r){r={value:animate?0:target,from:animate?0:target,target:animate?0:target,age:HALF_DAMAGE_SECONDS};this.records.set(b,r);}
    if(r.target!==target){entered=!!target;r.from=r.value;r.target=target;r.age=animate?0:HALF_DAMAGE_SECONDS;if(!animate)r.value=target;if(!this.active.includes(r))this.active.push(r);}
    return{record:r,entered};
  }
  update(dt){for(const r of this.active){r.age+=dt;const t=clamp(r.age/HALF_DAMAGE_SECONDS),e=t*t*(3-2*t);r.value=r.from+(r.target-r.from)*e;}this.active=this.active.filter(r=>r.age<HALF_DAMAGE_SECONDS);}
  asset(b){const custom=this.structureArt?.asset(b,true);if(custom)return custom;const map=['archerlodge','gianthall'].includes(b.type)?['core',3]:HALF_DAMAGE_ART[b.type];if(!map)return null;const atlas=this.atlases[map[0]],index=b.type==='wall'?Math.max(0,Math.min(3,(b.level||1)-1))+(b.gate?4:0):map[1];return atlas.frames?.[index]?{image:atlas.texture||atlas.image,frame:atlas.frames[index]}:null;}
  pose(b,ratio){const r=this.observe(b,ratio).record;return{alpha:r.value,shake:r.target&&r.age<HALF_DAMAGE_SECONDS?Math.sin(r.age*62)*(1-clamp(r.age/HALF_DAMAGE_SECONDS))*2.4:0};}
  drawBuilding(world,b,p,ratio,healthy,opacity=1){
    const art=this.asset(b),pose=this.pose(b,ratio);if(!art||pose.alpha<=0)return false;
    const c=world.ctx,f=art.frame,size=b.type==='townhall'?3:2,k=2*size*world.base*world.zoom*.94/f.groundWidth;
    c.save();c.globalAlpha*=opacity;c.translate(pose.shake*world.zoom,0);if(pose.alpha<1)healthy(1-pose.alpha);c.globalAlpha*=pose.alpha;if(b.type==='gianthall'&&!this.structureArt?.giant?.ready)c.filter='hue-rotate(-18deg) saturate(.9) brightness(.9)';c.drawImage(art.image,f.x,f.y,f.w,f.h,p.x-f.anchorX*k,p.y-f.anchorY*k*(f.heightScale||1),f.w*k,f.h*k*(f.heightScale||1));c.restore();return true;
  }
  drawSnapshot(world,b,p,opacity=1){const art=this.asset(b);if(!art||b.type==='wall')return false;const c=world.ctx,f=art.frame,size=b.type==='townhall'?3:2,k=2*size*world.base*world.zoom*.94/f.groundWidth;c.save();c.globalAlpha*=opacity;if(b.type==='gianthall'&&!this.structureArt?.giant?.ready)c.filter='hue-rotate(-18deg) saturate(.9) brightness(.9)';c.drawImage(art.image,f.x,f.y,f.w,f.h,p.x-f.anchorX*k,p.y-f.anchorY*k*(f.heightScale||1),f.w*k,f.h*k*(f.heightScale||1));c.restore();return true;}
  drawWallCenter(world,b,p,ratio,height,healthy,axisX=true){
    const art=this.asset(b),pose=this.pose(b,ratio);if(!art||pose.alpha<=0)return false;
    const c=world.ctx,f=art.frame,width=world.base*world.zoom*(b.gate?1.15:.6+(b.level||1)*.09),k=Math.min(width/f.w,height*1.12/f.h);
    c.save();c.translate(pose.shake*world.zoom,0);if(pose.alpha<1){c.save();c.globalAlpha*=1-pose.alpha;healthy();c.restore();}c.globalAlpha*=pose.alpha;c.translate(p.x,p.y);if(b.gate&&!axisX)c.scale(-1,1);c.drawImage(art.image,f.x,f.y,f.w,f.h,-f.anchorX*k,-f.anchorY*k,f.w*k,f.h*k);c.restore();return true;
  }
}
