// Cosmetic destruction only: gameplay damage, the 100 HP floor and pause remain
// owned by Game. The short timeline advances even while the loot decision waits.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=(a,b=1)=>{const n=Math.sin(a*127.1+b*311.7)*43758.5453;return n-Math.floor(n);};
export const COLLAPSE_SECONDS=.9;
export function rubbleOpacity(age){return 1-clamp((age-2.1)/1.3,0,1);}
export function rubbleMaterial(b){
  if(b.type==='elixir')return 3;
  if(b.type==='cannon')return 2;
  if(['archertower','barracks','archerlodge','gianthall','cottage','builderhut'].includes(b.type)||b.type==='wall'&&(b.level||1)===1)return 1;
  return 0;
}
export function collapsePose(age){
  const t=clamp(age/COLLAPSE_SECONDS,0,1),ease=t*t*(3-2*t);
  return{oldAlpha:1-ease,newAlpha:ease,sink:9*ease,shake:Math.sin(age*74)*(1-t)*3,settled:t===1};
}
export function advanceFragments(fragments,dt){
  for(const f of fragments){
    f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;f.vz-=330*dt;f.angle+=f.spin*dt;
    if(f.z<0){f.z=0;if(Math.abs(f.vz)>24&&f.bounces<2){f.vz=-f.vz*.24;f.bounces++;}else{f.vz=0;f.spin*=Math.exp(-dt*18);}f.vx*=Math.exp(-dt*14);f.vy*=Math.exp(-dt*14);}
  }
}

export function trimDestructionFrame(data,width,x,y,w,h){
  let left=x+w,top=y+h,right=x,bottom=y;
  for(let yy=y;yy<y+h;yy+=2)for(let xx=x;xx<x+w;xx+=2)if(data[(yy*width+xx)*4+3]>32){left=Math.min(left,xx);right=Math.max(right,xx);top=Math.min(top,yy);bottom=Math.max(bottom,yy);}
  if(right<=left)return{x,y,w,h,anchorX:w/2,anchorY:h*.75,groundWidth:w*.8};
  left=Math.max(x,left-3);right=Math.min(x+w,right+4);top=Math.max(y,top-3);bottom=Math.min(y+h,bottom+4);
  let rowWidth=0,rowY=bottom-(bottom-top)*.2,rowCenter=(left+right)/2;
  for(let yy=Math.floor(top+(bottom-top)*.6);yy<bottom;yy+=2){let a=right,b=left;for(let xx=left;xx<right;xx+=2)if(data[(yy*width+xx)*4+3]>80){a=Math.min(a,xx);b=Math.max(b,xx);}if(b-a>rowWidth){rowWidth=b-a;rowY=yy;rowCenter=(a+b)/2;}}
  return{x:left,y:top,w:right-left,h:bottom-top,anchorX:rowCenter-left,anchorY:rowY-top,groundWidth:Math.max(rowWidth,(right-left)*.8)};
}

export class DestructionVisuals{
  constructor(){
    this.records=new WeakMap();this.active=[];
    this.hall=new Image();this.hall.onload=()=>{this.hallFrame=this.frames(this.hall,1,1)[0];};this.hall.src='./assets/townhall-broken.png';
    this.rubble=new Image();this.rubble.onload=()=>{this.rubbleFrames=this.frames(this.rubble,2,2);};this.rubble.src='./assets/ruins-atlas.png';
  }
  frames(image,cols,rows){
    const canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
    const c=canvas.getContext('2d',{willReadFrequently:true});c.drawImage(image,0,0);const data=c.getImageData(0,0,canvas.width,canvas.height).data;
    const frames=[];for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const left=Math.floor(x*canvas.width/cols),top=Math.floor(y*canvas.height/rows),right=Math.floor((x+1)*canvas.width/cols),bottom=Math.floor((y+1)*canvas.height/rows);frames.push(trimDestructionFrame(data,canvas.width,left,top,right-left,bottom-top));}
    if(cols===2){this.patches=frames.map(f=>{const patches=[];for(let i=0;i<100&&patches.length<16;i++){const size=28+Math.floor(hash(i,7)*22),x=Math.floor(f.x+hash(i,2)*Math.max(1,f.w-size)),y=Math.floor(f.y+hash(i,3)*Math.max(1,f.h-size));if(data[((y+Math.floor(size/2))*canvas.width+x+Math.floor(size/2))*4+3]>180)patches.push({x,y,w:size,h:size});}return patches;});}
    return frames;
  }
  reset(){this.records=new WeakMap();this.active=[];}
  clear(b){const r=this.records.get(b);if(r)this.active=this.active.filter(v=>v!==r);this.records.delete(b);}
  start(b,battle=false,hall=false){
    if(this.records.has(b))return this.records.get(b);
    const seed=[...String(b.id||b.type)].reduce((n,c)=>n+c.charCodeAt(0),0),size=b.type==='townhall'?3:b.type==='wall'?1:2;
    const r={building:b,battle,hall,age:0,seed,size,material:rubbleMaterial(b),fragments:[]};
    for(let i=0;i<(hall?25:18);i++){const a=hash(i,seed)*Math.PI*2;r.fragments.push({x:(hash(i,seed+1)-.5)*size*.55,y:(hash(i,seed+2)-.5)*size*.55,z:12+hash(i,seed+3)*(hall?95:55),vx:Math.cos(a)*(.3+hash(i,seed+4)*.8),vy:Math.sin(a)*(.3+hash(i,seed+5)*.8),vz:40+hash(i,seed+6)*90,angle:hash(i,seed+7)*6.28,spin:(hash(i,seed+8)-.5)*9,bounces:0,patch:i,scale:6+hash(i,seed+9)*8});}
    this.records.set(b,r);this.active.push(r);return r;
  }
  update(dt){for(const r of this.active){r.age+=dt;advanceFragments(r.fragments,dt);}this.active=this.active.filter(r=>r.age<3.6);}
  frame(world,b,p,image,f,alpha=1){
    if(!f||alpha<=0)return false;
    const size=b.type==='townhall'?3:b.type==='wall'?1:2,k=2*size*world.base*world.zoom*.94/f.groundWidth,c=world.ctx;
    c.save();c.globalAlpha*=alpha;c.drawImage(image,f.x,f.y,f.w,f.h,p.x-f.anchorX*k,p.y-f.anchorY*k,f.w*k,f.h*k);c.restore();return true;
  }
  drawHall(world,b,p){const r=this.records.get(b),pose=collapsePose(r?.age??10);const art=world.structureArt?.townHall?.brokenAsset();return this.frame(world,b,p,art?.image||this.hall,art?.frame||this.hallFrame,pose.newAlpha);}
  drawRubble(world,b,p){const r=this.records.get(b),f=this.rubbleFrames?.[rubbleMaterial(b)],age=r?.age??10,pose=collapsePose(age);if(!f)return false;this.frame(world,b,p,this.rubble,f,pose.newAlpha*rubbleOpacity(age));return true;}
  drawEffects(world,b,p){
    const r=this.records.get(b);if(!r||r.age>=2.5)return;
    const c=world.ctx,s=world.zoom*(world.base/35),fade=clamp((2.5-r.age)/.65,0,1),patches=this.patches?.[r.material]||[];
    for(const f of r.fragments){const pos=world.point((r.battle?b.x*16:b.x+r.size/2)+f.x,(r.battle?b.y*16:b.y+r.size/2)+f.y);c.save();c.globalAlpha=fade;c.translate(pos.x,pos.y-f.z*s);c.rotate(f.angle);const patch=patches[f.patch%patches.length];if(patch)c.drawImage(this.rubble,patch.x,patch.y,patch.w,patch.h,-f.scale*s/2,-f.scale*s/2,f.scale*s,f.scale*s);else{c.fillStyle='#a99b83';c.fillRect(-3*s,-2*s,6*s,4*s);}c.restore();}
    // A finite expanding ground cloud, with smaller delayed puffs. Never loop the
    // collapse or emit debris again merely because a ruined building is visible.
    for(let i=0;i<9;i++){const age=r.age-i*.035;if(age<0)continue;const t=clamp(age/1.7,0,1),a=hash(i,r.seed+10)*Math.PI*2,reach=(8+t*35)*s,x=p.x+Math.cos(a)*reach,y=p.y+Math.sin(a)*reach*.36-age*6*s,rx=(7+t*20)*s,ry=rx*.48;c.save();c.globalAlpha=(1-t)*.18*fade;c.translate(x,y);c.scale(1,ry/rx);const g=c.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,'#d4c9ad');g.addColorStop(1,'rgba(188,176,148,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,rx,0,Math.PI*2);c.fill();c.restore();}
  }
}
