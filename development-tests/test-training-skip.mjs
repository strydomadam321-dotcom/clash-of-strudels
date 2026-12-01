import assert from 'node:assert/strict';
import {Game,TUTORIAL,SKIP_ALL_COST,SAVE_KEY} from '../js/game.js';

const saves=new Map();
globalThis.localStorage={getItem:key=>saves.get(key)??null,setItem:(key,value)=>saves.set(key,value)};
const originalNow=Date.now;let now=1800000000000;Date.now=()=>now;
try{
  const building=(type,x,y)=>({id:`t-${type}`,type,x,y,level:1,stored:0,constructingUntil:0,upgradingUntil:0});
  const homes=g=>{g.state.buildings.push(building('townhall',7,6),building('builderhut',10,9),building('barracks',5,9),building('archerlodge',12,2),building('gianthall',1,12));['t-builderhut','t-builderhut','t-barracks','t-archerlodge','t-gianthall'].forEach((job,i)=>g.state.citizens[i].job=job);g.state.elixir=3000;};
  const trainIdx=TUTORIAL.findIndex(t=>t.action==='train');assert(trainIdx>0);assert.equal(SKIP_ALL_COST,1);

  // A new village starts with no gems; reaching the training lesson hands out exactly one, once.
  saves.clear();let g=new Game();assert.equal(g.state.gems,0);

  // In the tutorial, training is held until the gem is spent; the flat cost is 1 gem however long the queue is.
  g.state.guide='rowan';homes(g);g.state.tutorial=trainIdx;g.reconcileTutorial();assert.equal(g.state.gems,1,'The guide gives one gem at the training lesson');g.reconcileTutorial();assert.equal(g.state.gems,1,'Only once');assert(g.train('warrior',12).ok&&g.train('archer',8).ok);
  now+=3600*1000;g.completeTimers();assert.equal(g.state.queue.length,20,'Queue progressed during the tutorial without the skip');assert.equal(g.state.army.warrior,0);
  const r=g.rushTraining();assert(r.ok&&r.cost===1);assert.equal(g.state.gems,0);assert.equal(g.state.skipUsed,true);assert.equal(g.state.queue.length,0);assert.equal(g.state.army.warrior,12);assert.equal(g.state.army.archer,8);
  assert.equal(g.rushTraining().ok,false,'Nothing left to skip');
  // Without a gem the skip refuses and charges nothing.
  saves.clear();g=new Game();g.state.guide='rowan';homes(g);g.state.tutorial=trainIdx;g.state.gems=0;g.train('warrior',3);assert.equal(g.rushTraining().ok,false);assert.equal(g.state.gems,0);assert.equal(g.state.queue.length,3);
  // Outside the tutorial there is no hold: training finishes by itself, and skipping still costs one gem total (not per troop).
  saves.clear();g=new Game();g.state.guide='rowan';homes(g);g.state.tutorial=TUTORIAL.length;g.state.gems=5;g.train('warrior',10);now+=3600*1000;g.completeTimers();assert.equal(g.state.queue.length,0);assert.equal(g.state.army.warrior,10);
  g.train('warrior',2);g.train('archer',4);assert.equal(g.rushTraining().cost,1);assert.equal(g.state.gems,4);
  // Old saves already stuck at the training lesson with no gems receive the one gem so they cannot dead-end.
  saves.clear();const old=new Game().fresh();Object.assign(old,{guide:'tom',villageNamed:true,tutorial:trainIdx,gems:0,settlementVersion:3});saves.set(SAVE_KEY,JSON.stringify(old));
  g=new Game();assert.equal(g.state.gems,1,'A save at the training lesson with no gems was not rescued');
  // A save that already spent the skip is left alone.
  saves.clear();const spent=new Game().fresh();Object.assign(spent,{guide:'tom',villageNamed:true,tutorial:trainIdx,gems:0,skipUsed:true,settlementVersion:3});saves.set(SAVE_KEY,JSON.stringify(spent));g=new Game();assert.equal(g.state.gems,0);
  console.log('Passed one starting gem, tutorial training hold, flat 1-gem Skip all, refusal without a gem, no hold after the tutorial, and rescue of saves stuck at the training lesson.');
}finally{Date.now=originalNow;}
