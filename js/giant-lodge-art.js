import {trimDestructionFrame} from './destruction.js';
import {prepareGroundTexture} from './ground-blend.js';
// A registered intact/half-health pair, shared by both role-specific lodges.
export class LodgeArt{
 constructor(file){this.image=new Image();this.ready=false;this.frames=[];this.image.onload=()=>this.prepare();this.image.src='./assets/'+file;}
 prepare(){
  try{
   const image=this.image,canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
   const c=canvas.getContext('2d',{willReadFrequently:true});c.drawImage(image,0,0);const data=c.getImageData(0,0,canvas.width,canvas.height);
   for(let i=3;i<data.data.length;i+=4)if(data.data[i]<32)data.data[i]=0;c.putImageData(data,0,0);
   const width=canvas.width/2,healthy=trimDestructionFrame(data.data,canvas.width,0,0,width,canvas.height);
   // The paired source cells have the same registered footprint; retain its anchor
   // through damage instead of fitting each damaged silhouette independently.
   this.frames=[healthy,{...healthy,x:healthy.x+width}];
   this.texture=prepareGroundTexture(canvas,this.frames);this.ready=true;
  }catch{this.ready=false;}
 }
 asset(damaged=false){return this.ready?{image:this.texture||this.image,frame:this.frames[Number(damaged)]}:null;}
}
export class GiantLodgeArt extends LodgeArt{
 constructor(){super('giant-lodge.png');}
}
