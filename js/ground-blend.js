const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};

/** Blend only green ground paint in the bottom of each building cell.
 * Sprite geometry/contact anchors stay derived from the untouched source atlas.
 * Roofs, masonry, flowers and other non-green artwork are never alpha-feathered.
 */
export function blendGroundPixels(pixels,width,height,frames){
  let toned=0,feathered=0;
  for(const f of frames){
    const left=clamp(Math.floor(f.x),0,width-1),top=clamp(Math.floor(f.y),0,height-1);
    const right=clamp(Math.ceil(f.x+f.w),left+1,width),bottom=clamp(Math.ceil(f.y+f.h),top+1,height);
    const w=right-left,h=bottom-top,dist=new Float32Array(w*h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)dist[y*w+x]=pixels[((top+y)*width+left+x)*4+3]<=40?0:9999;
    // Distance to the existing transparent silhouette, not to stones/flowers inside it.
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const n=y*w+x;let d=dist[n];
      if(x)d=Math.min(d,dist[n-1]+1);if(y)d=Math.min(d,dist[n-w]+1);
      if(x&&y)d=Math.min(d,dist[n-w-1]+1.414);if(x+1<w&&y)d=Math.min(d,dist[n-w+1]+1.414);dist[n]=d;
    }
    for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){
      const n=y*w+x;let d=dist[n];
      if(x+1<w)d=Math.min(d,dist[n+1]+1);if(y+1<h)d=Math.min(d,dist[n+w]+1);
      if(x+1<w&&y+1<h)d=Math.min(d,dist[n+w+1]+1.414);if(x&&y+1<h)d=Math.min(d,dist[n+w-1]+1.414);dist[n]=d;
    }
    const groundTop=Math.max(f.h*.57,(f.anchorY||f.h*.73)-f.groundWidth*.12);
    for(let y=Math.max(0,Math.floor(groundTop));y<h;y++)for(let x=0;x<w;x++){
      const i=((top+y)*width+left+x)*4,r=pixels[i],g=pixels[i+1],b=pixels[i+2],a=pixels[i+3];
      if(a<20||g<r*1.065||g<b*1.23||g-r<10)continue;
      const d=dist[y*w+x],edge=1-smooth(d/24),tone=.27+edge*.47;
      // Preserve the source's texture/luminance while moving its lime turf toward the meadow.
      const light=clamp((r*.2126+g*.7152+b*.0722)/145,.78,1.2);
      pixels[i]=Math.round(r*(1-tone)+135*light*tone);
      pixels[i+1]=Math.round(g*(1-tone)+151*light*tone);
      pixels[i+2]=Math.round(b*(1-tone)+95*light*tone);toned++;
      const feather=10+Math.sin(x*.29+y*.13)*1.5+Math.sin(x*.071-y*.19)*1.5;
      if(d<feather){pixels[i+3]=Math.round(a*smooth(d/feather));feathered++;}
    }
  }
  return {toned,feathered};
}

export function prepareGroundTexture(image,frames){
  const canvas=document.createElement('canvas');canvas.width=image.naturalWidth||image.width;canvas.height=image.naturalHeight||image.height;
  const c=canvas.getContext('2d',{willReadFrequently:true});c.drawImage(image,0,0);
  const data=c.getImageData(0,0,canvas.width,canvas.height);
  canvas.blendStats=blendGroundPixels(data.data,canvas.width,canvas.height,frames);
  c.putImageData(data,0,0);return canvas;
}

export function drawGroundApron(world,x,y,size){
  const random=n=>{const v=Math.sin(n*127.1+(x+y*13)*17.7)*43758.5453;return v-Math.floor(v);};
  const s=world.zoom*(world.base/35);
  // Small irregular meadow tufts cross the old hard turf edge; no raised slab/outline.
  for(let i=0;i<32;i++){
    const edge=i%4,t=random(i+3),offset=.015+random(i+47)*.15;
    let gx=x+t*size,gy=y-offset;
    if(edge===1){gx=x+size+offset;gy=y+t*size;}
    if(edge===2){gx=x+(1-t)*size;gy=y+size+offset;}
    if(edge===3){gx=x-offset;gy=y+(1-t)*size;}
    const p=world.point(gx,gy),h=(1.5+random(i+82)*2.6)*s;
    world.ellipse(p.x,p.y,(2.5+random(i+18)*3.5)*s,(.8+random(i+26)*1.2)*s,'rgba(111,139,78,.085)');
    world.line(p.x-1.1*s,p.y,p.x-.4*s,p.y-h,'rgba(103,132,73,.29)',.7*s);
    world.line(p.x+.8*s,p.y+.3*s,p.x+1.5*s,p.y-h*.62,'rgba(172,182,111,.20)',.6*s);
  }
}
