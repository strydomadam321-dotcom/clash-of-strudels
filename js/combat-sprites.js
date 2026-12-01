const KEYS=['warrior','archer','giant','goblin','bandit','skeleton','orc'];
const HEIGHT={warrior:49,archer:47,giant:68,goblin:42,bandit:49,skeleton:48,orc:60};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));

/** Four walk poses and four attack poses in each isometric facing. */
export class CombatSprites {
  constructor(){
    this.motion=new Map();this.sheets={};
    for(const key of KEYS){
      const sheet={key,image:new Image(),frames:[],ready:false};this.sheets[key]=sheet;
      sheet.image.onload=()=>{this.prepare(sheet);sheet.ready=sheet.frames.filter(Boolean).length===16;};
      sheet.image.src=`./assets/combat/${key}.png`;
    }
  }
  prepare(sheet){
    const canvas=document.createElement('canvas'),image=sheet.image;
    canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
    const c=canvas.getContext('2d',{willReadFrequently:true});c.drawImage(image,0,0);
    const data=c.getImageData(0,0,canvas.width,canvas.height),pixels=data.data;
    if(sheet.key==='archer'){
      // This sheet contains an almost-opaque pale matte. Remove only pale pixels
      // connected to the sheet border; enclosed highlights and character paint stay.
      const count=canvas.width*canvas.height,seen=new Uint8Array(count),queue=new Int32Array(count);
      let head=0,tail=0;
      const visit=n=>{
        if(seen[n])return;seen[n]=1;
        const i=n*4,lo=Math.min(pixels[i],pixels[i+1],pixels[i+2]),hi=Math.max(pixels[i],pixels[i+1],pixels[i+2]);
        if(pixels[i+3]<190||lo>205&&hi-lo<32){queue[tail++]=n;pixels[i+3]=0;}
      };
      for(let x=0;x<canvas.width;x++){visit(x);visit((canvas.height-1)*canvas.width+x);}
      for(let y=0;y<canvas.height;y++){visit(y*canvas.width);visit(y*canvas.width+canvas.width-1);}
      while(head<tail){const n=queue[head++],x=n%canvas.width,y=Math.floor(n/canvas.width);if(x)visit(n-1);if(x+1<canvas.width)visit(n+1);if(y)visit(n-canvas.width);if(y+1<canvas.height)visit(n+canvas.width);}
    }
    for(let i=0;i<pixels.length;i+=4){
      const lo=Math.min(pixels[i],pixels[i+1],pixels[i+2]),hi=Math.max(pixels[i],pixels[i+1],pixels[i+2]);
      // Keep opaque pale steel and skeleton bones, discard residual translucent matte.
      // Archer's purple/green costume has no white cloth: pale enclosed gaps
      // between arms/bow/legs are matte too, even when their alpha is opaque.
      if(pixels[i+3]<190||(sheet.key==='archer'&&lo>220&&hi-lo<28)||(lo>230&&hi-lo<16&&pixels[i+3]<245))pixels[i+3]=0;
      else pixels[i+3]=Math.min(255,(pixels[i+3]-190)*255/60);
    }
    c.putImageData(data,0,0);sheet.texture=canvas;
    const cw=canvas.width/4,ch=canvas.height/4;
    for(let n=0;n<16;n++){
      const left=Math.ceil(n%4*cw),right=Math.floor((n%4+1)*cw),top=Math.ceil(Math.floor(n/4)*ch),bottom=Math.floor((Math.floor(n/4)+1)*ch);
      let x0=right,x1=left,y0=bottom,y1=top;
      for(let y=top;y<bottom;y++)for(let x=left;x<right;x++)if(pixels[(y*canvas.width+x)*4+3]>120){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
      if(x1<=x0||y1<=y0){sheet.frames.push(null);continue;}
      // Estimate the body centre from the central torso so an extended weapon cannot drag it.
      let sum=0,count=0;
      const innerLeft=left+cw*.22,innerRight=right-cw*.22;
      for(let y=Math.floor(y0+(y1-y0)*.43);y<y0+(y1-y0)*.68;y++)for(let x=Math.max(x0,Math.ceil(innerLeft));x<Math.min(x1,innerRight);x++)if(pixels[(y*canvas.width+x)*4+3]>180){sum+=x;count++;}
      sheet.frames.push({x:x0,y:y0,w:x1-x0+1,h:y1-y0+1,anchor:count?sum/count:(x0+x1)/2,ground:y1+1});
    }
    const heights=sheet.frames.slice(0,8).filter(Boolean).map(f=>f.h).sort((a,b)=>a-b);
    sheet.height=heights[Math.floor(heights.length/2)]||ch*.8;
  }
  key(u,enemy){return enemy?(KEYS.includes(u.appearance)?u.appearance:'goblin'):(KEYS.includes(u.type)?u.type:'warrior');}
  state(world,u){
    let m=this.motion.get(u.id);
    const now=Number.isFinite(world.time)?world.time:0;
    if(!m){m={x:u.x,y:u.y,travel:0,face:1,back:false,lastHP:u.hp,lastAttack:0,attackStart:-10,lastTime:now-1/60,speed:0,vx:0,vy:0,moving:false,motionSince:now,walkFrame:0,walkProgress:0,lastStep:now};this.motion.set(u.id,m);}
    const dt=clamp(now-m.lastTime,1/240,.1),dx=u.x-m.x,dy=u.y-m.y,d=Math.hypot(dx,dy),elapsed=world.game.battle?.elapsed||0;
    m.travel+=d*16;m.x=u.x;m.y=u.y;
    m.lastTime=now;
    const response=1-Math.exp(-dt*12);
    m.speed+=(d*16/dt-m.speed)*response;m.vx+=(dx*16/dt-m.vx)*response;m.vy+=(dy*16/dt-m.vy)*response;
    // Actual displacement, rather than the simulation's intent flag, controls
    // walking. Different start/stop thresholds and a dwell prevent patrol flicker.
    const wantsMove=m.moving?m.speed>.035:m.speed>.085;
    if(wantsMove!==m.motionCandidate){m.motionCandidate=wantsMove;m.motionSince=now;}
    if(wantsMove!==m.moving&&now-m.motionSince>=(wantsMove?.08:.18)){m.moving=wantsMove;if(!m.moving)m.walkProgress=0;}
    if(m.moving){
      m.walkProgress=Math.min(1.25,m.walkProgress+d*16*5.2);
      if(m.walkProgress>=1&&now-m.lastStep>=.12){m.walkFrame=(m.walkFrame+1)%4;m.walkProgress-=1;m.lastStep=now;}
    }
    const attacking=(u.attackUntil||0)>elapsed;
    let fx=m.vx,fy=m.vy;
    if(attacking&&Number.isFinite(u.heading)){fx=Math.cos(u.heading);fy=Math.sin(u.heading);}
    else if(attacking&&u.target){const b=world.game.battle,target=[...(b.units||[]),...(b.defenders||[]),...(b.buildings||[])].find(t=>t.id===u.target);if(target){fx=target.x-u.x;fy=target.y-u.y;}}
    const facingThreshold=attacking?.12:.065;
    const face=Math.abs(fx-fy)>facingThreshold?(fx-fy>0?1:-1):m.face;
    const back=Math.abs(fx+fy)>facingThreshold?fx+fy<0:m.back;
    const direction=`${face}:${back}`;
    if(direction!==m.directionCandidate){m.directionCandidate=direction;m.directionSince=now;}
    if(now-m.directionSince>=(attacking?.07:.14)){m.face=face;m.back=back;}
    if((u.attackUntil||0)!==m.lastAttack&&attacking){m.lastAttack=u.attackUntil;m.attackStart=elapsed;}
    if(u.hp<m.lastHP)m.hitAt=world.time;m.lastHP=u.hp;
    m.attacking=!u.dead&&elapsed-m.attackStart<.36;
    return m;
  }
  pose(sheet,m,elapsed,preview=false){
    if(preview||!m.moving&&!m.attacking)return sheet.frames[(m.back?3:2)*4];
    const row=m.attacking&&!preview?(m.back?3:2):(m.back?1:0);
    const frame=m.attacking?clamp(Math.floor((elapsed-m.attackStart)/.09),0,3):(m.walkFrame??Math.floor(m.travel*5.2)%4);
    return sheet.frames[row*4+frame];
  }
  paint(world,sheet,f,x,y,size,face=1,options={}){
    if(!f)return;const c=world.ctx,k=size/sheet.height;
    c.save();c.translate(x,y);c.scale(face,1);c.globalAlpha*=options.alpha??1;
    if(options.death){c.rotate(options.death*1.25);c.scale(1,1-options.death*.45);}
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    if(options.tint)c.filter=options.tint;
    c.drawImage(sheet.texture,f.x,f.y,f.w,f.h,(f.x-f.anchor)*k,(f.y-f.ground)*k,f.w*k,f.h*k);
    c.restore();
  }
  draw(world,u,x,y,enemy=false){
    const key=this.key(u,enemy),sheet=this.sheets[key];if(!sheet?.ready)return false;
    const c=world.ctx,s=world.zoom*(world.base/35),elapsed=world.game.battle?.elapsed||0,m=this.state(world,u),height=HEIGHT[key]*s;
    const death=u.dead?clamp((elapsed-(u.diedAt??elapsed))/.65,0,1):0;
    if(!u.dead){
      world.ellipse(x+1*s,y+1.5*s,(key==='giant'||key==='orc'?12:9)*s,3.5*s,'rgba(17,29,24,.27)');
      c.save();c.strokeStyle=enemy?'#ed947e':'#a7dcf4';c.lineWidth=1.6*s;c.beginPath();c.ellipse(x,y+2*s,(key==='giant'||key==='orc'?15:11)*s,4.4*s,0,0,Math.PI*2);c.stroke();c.restore();
    }
    const f=this.pose(sheet,m,elapsed);if(!u.dead&&f)world.rememberPerson?.(u,sheet.texture,f,x,y,height/sheet.height,height/sheet.height,m.face);
    this.paint(world,sheet,f,x,y,height,m.face,{alpha:1-death,death,tint:enemy&&u.type==='slinger'&&key==='goblin'?'hue-rotate(26deg) saturate(.85)':null});
    if(!u.dead){
      const ratio=clamp(u.hp/(u.maxHp||u.hp||1),0,1),w=(key==='giant'||key==='orc'?28:24)*s;
      world.rounded(x-w/2,y-height-7*s,w,4*s,1.5*s,enemy?'#462e2a':'#1a3545');
      world.rounded(x-w/2+1*s,y-height-6*s,Math.max(0,(w-2*s)*ratio),2*s,1*s,enemy?'#e9977d':'#9bd6ee');
      if(m.hitAt&&world.time-m.hitAt<.12){c.save();c.globalAlpha=(1-(world.time-m.hitAt)/.12)*.18;world.ellipse(x,y-height*.55,10*s,height*.35,'#fff2ce');c.restore();}
      if(world.hover?.id===u.id)world.label(enemy?`ENEMY ${(u.displayName||key).toUpperCase()}`:`YOUR ${(u.type||'troop').toUpperCase()}`,x,y-height-18*s);
    }
    return true;
  }
  preview(world,type,x,y,valid=true){
    const sheet=this.sheets[type];if(!sheet?.ready)return false;
    const s=world.zoom*(world.base/35),height=HEIGHT[type]*s,c=world.ctx,r=(type==='giant'?20:16)*s;
    const accent=valid?'#b8e9ff':'#ffb39b';
    world.ellipse(x,y+2*s,r,r*.38,valid?'rgba(82,168,209,.28)':'rgba(180,72,54,.26)');
    c.save();c.strokeStyle=accent;c.lineWidth=2*s;c.setLineDash([5*s,3*s]);c.beginPath();c.ellipse(x,y+2*s,r,r*.38,0,0,Math.PI*2);c.stroke();c.restore();
    this.paint(world,sheet,this.pose(sheet,{back:false,attacking:false,moving:false},0,true),x,y,height,1,{alpha:valid?.87:.54,tint:valid?null:'saturate(.4)'});
    const title=valid?`DEPLOY ${type.toUpperCase()}`:'MOVE TO THE BLUE OUTER GRASS';
    const labelY=clamp(y-height-21*s,24,world.h-35),labelX=clamp(x,125,world.w-125);
    world.label(title,labelX,labelY);return true;
  }
}
