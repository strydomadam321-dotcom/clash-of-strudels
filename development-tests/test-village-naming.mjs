import assert from 'node:assert/strict';
import {Game,SAVE_KEY} from '../js/game.js';

const saves=new Map();
globalThis.localStorage={getItem:key=>saves.get(key)??null,setItem:(key,value)=>saves.set(key,value)};
let game=new Game();
assert.equal(game.state.villageNamed,false);
game.chooseGuide('rowan');
assert.equal(game.state.villageNamed,false,'Guide selection must still leave a name to choose');
const before=game.state.name;
for(const name of ['', 'X','x'.repeat(25),'<img src=x onerror=alert(1)>','A&B','Wild\u0000wood']){
  assert.equal(game.setVillageName(name).ok,false,`Accepted invalid name: ${name}`);
  assert.equal(game.state.name,before,'Invalid input changed the saved name');
}
assert.equal(game.setVillageName('  Pearl’s   Haven  ').ok,true);
assert.equal(game.state.name,'Pearl’s Haven');
game=new Game();
assert.equal(game.state.villageNamed,true);
assert.equal(game.state.name,'Pearl’s Haven','Name did not survive reload');
assert.equal(game.setVillageName('Étoile-7').ok,true,'Valid international village name rejected');
assert.equal(game.state.name,'Étoile-7');

game.setVillageName('Emberfall');game=new Game();assert.equal(game.state.name,'Emberfall','Chosen title confused with legacy placeholder');
const legacy=game.fresh();legacy.guide='rowan';legacy.name='Emberfall';delete legacy.villageNamed;
saves.delete(SAVE_KEY);saves.set('emberfall-village-v3',JSON.stringify(legacy));
game=new Game();
assert.equal(game.state.name,'Ashwood Village');
assert.equal(game.state.villageNamed,true,'Existing village unexpectedly forced through onboarding');
const unnamed=game.fresh();unnamed.guide='strudel';
saves.delete(SAVE_KEY);saves.set('emberfall-village-v3',JSON.stringify(unnamed));
game=new Game();
assert.equal(game.state.villageNamed,false,'Interrupted first naming step was bypassed on reload');
console.log('Passed guide-before-name onboarding state, input validation, Unicode, whitespace normalization, persistence, legacy migration and interrupted naming reload.');

// Retired guide saves migrate without resetting progress or village identity.
const retiredGuideSave=game.fresh();Object.assign(retiredGuideSave,{guide:'tom',villageNamed:true,name:'Saved Haven',gold:1234});
saves.set(SAVE_KEY,JSON.stringify(retiredGuideSave));const migrated=new Game();assert.equal(migrated.state.guide,'rowan');assert.equal(migrated.state.name,'Saved Haven');assert.equal(migrated.state.gold,1234);assert.equal(migrated.state.villageNamed,true);
assert.equal(migrated.chooseGuide('tom').ok,false);assert.equal(migrated.chooseGuide('strudel').ok,true);
