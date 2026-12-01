import assert from 'node:assert/strict';
import {BUILDINGS} from '../js/game.js';
import {World} from '../js/world.js';
import {ImageAlphaCache} from '../js/image-alpha.js';
import {layoutBuildingBadges} from '../js/building-badges.js';
const w=Object.create(World.prototype),buildings=Object.keys(BUILDINGS).filter(t=>t!=='wall').map((type,i)=>({id:type,type,x:i*4,y:4,level:1,hp:1}));
Object.assign(w,{base:35,w:1200,h:700,pan:{x:0,y:0},time:0,imageAlpha:new ImageAlphaCache(),game:{state:{buildings},villageSize:()=>60,health:()=>1,maxHealth:()=>100}});
const image={width:12,height:20,data:new Uint8ClampedArray(12*20*4)};for(let y=3;y<20;y++)for(let x=2;x<10;x++)image.data[(y*12+x)*4+3]=255;
w.atlas=image;w.settlementAtlas=image;w.spriteMetrics=(type,x,y)=>({x:x-6*w.zoom,y:y-20*w.zoom,width:12*w.zoom,height:20*w.zoom,scale:w.zoom,frame:{x:0,y:0,w:12,h:20}});
for(const zoom of [.55,1,1.65,2]){w.zoom=zoom;const layout=layoutBuildingBadges(w);for(const b of buildings){const p=w.buildingPoint(b),r=layout.get(b.id).alert;assert(Math.abs(r.x+r.w/2-p.x)<1e-10,`${b.type}: not footprint-centered`);assert(Math.abs((p.y-17*zoom)-(r.y+r.h)-8*zoom)<1e-8,`${b.type}: actual alpha roof gap`);}}
w.zoom=1;w.game.state.buildings=Array.from({length:5},(_,i)=>({id:'near'+i,type:'goldmine',x:4+i*.05,y:4,level:1,hp:1,stored:10}));
const crowded=layoutBuildingBadges(w),rects=[...crowded.values()].flatMap(e=>[e.alert,e.resource]).filter(Boolean);for(let i=0;i<rects.length;i++)for(let j=0;j<i;j++){const a=rects[i],b=rects[j];assert(!(a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y),'Neighbor or resource badge overlaps');}
for(const e of crowded.values())assert.equal(e.alert.x+e.alert.w/2,w.buildingPoint(e.building).x);
w.time=Math.PI/3.6;const bobbed=layoutBuildingBadges(w);assert(Math.abs(bobbed.get('near0').alert.y-crowded.get('near0').alert.y)<=1.51);
// Existing hover-label queue remains the last render pass, above every badge.
let order=[];Object.assign(w,{ctx:{save(){},restore(){},setTransform(){}},drawScene(){order.push('badges');this.label('label',0,0);},drawLabelNow(){order.push('label');}});w.draw();assert.deepEqual(order,['badges','label']);
console.log('Passed all structure roof-centered alerts at four zooms, real alpha top, gentle bob, neighboring/resource badge packing and hover-label precedence.');

// Only full, healthy, staffed producers advertise collection; issues keep one ! badge.
w.game.health=b=>b.hp;w.game.maxHealth=()=>100;w.game.staffSlots=()=>1;w.game.buildingOperational=b=>b.staffed!==false;w.game.state.buildings=[];
for(const [type,capacity]of [['goldmine',700],['elixir',600]])for(const level of [1,2,3]){
 const b={id:'producer',type,level,x:4,y:4,hp:100,stored:capacity*level-1};w.game.state.buildings=[b];assert.equal(layoutBuildingBadges(w).size,0,'Normal partial storage must not show a badge');
 b.stored=capacity*level;let e=layoutBuildingBadges(w).get(b.id);assert(e.resource&&!e.alert,'Full storage must use the resource icon instead of !');
 b.staffed=false;e=layoutBuildingBadges(w).get(b.id);assert(e.alert&&!e.resource);assert.equal(w.buildingAlert(b).label,'Needs workers');
 b.staffed=true;b.hp=50;e=layoutBuildingBadges(w).get(b.id);assert(e.alert&&!e.resource);assert.equal(w.buildingAlert(b).label,'Damaged · Repair');
 b.hp=100;b.stored=0;assert.equal(layoutBuildingBadges(w).size,0);b.stored=capacity*level;b.constructingUntil=Date.now()+1000;assert.equal(layoutBuildingBadges(w).size,0);
}
console.log('Passed full-only resource badges at every producer level, no normal-operation badge, and exclusive worker/damage alert priority.');
