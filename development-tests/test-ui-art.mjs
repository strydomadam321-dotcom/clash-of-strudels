import assert from 'node:assert/strict';
import fs from 'node:fs';
import {readPNG} from './png-reader.mjs';
import {icon,troopIcon,stars} from '../js/icons.js';
import {UI_ART_FILES,interfaceArtAssets} from '../js/ui-art.js';
import {villageLoadingAssets,loadingSnapshot} from '../js/loading.js';
import {GiantLodgeArt} from '../js/giant-lodge-art.js';
import {HalfDamageVisuals,HALF_DAMAGE_ART} from '../js/half-damage.js';

for(const [name,cols,rows] of [['troop-portraits.png',3,1],['button-icons.png',4,2],['panel-icons.png',4,1]]){
 const im=readPNG(name);assert.equal(im.width,cols*512);assert.equal(im.height,rows*512);
 for(let n=0;n<cols*rows;n++){
  let count=0;const left=n%cols*512,top=Math.floor(n/cols)*512;
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
   const a=im.data[((top+y)*im.width+left+x)*4+3];
   if(x<51||y<51||x>=461||y>=461)assert.equal(a,0,`${name}:${n} insufficient padding`);
   if(a>128)count++;
  }
  assert(count>12000,`${name}:${n} empty/too small`);
 }
}
for(const type of ['warrior','archer','giant']){assert(troopIcon(type).includes('art-troops'));assert(troopIcon(type).includes('<svg'),'Line fallback missing');}
for(const key of ['battle','raid','build','collect','village','army','campaign','goals'])assert(icon(key).includes('art-buttons'));
for(const key of ['gear','plus','minus','close','target','help','clock','volume','gold','elixir','gem','flag','castle','swords','hammer'])assert(!icon(key).includes('icon-art'),'Protected utility/resource icon replaced');
assert.equal((stars(2).match(/art-panels/g)||[]).length,3);
assert.equal((stars(2).match(/class="icon-art art-panels earned"/g)||[]).length,2);

// Failed optional atlases must complete entry and preserve SVG; required failures still block.
const classes=new Set();globalThis.document={documentElement:{classList:{add:c=>classes.add(c),remove:c=>classes.delete(c)}}};
globalThis.Image=class{complete=false;naturalWidth=0;};
const registry=interfaceArtAssets();assert.equal(registry.length,UI_ART_FILES.length);
const first=registry[0];first.image.complete=true;first.image.naturalWidth=100;first.image.onload();assert(classes.has('ui-troops-ready'));
first.image.naturalWidth=0;first.image.onerror();assert(!classes.has('ui-troops-ready'));
assert(loadingSnapshot([first]).ready,'Missing optional icon blocks game entry');
assert.deepEqual(loadingSnapshot([{...first,optional:false}]).failed,[first.label]);
assert(registry.every(e=>villageLoadingAssets({}).includes(e)),'New art bypasses villageLoadingAssets');

for(const name of ['bg-title.jpg','bg-guide.jpg','bg-journey.jpg','bg-victory.jpg','bg-defeat.jpg']){
 const b=fs.readFileSync(new URL('../assets/'+name,import.meta.url));assert(b.length<400000);let found=false;
 for(let p=2;p<b.length;){assert.equal(b[p],255);const marker=b[p+1],length=b.readUInt16BE(p+2);if(marker===192||marker===194){assert.equal(b.readUInt16BE(p+5),1080);assert.equal(b.readUInt16BE(p+7),1920);found=true;break;}p+=2+length;}
 assert(found,name+' invalid JPEG');
}

// Exercise the actual Giant Lodge PNG through preparation and damaged-art routing.
const im=readPNG('giant-lodge.png');assert.equal(im.width,1536);assert.equal(im.height,768);
globalThis.document.createElement=()=>{const canvas={width:0,height:0};canvas.getContext=()=>({drawImage:source=>canvas.data=new Uint8ClampedArray(source.data||im.data),getImageData:()=>({data:canvas.data}),putImageData:d=>canvas.data=d.data});return canvas;};
const giant=new GiantLodgeArt();Object.assign(giant.image,{naturalWidth:im.width,naturalHeight:im.height,data:im.data});giant.image.onload();assert(giant.ready);
const full=giant.asset(),half=giant.asset(true);assert.equal(half.frame.x-full.frame.x,768);
for(const key of ['anchorX','anchorY','groundWidth','w','h'])assert.equal(full.frame[key],half.frame[key],'Damage changes ground registration');
assert(full.frame.groundWidth>300);
const damage=new HalfDamageVisuals();damage.structureArt={asset:b=>b.type==='gianthall'?half:null};assert.equal(damage.asset({type:'gianthall'}),half);assert.deepEqual(HALF_DAMAGE_ART.gianthall,['giant',1]);
console.log('Passed real atlas padding/coverage, preserved utility icons, optional image failure fallback, registry, JPEG dimensions/budgets and Giant Lodge damage registration.');
