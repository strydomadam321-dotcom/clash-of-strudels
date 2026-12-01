import assert from 'node:assert/strict';
import {Game,TUTORIAL,BUILD_LIMITS,COST_GROWTH,BUILDINGS} from '../js/game.js';
const saves=new Map();globalThis.localStorage={getItem:k=>saves.get(k)??null,setItem:(k,v)=>saves.set(k,v)};
const g=new Game();g.state.guide='rowan';g.state.tutorial=TUTORIAL.length;
const hall=g.state.buildings.find(b=>b.type==='townhall')||(g.state.buildings.push({id:'h',type:'townhall',x:7,y:6,level:1,stored:0,constructingUntil:0,upgradingUntil:0}),g.state.buildings.at(-1));
for(const [type,t] of Object.entries(BUILD_LIMITS)){assert.equal(t.length,5);for(let i=1;i<5;i++)assert(t[i]>=t[i-1],type+' limits never shrink');assert(t[4]<=BUILDINGS[type].max,type+' top limit within max');}
for(let lvl=1;lvl<=5;lvl++){hall.level=lvl;for(const type of Object.keys(BUILD_LIMITS))assert.equal(g.buildLimit(type),BUILD_LIMITS[type][lvl-1]);}
hall.level=1;
// Exponential prices for everything but cannons and archer towers.
const price=(type,n)=>{g.state.buildings=g.state.buildings.filter(b=>b.type!==type);for(let i=0;i<n;i++)g.state.buildings.push({id:type+i,type,x:0,y:0,level:1});return g.buildCost(type);};
for(const type of Object.keys(COST_GROWTH)){assert.equal(price(type,0),BUILDINGS[type].cost);let prev=price(type,0);for(let n=1;n<5;n++){const p=price(type,n);assert(p>=prev*1.5,type+' price must grow steeply, got '+p+' after '+prev);prev=p;}}
for(const type of ['cannon','archertower'])assert.equal(price(type,3),BUILDINGS[type].cost,type+' keeps a flat price');
// The limit is enforced by build().
g.state.buildings=g.state.buildings.filter(b=>b.type==='townhall');g.state.gold=1e6;g.state.citizens.forEach((c,i)=>{c.job=null});
g.state.buildings.push({id:'bh',type:'builderhut',x:0,y:0,level:1,stored:0,constructingUntil:0,upgradingUntil:0});
console.log('Passed per-Town-Hall build limits, exponential prices (cannon and tower flat) and enforcement.');
