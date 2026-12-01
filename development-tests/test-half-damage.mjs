import assert from 'node:assert/strict';
import fs from 'node:fs';import vm from 'node:vm';import zlib from 'node:zlib';
import {BUILDINGS,Game} from '../js/game.js';
import {HALF_DAMAGE_ART,HalfDamageVisuals,HALF_DAMAGE_SECONDS,isHalfDamaged} from '../js/half-damage.js';
import {trimDestructionFrame} from '../js/destruction.js';
assert.deepEqual(Object.keys(HALF_DAMAGE_ART).sort(),Object.keys(BUILDINGS).sort(),'Every building requires explicit half-health artwork');
assert(!isHalfDamaged(.50001));assert(isHalfDamaged(.5));assert(isHalfDamaged(.01));assert(!isHalfDamaged(0));
globalThis.Image=class{};const effects=new HalfDamageVisuals(),building={type:'elixir'};
assert.equal(effects.observe(building,1).record.value,0);
assert(effects.observe(building,.5,true).entered);effects.update(HALF_DAMAGE_SECONDS/2);assert.equal(effects.records.get(building).value,.5);
assert(!effects.observe(building,.49,true).entered,'Repeated hits restart damage transition');effects.update(HALF_DAMAGE_SECONDS);assert.equal(effects.pose(building,.49).alpha,1);assert.equal(effects.pose(building,.49).shake,0);assert.equal(effects.active.length,0);
effects.observe(building,1,true);effects.update(HALF_DAMAGE_SECONDS);assert.equal(effects.pose(building,1).alpha,0);
assert.equal(effects.observe({type:'cottage'},.5).record.value,1,'Loaded damaged village should not replay damage animation');
const pngSource=fs.readFileSync(new URL('./test-destruction.mjs',import.meta.url),'utf8');
const decoder=pngSource.slice(pngSource.indexOf('function readPNG'),pngSource.indexOf('\nfor(const name'));
const readPNG=vm.runInNewContext('('+decoder.replace('import.meta.url','importMetaURL')+')',{fs,zlib,assert,URL,Buffer,Uint8ClampedArray,importMetaURL:import.meta.url});
for(const [name,cols,rows] of [['buildings-half-damaged.png',4,2],['homes-half-damaged.png',2,1],['walls-half-damaged.png',4,2]]){const im=readPNG(name);assert.equal(im.data[3],0,`${name}: needs transparent backdrop`);for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const left=Math.floor(x*im.width/cols),top=Math.floor(y*im.height/rows),right=Math.floor((x+1)*im.width/cols),bottom=Math.floor((y+1)*im.height/rows),f=trimDestructionFrame(im.data,im.width,left,top,right-left,bottom-top);assert(f.w>60&&f.h>60);assert(f.x>=left&&f.y>=top&&f.x+f.w<=right&&f.y+f.h<=bottom);}}
const saves=new Map();globalThis.localStorage={getItem:k=>saves.get(k)||null,setItem:(k,v)=>saves.set(k,v)};
const game=new Game(),well={id:'well',type:'elixir',level:1,hp:300,constructingUntil:0};game.state.buildings=[well];game.state.gold=1000;
assert.equal(game.repairCost(well),90);const before=game.state.gold;assert(game.repair(well.id).ok);assert.equal(game.health(well),600);assert.equal(game.state.gold,before-90);assert(!game.repair(well.id).ok);assert.equal(game.state.gold,before-90,'Full health repair should never charge');
const source=fs.readFileSync(new URL('../js/main.js',import.meta.url),'utf8'),actions=source.slice(source.indexOf('function structureActions('),source.indexOf('function staffingMarkup('));
const render=vm.runInNewContext('('+actions+')',{game,icon:n=>n,fmt:String});assert.match(render(well),/disabled title='Already at full health'/);well.hp=300;assert.match(render(well),/Repair · 90 gold/);well.ruined=true;assert.match(render(well),/Rebuild/);assert.doesNotMatch(render(well),/data-repair/);
console.log('Passed complete building-art coverage, threshold and one-shot damage/repair transitions, transparent atlas bounds, and real repair payment/UI states.');

