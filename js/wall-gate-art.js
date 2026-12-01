// Replacement gates, actual pier-foot anchors; see assets/wall-gates-v2-metadata.json.
// Explicit gutter rectangles prevent ImageGen's unequal row spacing clipping art.
import {WALL_GATE_MANIFEST} from './gate-art-v2-frames.js';
export {WALL_GATE_MANIFEST};
const tierIndex=tier=>Math.max(0,Math.min(WALL_GATE_MANIFEST.length-1,Math.floor(Number(tier)||1)-1));
export function cleanGateAlpha(pixels){for(let i=3;i<pixels.length;i+=4)if(pixels[i]<190)pixels[i]=0;return pixels;}
/** The affine y shear changes rail slope without tilting any vertical post. */
export function gateProjection(frame,height=1){return{height,shear:-.5-height*frame.ground.slope};}
export class WallGateArt{
 constructor(){
  this.sheets=WALL_GATE_MANIFEST.map(spec=>{
   const sheet={...spec,image:new Image(),texture:null,ready:false};
   sheet.image.onload=()=>{try{this.prepare(sheet);sheet.ready=true;}catch{sheet.ready=false;sheet.texture=null;}};
   sheet.image.onerror=()=>{sheet.ready=false;sheet.texture=null;};
   sheet.image.src='./'+spec.file;return sheet;
  });
 }
 prepare(sheet){
  const canvas=document.createElement('canvas');canvas.width=sheet.image.naturalWidth;canvas.height=sheet.image.naturalHeight;
  if(canvas.width!==sheet.width||canvas.height!==sheet.height)throw new Error('Unexpected gate atlas dimensions');
  const c=canvas.getContext('2d',{willReadFrequently:true});c.drawImage(sheet.image,0,0);
  const data=c.getImageData(0,0,canvas.width,canvas.height);cleanGateAlpha(data.data);c.putImageData(data,0,0);
  sheet.texture=canvas;
  // Record true visible top after projection, rather than the rectangular cell top.
  sheet.projectedTopTall=[];sheet.topEdges=[];
  sheet.projectedTop=sheet.frames.map(f=>{
   const {shear}=gateProjection(f),tallShear=gateProjection(f,1.25).shear,g=f.ground,edge=[];let top=Infinity,tallTop=Infinity,paint=0,sourceHeight=0;
   for(let y=0;y<f.h;y++)for(let x=0;x<f.w;x++){
    if(data.data[((y+f.y)*canvas.width+x+f.x)*4+3]<190)continue;
    sourceHeight=Math.max(sourceHeight,g.anchorY+g.slope*(x-g.anchorX)-y);top=Math.min(top,y-g.anchorY+shear*(x-g.anchorX));
    tallTop=Math.min(tallTop,(y-g.anchorY)*1.25+tallShear*(x-g.anchorX));
    if(edge[x]===undefined)edge[x]=y;paint++;
   }
   if(paint<100||!Number.isFinite(top))throw new Error('Empty gate state');
   f.heightAboveGround=sourceHeight;sheet.projectedTopTall.push(tallTop);sheet.topEdges.push(edge);return top;
  });
 }
 heightForWall(tier,postHeight){const sheet=this.sheets[tierIndex(tier)],f=sheet?.frames?.[0];return sheet?.ready&&f.heightAboveGround>0?postHeight/(f.heightAboveGround*1.5/f.ground.span):1;}
 ready(tier){return!!this.sheets[tierIndex(tier)]?.ready;}
 paint(world,tier,row,p,horizontal,span=2,alpha=1,height=1){
  const sheet=this.sheets[tierIndex(tier)];if(!sheet?.ready||!sheet.texture)return false;
  const f=sheet.frames[Math.max(0,Math.min(6,Math.floor(row)||0))],g=f.ground,c=world.ctx;
  // Keep one scale for all states. The connector baseline extends to the
  // adjacent rails; tiny painted end-cap overhang intentionally overlaps joins.
  const k=world.base*world.zoom*(span*.75)/sheet.frames[0].ground.span,{shear}=gateProjection(f,height);
  c.save();c.translate(p.x,p.y);if(horizontal)c.scale(-1,1);c.transform(1,shear,0,height,0,0);
  c.globalAlpha*=alpha;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  c.drawImage(sheet.texture,f.x,f.y,f.w,f.h,-g.anchorX*k,-g.anchorY*k,f.w*k,f.h*k);c.restore();return true;
 }
 top(world,tier,p,height=1){
  const sheet=this.sheets[tierIndex(tier)];if(!sheet?.ready)return null;
  const f=sheet.frames[0],g=f.ground,{shear}=gateProjection(f,height);
  const top=height===1?sheet.projectedTop[0]:height===1.25?sheet.projectedTopTall[0]:sheet.topEdges[0].reduce((v,y,x)=>Math.min(v,(y-g.anchorY)*height+shear*(x-g.anchorX)),Infinity);
  return p.y+top*world.base*world.zoom*1.5/g.span;
 }
}

