// Complete generated corner masonry + mounted archery mechanism; never a code-drawn weapon.
export const WALL_CORNER_FILE='wall-corner-crossbows.png';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function cornerAnimationFrame(age){if(!Number.isFinite(age)||age<0||age>=.34)return 0;return age<.08?1:age<.19?2:3;}
export class WallCornerArt{
 constructor({imageURL='./assets/'+WALL_CORNER_FILE}={}){this.ready=false;this.frames=[];this.texture=null;this.image=new Image();this.image.onload=()=>{try{this.prepare();this.ready=this.frames.length===8;}catch{this.ready=false;}};this.image.onerror=()=>{this.ready=false;};this.image.src=imageURL;}
 prepare(){const im=this.image,canvas=document.createElement('canvas');canvas.width=im.naturalWidth;canvas.height=im.naturalHeight;const c=canvas.getContext('2d',{willReadFrequently:true});c.drawImage(im,0,0);const data=c.getImageData(0,0,canvas.width,canvas.height),pixels=data.data;
  // Remove only the generated edge matte; preserve the original PNG unchanged on disk.
  for(let i=3;i<pixels.length;i+=4)if(pixels[i]<190)pixels[i]=0;c.putImageData(data,0,0);this.frames=[];
  for(let row=0;row<2;row++)for(let col=0;col<4;col++){const left=Math.floor(col*canvas.width/4),right=Math.floor((col+1)*canvas.width/4),top=Math.floor(row*canvas.height/2),bottom=Math.floor((row+1)*canvas.height/2);let x0=right,x1=left,y0=bottom,y1=top;
   for(let y=top;y<bottom;y++)for(let x=left;x<right;x++)if(pixels[(y*canvas.width+x)*4+3]>=190){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
   if(x1<=x0||y1<=y0)throw new Error('Empty corner cell');
   // Anchor the complete footing to the ground, not the bow to another pillar.
   let foot0=x1,foot1=x0;for(let y=Math.floor(y0+(y1-y0)*.8);y<=y1;y++)for(let x=x0;x<=x1;x++)if(pixels[(y*canvas.width+x)*4+3]>=190){foot0=Math.min(foot0,x);foot1=Math.max(foot1,x);}
   this.frames.push({x:x0,y:y0,w:x1-x0+1,h:y1-y0+1,anchorX:(foot0+foot1)/2-x0,anchorY:y1-y0-(foot1-foot0)*.25});
  }this.texture=canvas;
 }
 paint(world,w,p,o={}){if((o.alpha??1)<=0)return true;if(!this.ready||!this.texture)return false;const ratio=o.ratio??(w?.maxHp?w.hp/w.maxHp:1),half=clamp(o.halfAlpha??(ratio<=.5?1:0),0,1),layers=o.layers??[[0,1-half],[1,half]],frame=o.frame===undefined?cornerAnimationFrame(o.firing):clamp(Math.floor(o.frame),0,3),c=world.ctx,k=(o.size??54)*world.zoom*(world.base/35)/this.frames[0].h;
  const heading=typeof o.heading==='object'?o.heading.x-o.heading.y:Math.cos(o.heading??0)-Math.sin(o.heading??0),facing=heading<0?-1:1;c.save();c.translate(p.x,p.y+(o.sink??0)*world.zoom);c.scale(facing,o.height??1);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  for(const[row,opacity]of layers){if(opacity<=0)continue;const f=this.frames[(row?4:0)+frame];c.save();c.globalAlpha*=opacity*(o.alpha??1);c.drawImage(this.texture,f.x,f.y,f.w,f.h,-f.anchorX*k,-f.anchorY*k,f.w*k,f.h*k);c.restore();}c.restore();return true;
 }
 top(world,p){if(!this.ready)return null;return p.y-this.frames[0].anchorY*54*world.zoom*(world.base/35)/this.frames[0].h;}
}
