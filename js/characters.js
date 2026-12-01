// Authored walk cycles: eight poses in each of two isometric directions.
// Left-facing directions mirror the matching right-facing cycle.
export class CharacterSprites {
  constructor() {
    this.sheets=['mason','forager','artisan','farmer','weaver','courier'].map(name=>{
      const sheet={name,ready:false,image:new Image(),frames:[]};
      sheet.image.onload=()=>{this.prepare(sheet);sheet.ready=true;};
      sheet.image.src=`./assets/characters/${name}.png`;
      return sheet;
    });
    this.idleSheet={name:'idle',ready:false,image:new Image(),frames:[]};
    this.idleSheet.image.onload=()=>{this.prepare(this.idleSheet,6,2);this.idleSheet.ready=true;};
    this.idleSheet.image.src='./assets/characters/idle.png';
  }
  prepare(sheet,columns=4,rows=4) {
    const image=sheet.image,canvas=document.createElement('canvas');
    canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
    const c=canvas.getContext('2d',{willReadFrequently:true});c.drawImage(image,0,0);
    const data=c.getImageData(0,0,canvas.width,canvas.height),pixels=data.data;
    // Decode the generator's pale residual matte at texture-upload time.
    // Opaque character paint is preserved; the empty sheet must not draw tiles.
    for(let i=0;i<pixels.length;i+=4){
      const lo=Math.min(pixels[i],pixels[i+1],pixels[i+2]),hi=Math.max(pixels[i],pixels[i+1],pixels[i+2]);
      if(pixels[i+3]<200||(lo>222&&hi-lo<19))pixels[i+3]=0;
      else pixels[i+3]=Math.min(255,(pixels[i+3]-200)*255/50);
    }
    c.putImageData(data,0,0);sheet.texture=canvas;
    const cellW=canvas.width/columns,cellH=canvas.height/rows;
    for(let i=0;i<columns*rows;i++) {
      const left=Math.ceil(i%columns*cellW),top=Math.ceil(Math.floor(i/columns)*cellH);
      const right=Math.floor((i%columns+1)*cellW),bottom=Math.floor((Math.floor(i/columns)+1)*cellH);
      let x0=right,y0=bottom,x1=left,y1=top;
      for(let y=top;y<bottom;y++)for(let x=left;x<right;x++) {
        if(pixels[(y*canvas.width+x)*4+3]>90){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
      }
      if(x1<=x0||y1<=y0){sheet.frames.push(null);continue;}
      // Anchor to the torso rather than an outstretched arm or raised boot.
      let sum=0,count=0;
      for(let y=Math.round(y0+(y1-y0)*.42);y<y0+(y1-y0)*.66;y++)for(let x=x0;x<=x1;x++) {
        if(pixels[(y*canvas.width+x)*4+3]>160){sum+=x;count++;}
      }
      sheet.frames.push({x:x0,y:y0,w:x1-x0+1,h:y1-y0+1,anchor:count?sum/count:(x0+x1)/2,ground:y1+1});
    }
    const heights=sheet.frames.filter(Boolean).map(f=>f.h).sort((a,b)=>a-b);
    sheet.height=heights[Math.floor(heights.length/2)]||cellH*.8;
  }
  draw(world,u,x,y,scale) {
    const variant=u.working?0:(u.spriteVariant??u.role??0)%this.sheets.length;
    let sheet=this.sheets[variant];
    if(!sheet?.ready)return false;
    const speed=Math.hypot(u.vx||0,u.vy||0),moving=(u.moving??speed>.035)&&!u.working;
    const cycle=moving?Math.floor((u.travel??(u.phase||0)/14)*12+(u.id||0))%8:1;
    let f=sheet.frames[(u.facing==='back'?8:0)+cycle];
    let sourceHeight=sheet.height;
    if(!moving&&this.idleSheet.ready){sheet=this.idleSheet;f=sheet.frames[(u.facing==='back'?6:0)+variant];sourceHeight=f?.h;}
    if(!f)return false;
    const c=world.ctx,k=[43,41,42,42,43,42][variant]*scale/sourceHeight;
    world.ellipse(x,y+1.4*scale,7.2*scale,2.7*scale,'rgba(20,35,25,.24)');
    c.save();c.translate(x,y);c.scale(u.face||1,1);
    // Idle breathing stays subtle; movement comes from the authored limb poses.
    const breath=moving?1:1+Math.sin(world.time*2.1+(u.id||0))*.004;
    c.scale(1,breath);world.rememberPerson?.(u,sheet.texture,f,x,y,k,k*breath,u.face||1);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    c.drawImage(sheet.texture,f.x,f.y,f.w,f.h,(f.x-f.anchor)*k,(f.y-f.ground)*k,f.w*k,f.h*k);
    c.restore();return true;
  }
}
