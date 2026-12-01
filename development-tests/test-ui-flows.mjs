import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {TROOPS,Game as RealGame} from '../js/game.js';

const source=fs.readFileSync(new URL('../js/main.js',import.meta.url),'utf8');
function extract(start,end){const a=source.indexOf(start),b=source.indexOf(end,a);assert(a>=0&&b>a,'UI function boundaries missing');return source.slice(a,b).trim();}
let step={action:'build',type:'townhall'};
const game={state:{buildings:[],army:{warrior:0,archer:0,giant:0},queue:[],elixir:1200},settlementReady:()=>true,armySize:()=>Object.entries(game.state.army).reduce((n,[type,count])=>n+TROOPS[type].space*count,0)+game.state.queue.reduce((n,q)=>n+TROOPS[q.type].space,0),armyCapacity:()=>40};
game.buildingOperational=b=>b.staffed!==false;
for(const m of['roleCapacity','roleUsed','roleHomeStatus'])game[m]=(...a)=>RealGame.prototype[m].apply(game,a);
game.armyCapacity=()=>Object.keys(TROOPS).reduce((n,k)=>n+game.roleCapacity(k),0);
const nodes=new Map();
function node(selector){if(!nodes.has(selector))nodes.set(selector,{selector,disabled:false,hidden:false,innerHTML:'',setAttribute(name,value){this[name]=value;},removeAttribute(name){delete this[name];}});return nodes.get(selector);}
const writes=new Map();
const context=vm.createContext({tutorial:()=>step,journey:null,modalType:null,game,busy:b=>!!b.busy,armyNeeded:()=>1,SKIP_ALL_COST:1,TROOPS,$:node,html:(target,value)=>{if(typeof target==='string'){writes.set(target,value);node(target).innerHTML=value;}else target.innerHTML=value;},icon:name=>`[${name}]`,troopIcon:type=>`[${type}]`,fmt:n=>String(n),seconds:()=>1,Date,Math,Object});
const guard=vm.runInContext(`(${extract('function allowedDuringTutorial(button){','\ndocument.addEventListener(\'pointerdown\'')})`,context);
const button=(id,dataset={})=>({id,dataset});

for(const action of ['next','supplies','build','collect','train','battle']){
  step={action,type:'townhall'};context.modalType='Make yourself at home';
  for(const id of ['settings','toggle-sound','toggle-ambience','change-guide','open-terminal','reset-game','close-modal'])assert.equal(guard(button(id)),true,`${action}: settings ${id} blocked`);
  assert.equal(guard(button('other',{build:'townhall'})),false,'Settings leaked unrelated tutorial actions');
}
context.modalType='Begin again?';
for(const id of ['confirm-reset','close-help','close-modal'])assert.equal(guard(button(id)),true);
context.modalType=null;step={action:'battle'};
assert.equal(guard(button('collect')),true,'Defeated tutorial army cannot collect replacement elixir');
assert.equal(guard(button('',{train:'warrior'})),true);
assert.equal(guard(button('',{raid:'0'})),true);
assert.equal(guard(button('',{raid:'1'})),false,'Tutorial skipped to later raid');
step={action:'build',type:'townhall'};
assert.equal(guard(button('',{build:'townhall'})),true);
assert.equal(guard(button('',{build:'goldmine'})),false);
game.state.buildings=[{type:'townhall',busy:true}];
assert.equal(guard(button('',{build:'townhall'})),false,'Duplicate tutorial construction allowed');
context.journey={};assert.equal(guard(button('settings')),false,'Journey transition accepted UI input');context.journey=null;

vm.runInContext(extract('function armyHelp(){','\nfunction training(){'),context);
const renderQueue=vm.runInContext(`(${extract('function renderTrainingQueue(){','\nfunction campaign()')})`,context);
game.state.buildings=[{type:'barracks',level:1}];game.state.queue=[{type:'warrior',readyAt:Date.now()+3000}];context.modalType='train';step=null;
renderQueue();assert.match(writes.get('#army-status'),/0 ready to deploy/);
assert.equal(node('#army-expedition-action').disabled,true,'Empty Army offered expedition');
game.state.queue=[];game.state.army.warrior=1;renderQueue();assert.match(writes.get('#army-status'),/1 ready to deploy/);
assert.equal(node('#army-expedition-action').disabled,false,'First finished troop did not unlock expedition while modal stayed open');
assert.match(writes.get('#army-ready-warrior'),/1 ready · 0 in training/);
step={action:'train'};renderQueue();assert.equal(node('#army-expedition-action').disabled,true,'Training lesson allowed premature expedition');
step={action:'battle'};renderQueue();assert.equal(node('#army-expedition-action').disabled,false);
game.settlementReady=()=>false;renderQueue();assert.equal(node('#army-expedition-action').disabled,true,'Unfinished settlement offered expedition');
game.state.buildings=[{type:'barracks',level:1,constructingUntil:Date.now()+3000}];renderQueue();
assert.match(writes.get('#army-help'),/Under construction: Warrior Barracks/);
game.state.buildings[0].constructingUntil=0;renderQueue();
assert.match(writes.get('#army-help'),/Each role trains and lives in its own home/,'Completed Barracks left stale Army help');
game.state.buildings[0].staffed=false;renderQueue();assert.match(writes.get('#army-help'),/Needs an assigned attendant: Warrior Barracks/);assert.equal(node('[data-train="warrior"]').disabled,true);
console.log('Passed tutorial settings controls, defeat resource recovery, build/raid locks, journey input gate, live Army roster, and automatic expedition unlock.');
