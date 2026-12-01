// Regression guard: every tutorial coaching branch must run without throwing. A single bad template once froze the whole game loop whenever a
// build lesson started while the player was short of gold. This loads the real main.js text, evaluates tutorialInfo for every lesson in many
// states (rich/poor, building/placing/pending, assigned/unassigned), and fails on any exception.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {Game,TUTORIAL,BUILDINGS,BORDER_WALL_COSTS,STARTER_ARMY,TROOPS,CAMPAIGN} from '../js/game.js';

const source=fs.readFileSync(new URL('../js/main.js',import.meta.url),'utf8');
const saves=new Map();globalThis.localStorage={getItem:k=>saves.get(k)??null,setItem:(k,v)=>saves.set(k,v)};
const extract=(start,end)=>{const a=source.indexOf(start),b=source.indexOf(end,a);assert(a>=0&&b>a,'cannot slice '+start);return source.slice(a,b);};
const body=extract('function tutorialInfo(','\nfunction renderTutorial(');
const placeCostSrc=source.match(/const placeCost=[^\n]*/)[0];
const context=vm.createContext({console,Math,Date,BUILDINGS,TROOPS,CAMPAIGN,STARTER_ARMY,TUTORIAL,BORDER_WALL_COSTS,BORDER_WALL_SECONDS:12,
  fmt:n=>Math.floor(n||0).toLocaleString(),seconds:t=>Math.max(0,Math.ceil((t-Date.now())/1000)),icon:n=>`[${n}]`,innerWidth:1280,
  $:()=>({getBoundingClientRect:()=>({left:0,right:10,top:0,bottom:10,width:10,height:10}),hidden:false}),document:{body:{classList:{contains:()=>false}}},
  world:{placing:null},selectedId:null,modalType:null,journey:null,lastResult:null,placeSuggestion:null,
  nextOpenTile:()=>({x:5,y:5}),armyNeeded:()=>1,busy:()=>false,tutorial:()=>null});
vm.runInContext(placeCostSrc,context);
vm.runInContext(body,context);
let checked=0;
for(let index=0;index<TUTORIAL.length;index++){
  for(const gold of [0,10,100000]){
    for(const placing of [null,TUTORIAL[index].type||null]){
      for(const pending of [false,true]){
        saves.clear();const game=new Game();game.state.guide='rowan';game.state.tutorial=index;game.state.gold=gold;game.state.citizens.forEach((c,i)=>{if(i<3)c.job='x';});
        const types=['townhall','cottage','builderhut','goldmine','elixir','storage','barracks','archerlodge','gianthall','cannon','archertower','wall'];
        game.state.buildings=types.slice(0,Math.min(12,index)).map((type,i)=>({id:'b'+i,type,x:i,y:1,level:1,stored:50,constructingUntil:pending&&TUTORIAL[index].type===type?Date.now()+5000:0,upgradingUntil:0}));
        if(TUTORIAL[index].type==='wall'&&pending)game.state.buildings.push({id:'ring',type:'wall',x:-1,y:-1,level:1,perimeter:{gate:{side:'south',ratio:.5}},constructingUntil:Date.now()+5000,upgradingUntil:0});
        context.game=game;context.buildings=game.state.buildings;context.world={placing,selected:null};context.tutorial=()=>TUTORIAL[index];
        try{vm.runInContext('tutorialInfo()',context);}catch(e){assert.fail(`tutorialInfo threw on lesson ${index} (${TUTORIAL[index].title}) gold=${gold} placing=${placing} pending=${pending}: ${e.message}`);}
        checked++;
      }
    }
  }
}
console.log(`Passed tutorial coaching: ${checked} lesson/state combinations evaluated without an exception (including every out-of-gold build lesson).`);
