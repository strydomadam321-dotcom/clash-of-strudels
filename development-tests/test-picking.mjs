import assert from 'node:assert/strict';
import {World} from '../js/world.js';import {ImageAlphaCache} from '../js/image-alpha.js';
import {buildingVisualLayers} from '../js/building-visuals.js';
const texture=(left,right)=>{const im={width:100,height:100,data:new Uint8ClampedArray(40000)};for(let y=10;y<95;y++)for(let x=left;x<right;x++)im.data[(y*100+x)*4+3]=255;return im;};
const mine={id:'mine',type:'goldmine',x:4,y:4,level:1,hp:600},hall={id:'hall',type:'townhall',x:4,y:5,level:1,hp:1600},mineImage=texture(20,90),hallImage=texture(40,60);
const w=Object.create(World.prototype);Object.assign(w,{w:600,h:500,base:35,zoom:1,pan:{x:0,y:0},time:0,imageAlpha:new ImageAlphaCache(),personPaint:new Map(),game:{state:{buildings:[mine,hall]},villageSize:()=>16,health:b=>b.hp,maxHealth:b=>b.type==='townhall'?1600:600},atlas:mineImage,halfDamage:{records:new WeakMap(),asset:()=>null}});
w.spriteMetrics=(type,x,y)=>({x:x-50,y:y-100,width:100,height:100,scale:1,frame:{x:0,y:0,w:100,h:100}});
// Distinct textures follow the same source used by actual healthy drawing.
w.structureArt={asset:b=>({image:b.type==='townhall'?hallImage:mineImage,frame:{x:0,y:0,w:100,h:100}})};
// Use actual atlas source dispatch without changing source geometry.
const originalMetrics=w.spriteMetrics;w.spriteMetrics=(type,x,y)=>{w.atlas=type==='townhall'?hallImage:mineImage;return originalMetrics(type,x,y);};
assert.equal(w.hit(310,65)?.id,'mine','Transparent Hall box corner stole the Mine');assert.equal(w.hit(265,80)?.id,'hall');assert.equal(w.hit(272,80)?.id,'hall','Frontmost painted overlap');assert.equal(w.hit(340,15),null,'Empty sprite rectangle must not select');
const ground=w.point(5,5);w.game.state.buildings=[mine];assert.equal(w.hit(ground.x,ground.y)?.id,'mine','Real ground diamond fallback');
const a={...mine,id:'a'},b={...mine,id:'b'};w.game.state.buildings=[a,b];assert.equal(w.hit(310,65)?.id,'b','Stable equal-depth drawing tie must choose later object');
w.game.state.buildings=[{id:'ring',type:'wall',x:-1,y:-1,perimeter:{}},mine];assert.equal(w.hit(310,65)?.id,'mine');for(const p of [[0,8],[16,8],[8,0],[8,16]]){const q=w.point(...p);assert.equal(w.hit(q.x,q.y)?.id,'ring');}
// Damaged and severe art use their actual frame, never the intact roof box.
w.game.state.buildings=[mine];const damaged=texture(0,100),frame={x:0,y:0,w:100,h:100,groundWidth:131.6,anchorX:50,anchorY:100};w.halfDamage.asset=()=>({image:damaged,frame});w.halfDamage.records.set(mine,{value:1,target:1,age:1});assert.equal(w.hit(255,60)?.id,'mine');
mine.ruined=true;w.halfDamage.asset=()=>null;w.destruction={records:new WeakMap()};assert.equal(w.hit(310,65),null,'Faded ruin still picked invisible old roof');assert.equal(w.hit(ground.x,ground.y)?.id,'mine');mine.ruined=false;w.game.state.buildings=[mine];w.halfDamage.records=new WeakMap();
// Alert overlays win, and there is no phantom badge when no alert exists.
const badge={x:300,y:45,w:23,h:26};w.badgeLayout=()=>new Map([['alert',{building:hall,alert:badge}]]);assert.equal(w.hit(310,55)?.id,'hall');w.badgeLayout=()=>new Map();assert.equal(w.hit(310,55)?.id,'mine');
// Battle units use the last authored frame/flip; no animation state is advanced by picking.
const unit={id:'troop',type:'archer',x:5/16,y:6/16,hp:100};const enemy={...mine,id:'enemy-mine',x:5/16,y:5/16};w.game.battle={status:'active',buildings:[enemy],units:[unit],defenders:[],civilians:[]};const p=w.point(5,6),person=texture(0,35),f={x:0,y:0,w:100,h:100,anchor:50,ground:100};w.rememberPerson(unit,person,f,p.x,p.y,1,1,-1);assert.equal(w.hit(p.x+25,p.y-50)?.id,'troop','Mirrored troop visible pixel should beat building behind');unit.dead=true;assert.notEqual(w.hit(p.x+25,p.y-50)?.id,'troop');unit.dead=false;
// Reproject cached authored pose correctly after pan/zoom; draw does not re-run state().
w.zoom=1.4;w.pan={x:27,y:-11};const moved=w.point(5,6);assert.equal(w.hit(moved.x+35,moved.y-70)?.id,'troop');
// Pointer move and pointer release call the exact same picker; right input is suppressed.
const handlers={},canvas={style:{},addEventListener:(n,f)=>handlers[n]=f,getBoundingClientRect:()=>({left:0,top:0}),setPointerCapture(){}};w.canvas=canvas;w.game.battle=null;w.game.state.buildings=[mine];w.zoom=1;w.pan={x:0,y:0};w.pointer={};w.callbacks={onSelect:b=>w.clicked=b};w.inputGuard=()=>true;w.bind();const event={button:0,clientX:310,clientY:65,pointerId:1,preventDefault(){}};handlers.pointermove(event);handlers.pointerdown(event);handlers.pointerup(event);assert.equal(w.hover.id,w.clicked.id);assert.equal(w.clicked.id,'mine');let blocked=false;handlers.contextmenu({preventDefault(){blocked=true;}});assert(blocked);const previous=w.clicked;handlers.pointerdown({...event,button:2});handlers.pointerup({...event,button:2});assert.equal(w.clicked,previous,'Right click selected an object');
console.log('Passed Mine/Hall transparent corners and overlap, exact draw-depth ties, real footprints, ruins, alternate damage art, alert precedence, all border sides, flipped troop alpha, zoom/pan and shared hover/click.');
