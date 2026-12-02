export const BUILDINGS = {
  cottage:{name:'Settlers’ Cottage',description:'A home for four citizens. Build another cottage to welcome more settlers; cottages cannot be upgraded.',cost:200,resource:'gold',size:2,max:6,hp:650,time:8,icon:'castle'},
  builderhut:{name:'Builders’ Hut',description:'Assign up to two citizens as builders. Upgrades add more builder slots.',cost:250,resource:'gold',size:2,max:1,hp:700,time:10,icon:'hammer'},
  townhall:{name:'Town Hall',description:'The heart of your village. Upgrade to strengthen your settlement.',cost:1200,resource:'gold',size:3,max:1,hp:1600,time:20,icon:'castle'},
  goldmine:{name:'Gold Mine',description:'Produces gold.',cost:250,resource:'gold',size:2,max:4,hp:600,time:8,production:7,capacity:700,icon:'coins'},
  elixir:{name:'Elixir Well',description:'Produces elixir.',cost:300,resource:'gold',size:2,max:4,hp:600,time:8,production:5,capacity:600,icon:'flask'},
  barracks:{name:'Warrior Barracks',description:'Houses and trains Warriors. Each home shelters 12 Warriors and cannot be upgraded. Needs an assigned attendant.',cost:600,resource:'gold',size:2,max:2,hp:900,time:12,icon:'swords',role:'warrior'},
  archerlodge:{name:'Archer Lodge',description:'Houses and trains Archers. Each home shelters 8 Archers and cannot be upgraded. Needs an assigned attendant.',cost:650,resource:'gold',size:2,max:2,hp:800,time:12,icon:'bow',role:'archer'},
  gianthall:{name:'Giant Lodge',description:'Houses and trains Giants. Each home shelters two Giants and cannot be upgraded. Needs an assigned attendant.',cost:800,resource:'gold',size:2,max:2,hp:1100,time:14,icon:'shield',role:'giant'},
  cannon:{name:'Cannon',description:'A powerful defence against ground attacks.',cost:450,resource:'gold',size:2,max:4,hp:1000,time:10,damage:24,range:.22,icon:'target'},
  archertower:{name:'Archer Tower',description:'Watch over your village with long-range arrows.',cost:650,resource:'gold',size:2,max:3,hp:800,time:12,damage:18,range:.3,icon:'tower'},
  storage:{name:'Treasury',description:'Increases storage capacity.',cost:500,resource:'gold',size:2,max:3,hp:1000,time:10,icon:'chest'},
  wall:{name:'Wall',description:'Enclose your village in one linked border with a closed gate. Upgrade or repair its shared wall health.',cost:50,resource:'gold',size:1,max:1,hp:300,time:4,icon:'wall'}
};
export const TROOPS = {
  warrior:{name:'Warrior',description:'A fearless sword fighter. Fast, dependable, and ready for the front line.',cost:60,time:3,hp:180,damage:32,speed:.095,range:.045,icon:'swords',color:'#f4b15b',space:1},
  archer:{name:'Archer',description:'A nimble sharpshooter who strikes from a safe distance.',cost:80,time:4,hp:100,damage:26,speed:.085,range:.18,icon:'bow',color:'#d890ee',space:1},
  giant:{name:'Giant',description:'A mighty defender-breaker with exceptional health. Targets defences first and smashes the walls of other players.',cost:180,time:7,hp:650,damage:48,speed:.052,range:.055,icon:'shield',color:'#80bdc4',space:3}
};
// Owner decision: Giants are the wall breakers of player raids, where walls fight at full strength.
export const GIANT_WALL_BOOST=35;
export const DEFENDERS={
  goblin:{name:'Goblin Raider',hp:110,damage:10,speed:.085,range:.045},
  slinger:{name:'Goblin Slinger',hp:80,damage:8,speed:.075,range:.16}
};
export const CAMPAIGN = [
  {id:0,name:'Goblin Outpost',region:'Whispering Woods',description:'A small goblin camp at the edge of the forest.',difficulty:'Easy',gold:750,elixir:500,trophies:15,power:1},
  {id:1,name:'Thornwood Camp',region:'Whispering Woods',description:'Bandit raiders and goblin scouts hold the woodland road. Bring a few archers.',difficulty:'Easy',gold:1100,elixir:750,trophies:20,power:1.25},
  {id:2,name:'Ironridge Fort',region:'The Northern Reach',description:'Orc enforcers and hired bandits guard a rich mountain treasury. Giants will lead the way.',difficulty:'Medium',gold:1800,elixir:1200,trophies:30,power:1.6},
  {id:3,name:'Crimson Keep',region:'The Northern Reach',description:'An undead legion and its hired allies hold a stronghold with overlapping defences.',difficulty:'Hard',gold:2800,elixir:1900,trophies:45,power:2},
  {id:4,name:'The Ashen Citadel',region:'Dragonfall Peaks',description:'Orcs, restless skeletons, and frontier raiders have united. The final camp. Bring everything.',difficulty:'Epic',gold:4500,elixir:3000,trophies:75,power:2.5}
];
export const STARTER_BUILDINGS=['townhall','cottage','builderhut','goldmine','elixir','storage','barracks','archerlodge','gianthall','cannon','archertower','wall'];
// Implementation decision (phase 2): each troop role lives in its own staffed military home.
export const TROOP_HOME={warrior:'barracks',archer:'archerlodge',giant:'gianthall'};
// Kept export name for old callers; capacity is FIXED per completed home.
export const HOME_SPACE_PER_LEVEL={warrior:12,archer:8,giant:6};
export const FIXED_HOME_TYPES=new Set(['cottage','barracks','archerlodge','gianthall']);
// Phase 2B implementation decisions (provisional balance): per-segment wall tiers.
export const WALL_TIERS=[
  {name:'Timber Wall',hp:300,upgrade:0,time:0},
  {name:'Stone Wall',hp:700,upgrade:150,time:6},
  {name:'Reinforced Wall',hp:1400,upgrade:400,time:10},
  {name:'Barbed Wall',hp:1800,upgrade:900,time:15,thorns:12},
  {name:'Archer Fence',hp:2400,upgrade:2200,time:25,thorns:12,turrets:true}
];
export const GATE_COST=120,TOWN_HALL_FLOOR=100;
// Phase 2C implementation decisions (provisional): cash-out share, and the small per-structure reward paid only on the continue path.
// Owner request: structures can be destroyed (never sold). No refund; the tile is freed once the collapse has played.
export const DEMOLISH_MS=3500;
// Each extra military home costs far more than the one before so soldier space cannot be spammed. Index = homes already owned of that type.
// How many of each building a village may own at Town Hall level 1..5 (the x/x on the Build cards). Cannons and Archer Towers also grow with the Hall but keep flat prices.
export const BUILD_LIMITS={cottage:[3,4,5,6,8],builderhut:[1,1,2,2,3],goldmine:[2,3,4,4,5],elixir:[2,3,3,4,5],storage:[1,1,2,2,3],barracks:[2,2,2,2,2],archerlodge:[2,2,2,2,2],gianthall:[2,2,2,2,2],cannon:[2,3,3,4,5],archertower:[1,2,2,3,4]};
// Each extra copy multiplies the price (index = copies already owned). Cannons and Archer Towers are deliberately absent: flat price.
Object.entries(BUILD_LIMITS).forEach(([k,t])=>{BUILDINGS[k].max=t[t.length-1];});
export const COST_GROWTH={cottage:1.7,builderhut:3,goldmine:2,elixir:2,storage:2.2};
export const HOME_COSTS={barracks:[600,6000],archerlodge:[650,6500],gianthall:[800,9000]};
// Owner request: troops may be placed anywhere on the battlefield outside the camp fence (plus a small safety margin), and nowhere inside it.
export const DEPLOY_PAD=0;
// Length of one step of a player raid, in seconds.
export const PVP_STEP=.05;
// Profile icons the player can wear; each new village is dealt one at random.
export const AVATAR_COUNT=10;
const randomAvatar=()=>1+Math.floor(Math.random()*AVATAR_COUNT);
// Owner request: players start with 1 gem and the tutorial makes them spend it on Skip all (a flat 1 gem for the whole training queue).
export const SKIP_ALL_COST=1;
// Owner request: the Wall build item buys ONE border around the whole village (one building, one health pool, one upgrade). Prices are per tier.
export const BORDER_WALL_COSTS=[500,1500,4000,9000,22000],BORDER_WALL_SECONDS=12;
// The border is one object with one health pool, so its HP per tier is large. Against 10 giants + 20 archers (about 1,180 damage per second) these last roughly 20 / 51 / 102 / 136 seconds.
export const BORDER_WALL_HP=[24000,60000,120000,160000,200000];
export const WALL_TURRETS=Object.freeze({damage:10,cooldown:1.5,range:.18,contactRange:.034});
// Rectangle coordinates may be battlefield-normalized or village tile coordinates.
export function wallCornerPositions(wall){const r=wall?.rect;if(!r)return[];return [{x:r.x0,y:r.y0},{x:r.x1,y:r.y0},{x:r.x1,y:r.y1},{x:r.x0,y:r.y1}];}
export const isBorderWall=b=>!!b?.perimeter;
// Owner decision: the gate is always in the middle of the side that faces the river (the north edge, upper-right on screen); the cursor only needs to be inside the village.
export function borderGate(size,x,y){return{side:'north',ratio:.5};}
export const gateIndex=(size,gate)=>Math.max(2,Math.min(size-2,Math.round(gate.ratio*size)));
export const LOOT_SHARE=.75,STRUCTURE_REWARD=.02;
// Phase 2D implementation decisions (provisional): civilian refuge. Villagers flee to the Town Hall after a staggered reaction delay; the unsheltered are exposed.
// Phase 2E implementation decisions (provisional): a broken camp stays in ruins until you rebuild it; its loot regrows slowly.
export const LOOT_REFILL_SECONDS=7200;
export const RECOVERY_FLOOR=3,RECOVERY_SECONDS=180,CIVILIAN_HP=30,CIVILIAN_SPEED=.05;
export const STARTER_ARMY={warrior:8,archer:4,giant:1};
export const TUTORIAL = [
  {title:'A new beginning',text:'Ten settlers have reached an empty clearing. A temporary arrival crew will help you raise your first home and Builders’ Hut.',action:'next',target:'village'},
  {title:'Welcome the supply caravan',text:'Claim the caravan’s 7,000 gold. This one-time gift funds your first village; builders and workers will bring it to life.',action:'supplies',supplies:'village',target:'supplies'},
  {title:'Raise your Town Hall',text:'Place the Town Hall and let the arrival crew work. Its Bank protects deposited gold. Later Town Hall upgrades expand your border and bank together.',action:'build',type:'townhall',target:'build'},
  {title:'A home for new arrivals',text:'Build a Settlers’ Cottage. Your ten founders have camp beds; each cottage houses four more citizens. Cottages cannot be upgraded; place another when you need more homes.',action:'build',type:'cottage',target:'build'},
  {title:'Give builders a workplace',text:'Build the Builders’ Hut. Once finished, your assigned citizens take over from the temporary arrival crew.',action:'build',type:'builderhut',target:'build'},
  {title:'Assign your two builders',text:'Select the Builders’ Hut and assign two available citizens. Each builder supports one construction or upgrade at a time.',action:'assign',type:'builderhut',required:2,target:'staff'},
  {title:'A source of gold',text:'Construct a Gold Mine. It needs a citizen assigned before it can produce gold.',action:'build',type:'goldmine',target:'build'},
  {title:'Put your mine to work',text:'Select the Gold Mine and assign one available citizen. An empty workplace shows a red alert and produces nothing.',action:'assign',type:'goldmine',required:1,target:'staff'},
  {title:'Earn your first gold',text:'Your staffed mine produces seven gold per second. Collect at least 70 gold to see the difference between stored output and your wallet.',action:'collect',resource:'gold',target:70},
  {title:'Discover elixir',text:'Build an Elixir Well. Gold constructs your settlement; elixir pays for training soldiers.',action:'build',type:'elixir',target:'build'},
  {title:'Staff the Elixir Well',text:'Assign a citizen to the completed Elixir Well. Citizens stay civilians when you give them a job.',action:'assign',type:'elixir',required:1,target:'staff'},
  {title:'Gather your first elixir',text:'Collect at least 30 elixir from the staffed well. You can move available citizens between jobs as your priorities change.',action:'collect',resource:'elixir',target:30},
  {title:'Build a Treasury',text:'Build a Treasury to increase resource capacity. Staffing enables its collection service; existing savings never disappear when a worker changes jobs.',action:'build',type:'storage',target:'build'},
  {title:'Assign a treasury keeper',text:'Assign one citizen to the Treasury. A staffed Treasury lets you gather from all collectors in one action.',action:'assign',type:'storage',required:1,target:'staff'},
  {title:'Deposit gold',text:'Open the Bank on your Town Hall and deposit 100 gold. Bank savings are separate from your wallet and stay safe. You can withdraw them when you need to spend.',action:'bank',target:'bank',amount:100},
  {title:'Prepare the training grounds',text:'Construct your Warrior Barracks. It houses and trains your Warriors.',action:'build',type:'barracks',target:'build'},
  {title:'Assign a training attendant',text:'Assign one civilian to the Warrior Barracks. The attendant operates training; the soldiers you recruit are a separate population.',action:'assign',type:'barracks',required:1,target:'staff'},
  {title:'A lodge for your archers',text:'Archers live and train in their own Archer Lodge. Build one; the Warrior Barracks no longer houses every role.',action:'build',type:'archerlodge',target:'build'},
  {title:'Assign an archery master',text:'Assign one civilian to the Archer Lodge. Without an attendant it cannot recruit archers.',action:'assign',type:'archerlodge',required:1,target:'staff'},
  {title:'Build the Giant Lodge',text:'Build the Giant Lodge. Giants take three spaces each, so this hall shelters fewer, mightier soldiers.',action:'build',type:'gianthall',target:'build'},
  {title:'Assign a giant keeper',text:'Assign one civilian to the Giant Lodge so it can train giants.',action:'assign',type:'gianthall',required:1,target:'staff'},
  {title:'A strong first defence',text:'Build a Cannon. It needs an operator just like a mine needs a worker.',action:'build',type:'cannon',target:'build'},
  {title:'Crew your cannon',text:'Assign one citizen to operate the Cannon. A red alert identifies any unstaffed working building.',action:'assign',type:'cannon',required:1,target:'staff'},
  {title:'Build an Archer Tower',text:'Construct an Archer Tower to add long-range protection.',action:'build',type:'archertower',target:'build'},
  {title:'Assign the watchkeeper',text:'Assign one citizen to the Archer Tower. Your village overview shows workers, available citizens and housing.',action:'assign',type:'archertower',required:1,target:'staff'},
  {title:'Wall in your village',text:'Choose Wall, then hover anywhere inside your village to preview a timber wall all around its border. The matching gate always sits in the middle of the side facing the river. Click to build the whole border for 500 gold. Walls need no workers.',action:'build',type:'wall',target:'build'},
  {title:'Upgrade your Gold Mine',text:'Upgrades make a building stronger and more productive. Select your Gold Mine and press Upgrade. Builders finish it while you carry on.',action:'upgrade',type:'goldmine',target:'upgrade'},
  {title:'Supplies for the expedition',text:'Your staffed settlement is ready. Claim 1,100 elixir from the expedition caravan to fund your first balanced army.',action:'supplies',supplies:'army',target:'supplies'},
  {title:'Raise your first army',text:'Train eight Warriors, four Archers and one Giant. Each staffed role home trains its own soldiers. Training takes a long time, so press Skip all: it spends the one gem your guide gives you here to finish the whole queue.',action:'train',required:STARTER_ARMY,target:'army'},
  {title:'A working settlement',text:'Your builders construct, your workers produce and your cottage welcomes settlers every two minutes while beds remain. Town Hall upgrades expand the border and protected bank capacity together.',action:'next',target:'village'},
  {title:'Reclaim the Goblin Outpost',text:'Open To battle, then choose exactly which soldiers march. Anyone you leave behind stays home to defend. Scout, deploy your Giant first, and win the raid.',action:'battle',target:'attack'},
  {title:'Your village goals',text:'Village goals are small challenges that pay you for playing. Open them to see what each one asks for and what it pays.',action:'goals',target:'goals'},
  {title:'Tutorial complete',text:'Keep your workplaces staffed, protect spare gold in the Bank and upgrade the Town Hall when you can afford a larger settlement.',action:'next',target:'village'}
];
const OLD_TUTORIAL_KEYS=['next:','supplies:village','build:townhall','build:goldmine','collect:gold','build:elixir','collect:elixir','build:storage','build:barracks','build:cannon','build:archertower','build:wall','supplies:army','train:','next:','battle:','next:'];
const STAFFED_TYPES=new Set(['goldmine','elixir','storage','barracks','archerlodge','gianthall','cannon','archertower']);
const CITIZEN_NAMES=['Mara','Tobin','Elowen','Bram','Nessa','Alden','Wren','Osric','Miri','Finn','Cora','Reed'];


const QUESTS=[
  {id:'collect',name:'A prosperous beginning',description:'Collect 300 resources from your village.',target:300,reward:200,resource:'gold',stat:'collected'},
  {id:'builder',name:'Room to grow',description:'Finish 3 new buildings.',target:3,reward:300,resource:'elixir',stat:'built'},
  {id:'army',name:'Strength in numbers',description:'Train 10 troops.',target:10,reward:350,resource:'gold',stat:'trained'},
  {id:'victory',name:'First light',description:'Win your first raid.',target:1,reward:5,resource:'gems',stat:'wins'},
  {id:'townhall',name:'A grander hall',description:'Upgrade your Town Hall.',target:1,reward:10,resource:'gems',stat:'hall'},
  {id:'upgrade',name:'A stronger foundation',description:'Complete 3 building upgrades.',target:3,reward:500,resource:'gold',stat:'upgraded'},
  {id:'conqueror',name:'Keeper of the valley',description:'Win 5 raids.',target:5,reward:15,resource:'gems',stat:'wins'}
];
export const SAVE_KEY='emberfall-village-v3-settlement-v1';
const LEGACY_SAVE_KEY='emberfall-village-v3',clone=x=>JSON.parse(JSON.stringify(x));
// Villages saved before this number are discarded once when the game opens (owner wipe, 2 December 2026).
export const WORLD_EPOCH=1;
// Text that cannot be read at all is left alone here: the game keeps a copy of it and asks the player.
export function wipeOldWorld(){try{for(const key of [SAVE_KEY,LEGACY_SAVE_KEY]){const raw=localStorage.getItem(key);if(raw===null)continue;let s;try{s=JSON.parse(raw);}catch{continue;}if(s&&s.epoch!==WORLD_EPOCH)localStorage.removeItem(key);}}catch{}}
export const UNREADABLE_KEY=SAVE_KEY+'-unreadable';
// Keep a copy of a save that would not open, without ever writing over an earlier, different copy.
function keepUnreadable(){try{const raw=localStorage.getItem(SAVE_KEY)??localStorage.getItem(LEGACY_SAVE_KEY);if(raw===null||raw===undefined)return false;
  for(let i=1;i<=20;i++){const key=i===1?UNREADABLE_KEY:UNREADABLE_KEY+'-'+i,held=localStorage.getItem(key);if(held===raw)break;if(held===null||held===undefined){localStorage.setItem(key,raw);break;}}return true;}catch{return true;}}
// The most the account server accepts for a resource.
export const MAX_RESOURCE=1e9;
let sequence=0;const uid=()=>`${Date.now().toString(36)}-${++sequence}`;

export class Game {
  constructor(){
    this.listeners=[];this.eventListeners=[];this.battle=null;this.saveElapsed=0;
    // A village that is stored but will not open must not be replaced: nothing is saved until the player chooses.
    this.unreadable=false;
    const stored=this.load();
    try{this.state=stored||this.fresh();if(!stored)this.unreadable=keepUnreadable();this.settle();}
    catch{this.unreadable=keepUnreadable();this.state=this.fresh();this.recovered=null;}
    this.save();
  }
  // Bring a freshly opened village up to the present.
  settle(){
    const away=(Date.now()-(this.state.savedAt||Date.now()))/1000;
    this.recoverWin();this.catchUp(away);this.reconcileTutorial();
  }
  // Time that passed while nothing was ticking: the game was closed, or its tab was in the background.
  catchUp(seconds){
    const elapsed=Math.min(3600,Math.max(0,seconds||0));
    const growthElapsed=this.state.buildings.filter(b=>b.type==='cottage').reduce((best,b)=>Math.max(best,b.constructingUntil?Math.max(0,(Date.now()-Math.max(Date.now()-elapsed*1000,b.constructingUntil))/1000):elapsed),0);
    this.completeTimers();this.produce(elapsed);this.growPopulation(growthElapsed);
  }
  // A page closed after the enemy Town Hall broke: the raid ends there, with what ending it then would have paid.
  recoverWin(){
    const r=this.state.pendingWin;delete this.state.pendingWin;this.recovered=null;
    if(!r||!CAMPAIGN[r.index]||![r.gold,r.elixir,r.trophies,r.stars].every(Number.isFinite))return;
    this.awardPractice(r);this.state.tutorialLost=false;this.progress('battle');this.recovered=r;
  }
  practiceReward(b,stars=b.stars){
    const win=!!b.objective,spoils=win?this.objectiveSpoils():null,structures=b.buildings.filter(v=>v.dead||v.broken).length,lf=b.lootFraction??1;
    // An unanswered choice counts as taking the loot and leaving.
    const cashedOut=!!b.cashedOut||win&&!b.objective.choice;
    return{index:b.enemy.id,win,stars,cashedOut,structures,
      gold:cashedOut?spoils.leave.gold:structures*Math.round(b.enemy.gold*lf*STRUCTURE_REWARD),
      elixir:cashedOut?spoils.leave.elixir:structures*Math.round(b.enemy.elixir*lf*STRUCTURE_REWARD),
      trophies:win?Math.round(b.enemy.trophies*stars/3):0};
  }
  awardPractice(r){
    this.gain('gold',r.gold);this.gain('elixir',r.elixir);this.state.trophies+=r.trophies;
    if(!r.win)return;
    (this.state.camps||(this.state.camps={}))[r.index]={broken:true,drainedAt:Date.now()};this.state.stats.wins++;this.state.completed[r.index]=Math.max(this.state.completed[r.index]||0,r.stars);this.addXP(100+r.stars*30);
  }
  // Stars the raid is worth right now.
  starsNow(b){if(!b.objective)return 0;const down=b.buildings.filter(v=>v.dead||v.broken).length;return 1+(Math.round(down/b.buildings.length*100)>=50?1:0)+(down===b.buildings.length&&b.defenders.every(v=>v.dead)?1:0);}
  fresh(){return {epoch:WORLD_EPOCH,avatar:randomAvatar(),version:3,tutorialVersion:8,settlementVersion:3,camps:{},jobQueue:[],citizens:Array.from({length:10},(_,i)=>({id:`founder-${i}`,name:CITIZEN_NAMES[i],job:null})),bankGold:0,arrivalProgress:0,guide:null,name:'Ashwood Village',villageNamed:false,gold:0,elixir:0,gems:0,trophies:0,level:1,xp:0,buildings:[],army:{warrior:0,archer:0,giant:0},queue:[],tutorial:0,supplies:{village:false,army:false},quests:[],completed:{},raidVisits:{},stats:{collected:0,collectedGold:0,collectedElixir:0,built:0,trained:0,wins:0,upgraded:0},settings:{sound:true},savedAt:Date.now()};}
  load(){try{
    // The empty-settlement campaign is a separate save. Older villages stay intact in their own keys.
    // Isolate the settlement schema from still-open pre-update tabs. Import the
    // old village only once; never write over or reread that legacy key afterward.
    const current=localStorage.getItem(SAVE_KEY);
    const s=JSON.parse(current===null?localStorage.getItem(LEGACY_SAVE_KEY):current);if(!s||s.version!==3||!Array.isArray(s.buildings)||!s.stats)return null;
    if(s.guide==='tom')s.guide='rowan'; // Retired guide: preserve the rest of the saved village.
    if(!['rowan','strudel','welix'].includes(s.guide))s.guide=null;
    s.name=typeof s.name==='string'&&s.name.trim()&&(s.name!=='Emberfall'||s.villageNamed===true)?s.name.trim().slice(0,24):'Ashwood Village';s.villageNamed=s.villageNamed??!!s.guide;
    if(!Number.isInteger(s.avatar)||s.avatar<1||s.avatar>AVATAR_COUNT)s.avatar=randomAvatar();
    s.raidVisits=s.raidVisits||{};s.supplies=s.supplies||{village:false,army:false};s.stats.collectedGold=s.stats.collectedGold||0;s.stats.collectedElixir=s.stats.collectedElixir||0;
    s.buildings.forEach(b=>{b.constructingUntil=b.constructingUntil||0;b.constructingStartedAt=b.constructingStartedAt||0;b.upgradingStartedAt=b.upgradingStartedAt||0;});
    this.migrateSettlement(s);this.migrateMilitary(s);this.migrateWalls(s);this.migrateTutorialUpgrade(s);this.migrateTutorialGoals(s);this.migrateCamps(s);this.cancelFixedHomeUpgrades(s);
    // Existing expansions are already settled; loading must never grant their arrival reward again.
    s.buildings.forEach(b=>{if(b.type==='townhall')b.populationLevel=Math.max(b.level||1,Number(b.populationLevel)||1);});
    // A page reload during a practice raid ends it: soldiers who were still standing come home.
    if(s.afield){for(const type of Object.keys(TROOPS))s.army[type]=(s.army[type]||0)+Math.max(0,Math.min(999,Math.floor(Number(s.afield[type])||0)));delete s.afield;}
    delete s.away; // Soldiers who had not been placed yet never left the army.
    return s;
  }catch{return null;}}

  migrateSettlement(s){
    if(s.settlementVersion>=1){s.citizens=Array.isArray(s.citizens)?s.citizens:[];s.bankGold=Number.isSafeInteger(s.bankGold)&&s.bankGold>=0?s.bankGold:0;s.arrivalProgress=Number.isFinite(s.arrivalProgress)?Math.max(0,s.arrivalProgress):0;return;}
    const oldStep=Math.max(0,Number(s.tutorial)||0),finished=oldStep>=17;
    const workplaces=s.buildings.filter(b=>!b.constructingUntil&&!b.ruined&&!b.queued&&STAFFED_TYPES.has(b.type));
    s.citizens=Array.from({length:Math.max(8,workplaces.length+2)},(_,i)=>({id:`founder-${i}`,name:CITIZEN_NAMES[i%CITIZEN_NAMES.length]+(i>=CITIZEN_NAMES.length?` ${Math.floor(i/CITIZEN_NAMES.length)+1}`:''),job:i<workplaces.length?workplaces[i].id:null}));
    s.legacyHousing=s.citizens.length;s.bankGold=0;s.arrivalProgress=0;s.settlementVersion=1;s.tutorialVersion=4;
    if(finished)s.tutorial=TUTORIAL.length;
    else if(oldStep<=2)s.tutorial=oldStep;
    else s.tutorial=TUTORIAL.findIndex(t=>t.action==='build'&&t.type==='cottage');
  }
  // Phase 2 migration: separate role homes. Existing troops, queue and resources are untouched.
  migrateMilitary(s){
    if(s.settlementVersion>=2)return;
    const oldLength=28,t=Math.max(0,Number(s.tutorial)||0);
    s.tutorial=t>=oldLength?TUTORIAL.length:t>=17?17:t;
    // Three role homes need two more attendants than the first slice; two more settlers join so nobody is stuck.
    while(s.citizens.length<10){const n=s.citizens.length;s.citizens.push({id:`founder-${n}`,name:CITIZEN_NAMES[n%CITIZEN_NAMES.length],job:null});}
    s.legacyHousing=Math.max(s.legacyHousing||0,s.citizens.length);
    s.settlementVersion=2;s.tutorialVersion=5;
  }
  // Phase 2B: decorative stone walls become timber-or-better individual segments; health fields are optional (missing = full).
  migrateCamps(s){s.buildings.forEach(b=>{if(b.perimeter)b.perimeter.gate={side:'north',ratio:.5};});if(TUTORIAL[s.tutorial]?.action==='train'&&!s.skipUsed&&(s.gems||0)<SKIP_ALL_COST)s.gems=SKIP_ALL_COST;s.camps=s.camps&&typeof s.camps==='object'?s.camps:{};s.jobQueue=Array.isArray(s.jobQueue)?s.jobQueue:[];}
  migrateTutorialUpgrade(s){if((s.tutorialVersion||0)>=7)return;const i=TUTORIAL.findIndex(t=>t.action==='upgrade');if(i>=0&&s.tutorial>=i&&s.tutorial<TUTORIAL.length)s.tutorial++;s.tutorialVersion=7;}
  // The goals lesson sits just before the last card: older saves at or past that point move on by one.
  migrateTutorialGoals(s){if((s.tutorialVersion||0)>=8)return;const i=TUTORIAL.findIndex(t=>t.action==='goals');if(i>=0&&s.tutorial>=i&&s.tutorial<TUTORIAL.length)s.tutorial++;s.tutorialVersion=8;}
  migrateWalls(s){if(s.settlementVersion>=3)return;s.buildings.forEach(b=>{if(b.type==='wall')b.level=Math.max(1,Math.min(WALL_TIERS.length,b.level||1));});s.settlementVersion=3;s.tutorialVersion=6;}
  // ---- Structure health, repair, ruins, gates (Phase 2B) ----
  maxLevel(b){return FIXED_HOME_TYPES.has(b.type)?1:b.type==='wall'?WALL_TIERS.length:5;}
  wallTier(b){return WALL_TIERS[Math.max(0,Math.min(WALL_TIERS.length,b.level||1))-1];}
  maxHealth(b){if(b.type==='wall')return Math.round(b.perimeter?BORDER_WALL_HP[Math.max(0,Math.min(BORDER_WALL_HP.length-1,(b.level||1)-1))]:this.wallTier(b).hp*(b.gate?.8:1));const d=BUILDINGS[b.type];return Math.round(d.hp*(1+.25*((b.level||1)-1)));}
  health(b){if(b.ruined)return 0;const max=this.maxHealth(b);return Number.isFinite(b.hp)?Math.max(0,Math.min(b.hp,max)):max;}
  investedValue(b){const d=BUILDINGS[b.type];if(b.perimeter)return BORDER_WALL_COSTS.slice(0,b.level||1).reduce((n,v)=>n+v,0);if(b.type==='wall')return d.cost+WALL_TIERS.slice(1,b.level).reduce((n,t)=>n+t.upgrade,0)+(b.gate?GATE_COST:0);let v=b.paid??d.cost;for(let l=1;l<(b.level||1);l++)v+=this.upgradeCost({...b,level:l});return v;}
  repairCost(b){if(!b||b.ruined)return 0;const max=this.maxHealth(b),missing=max-this.health(b);return missing<=0?0:Math.max(1,Math.ceil(missing/max*this.investedValue(b)*.6));}
  rebuildCost(b){return b?.ruined?Math.max(1,Math.ceil(this.investedValue(b)*.5)):0;}
  // Raid-damage hook used by the upcoming player-raid slice and tests. Town Hall never drops below its floor; others become ruins at 0.
  damageBuilding(id,amount){const b=this.state.buildings.find(b=>b.id===id);if(!b||b.ruined||!(amount>0))return this.result(false,'Nothing to damage.');const before=this.health(b);if(b.type==='townhall'){b.hp=Math.max(TOWN_HALL_FLOOR,before-amount);const objective=before>TOWN_HALL_FLOOR&&b.hp===TOWN_HALL_FLOOR;this.event('damaged',{building:b,amount:before-b.hp,objective});this.save();this.notify();return this.result(true,'Town Hall damaged.',{objective,hp:b.hp});}b.hp=Math.max(0,before-amount);if(b.hp>0){this.event('damaged',{building:b,amount:before-b.hp});this.save();this.notify();return this.result(true,'Damaged.',{destroyed:false,hp:b.hp});}
    b.ruined=true;b.hp=0;b.constructingUntil=0;b.upgradingUntil=0;b.upgradingStartedAt=0;this.state.citizens.forEach(c=>{if(c.job===b.id)c.job=null;});this.event('destroyed',{building:b});this.save();this.notify();return this.result(true,'Destroyed.',{destroyed:true,hp:0});}
  // One purchase walls the whole village. (x,y) is the cursor in tile units; it only decides where the decorative gate goes.
  buildBorderWall(x,y){this.completeTimers();if(!Number.isFinite(x)||!Number.isFinite(y))return this.result(false,'Hover inside your village to choose the gate.');const size=this.villageSize();if(x<0||y<0||x>size||y>size)return this.result(false,'Choose a spot inside your village.');
    if(this.state.buildings.some(b=>b.perimeter&&!b.demolishing))return this.result(false,'Your village already has a border wall. Select it to upgrade or repair it.');
    if(this.builderBusy())return this.result(false,'No builder is available. Assign citizens to the Builders’ Hut or let an active job finish.');
    const cost=BORDER_WALL_COSTS[0];if(this.state.gold<cost)return this.result(false,`You need ${cost} gold for the border wall.`);
    this.state.gold-=cost;const now=Date.now(),b={id:uid(),type:'wall',x:-1,y:-1,level:1,stored:0,perimeter:{gate:borderGate(size,x,y)},constructingStartedAt:now,constructingUntil:now+BORDER_WALL_SECONDS*1000,upgradingStartedAt:0,upgradingUntil:0};
    this.state.buildings.push(b);this.event('build',{building:b});this.save();this.notify();return this.result(true,`Border wall started. Your builders need ${BORDER_WALL_SECONDS} seconds.`,{building:b,duration:BORDER_WALL_SECONDS});}
  // Destroy a structure for good. There is no refund and no selling; the Town Hall can never be destroyed.
  destroyStructure(id){this.completeTimers();const b=this.state.buildings.find(b=>b.id===id);if(!b)return this.result(false,'Select a structure first.');if(this.battle?.status==='active')return this.result(false,'Finish the raid before destroying structures.');if(b.type==='townhall')return this.result(false,'The Town Hall is the heart of your village and cannot be destroyed.');if(b.demolishing)return this.result(false,'This structure is already being destroyed.');
    const wasRuin=!!b.ruined;b.ruined=true;b.hp=0;b.demolishing=true;b.constructingUntil=0;b.constructingStartedAt=0;b.upgradingUntil=0;b.upgradingStartedAt=0;b.queued=false;b.upgradeQueued=false;b.rebuilding=false;b.demolishAt=Date.now()+(wasRuin?0:DEMOLISH_MS);
    this.state.citizens.forEach(c=>{if(c.job===b.id)c.job=null;});this.state.jobQueue=(this.state.jobQueue||[]).filter(j=>j.id!==b.id);this.state.stats.destroyed=(this.state.stats.destroyed||0)+1;
    if(!wasRuin)this.event('destroyed',{building:b,demolished:true});this.completeTimers();this.save();this.notify();return this.result(true,wasRuin?'The ruins are cleared.':`${BUILDINGS[b.type].name} destroyed. Nothing is refunded.`);}
  repair(id){const b=this.state.buildings.find(b=>b.id===id);if(!b)return this.result(false,'Select a building.');if(b.ruined)return this.result(false,'This is a ruin. Rebuild it instead.');if(b.constructingUntil)return this.result(false,'Finish construction first.');const cost=this.repairCost(b);if(cost<=0)return this.result(false,'Nothing needs repairing.');if(this.state.gold<cost)return this.result(false,`You need ${cost} gold to repair this.`);this.state.gold-=cost;delete b.hp;this.event('repaired',{building:b});this.save();this.notify();return this.result(true,'Repaired to full health.',{cost});}
  rebuild(id){this.completeTimers();const b=this.state.buildings.find(b=>b.id===id);if(!b?.ruined||b.demolishing)return this.result(false,'Only ruins can be rebuilt.');if(this.builderBusy())return this.result(false,'No builder is available. Assign citizens to the Builders’ Hut or let an active job finish.');const cost=this.rebuildCost(b);if(this.state.gold<cost)return this.result(false,`You need ${cost} gold to rebuild.`);this.state.gold-=cost;const now=Date.now(),d=BUILDINGS[b.type];b.ruined=false;b.rebuilding=true;delete b.hp;b.constructingStartedAt=now;b.constructingUntil=now+(b.perimeter?BORDER_WALL_SECONDS:d.time)*1000;this.event('rebuildStart',{building:b});this.save();this.notify();return this.result(true,`${d.name} rebuilding started. Its level is kept.`,{cost});}
  setGate(id,on=true){const b=this.state.buildings.find(b=>b.id===id);if(!b||b.type!=='wall'||b.perimeter)return this.result(false,'Only separate wall segments can be fitted with a gate.');if(b.ruined||b.constructingUntil||b.upgradingUntil||b.queued||b.upgradeQueued)return this.result(false,'Finish the segment’s work first.');if(!!b.gate===!!on)return this.result(false,on?'This segment is already a gate.':'This segment is not a gate.');if(on){if(this.state.gold<GATE_COST)return this.result(false,`You need ${GATE_COST} gold for a gate.`);this.state.gold-=GATE_COST;b.gate=true;}else delete b.gate;if(Number.isFinite(b.hp))b.hp=Math.min(b.hp,this.maxHealth(b));this.event('gate',{building:b});this.save();this.notify();return this.result(true,on?'Gate fitted. Villagers and defenders pass; enemies must break it.':'Gate removed.');}
  // ---- Military homes, expeditions and home defense (provisional balance; see PHASE-2 notes) ----
  roleCapacity(role){const home=TROOP_HOME[role];return this.state.buildings.filter(b=>b.type===home&&!b.constructingUntil&&!b.ruined&&!b.queued).reduce((n,b)=>n+HOME_SPACE_PER_LEVEL[role],0);}
  roleUsed(role){return(this.state.army[role]||0)*TROOPS[role].space+this.state.queue.filter(q=>q.type===role).length*TROOPS[role].space;}
  roleHomeStatus(role){const homes=this.state.buildings.filter(b=>b.type===TROOP_HOME[role]),done=homes.filter(b=>!b.constructingUntil&&!b.ruined&&!b.queued);return{name:BUILDINGS[TROOP_HOME[role]].name,built:done.length>0,building:homes.length>0&&done.length===0,staffed:done.some(b=>this.buildingOperational(b)),capacity:this.roleCapacity(role),used:this.roleUsed(role)};}
  expeditionCapacity(){return 30+10*(this.townHallLevel()-1);}
  homeDefenseCapacity(){return 20+4*(this.townHallLevel()-1);}
  spaceOf(counts){return Object.entries(counts).reduce((n,[k,v])=>n+(TROOPS[k]?(v||0)*TROOPS[k].space:0),0);}
  // Troops currently away on an active expedition are unavailable to defend home.
  awayTroops(){const b=this.battle;return b&&b.status==='active'&&!b.spectator?clone(b.available):{warrior:0,archer:0,giant:0};}
  planExpedition(taking){
    const army=this.state.army,out={},errors=[];
    for(const k of Object.keys(TROOPS)){const n=Math.floor(Number(taking?.[k]??0));if(!Number.isFinite(n)||n<0){errors.push('Troop counts must be whole numbers.');out[k]=0;continue;}if(n>(army[k]||0))errors.push(`You only have ${army[k]||0} ${TROOPS[k].name}${(army[k]||0)===1?'':'s'} ready.`);out[k]=Math.min(n,army[k]||0);}
    const staying={};Object.keys(TROOPS).forEach(k=>staying[k]=(army[k]||0)-out[k]);
    const takingSpace=this.spaceOf(out),capacity=this.expeditionCapacity();
    if(takingSpace>capacity)errors.push(`Your expedition holds ${capacity} troop spaces; you chose ${takingSpace}.`);
    if(takingSpace===0)errors.push('Choose at least one soldier to take.');
    const roster=this.defenseRoster(staying),warnings=[];
    if(roster.space===0)warnings.push('No soldiers will stay home. Your village will be undefended.');
    else if(roster.space<this.homeDefenseCapacity()/4)warnings.push('Very few soldiers will stay home to defend.');
    if(roster.overflow>0)warnings.push(`${roster.overflow} space of staying soldiers exceeds your ${roster.capacity}-space home defence and will stand off duty.`);
    return{ok:!errors.length,errors,warnings,taking:out,staying,available:clone(army),takingSpace,capacity,defense:roster};
  }
  // Home defenders fill the defense cap in role order. Defenders who die stay dead (owner decision).
  defenseRoster(staying){
    const capacity=this.homeDefenseCapacity(),troops={warrior:0,archer:0,giant:0};let space=0;
    for(const k of['warrior','archer','giant']){const d=TROOPS[k].space;while(troops[k]<(staying[k]||0)&&space+d<=capacity){troops[k]++;space+=d;}}
    return{troops,space,capacity,overflow:this.spaceOf(staying)-space};
  }
  homeDefense(){const away=this.awayTroops(),staying={};Object.keys(TROOPS).forEach(k=>staying[k]=Math.max(0,(this.state.army[k]||0)-(away[k]||0)));return{staying,away,...this.defenseRoster(staying)};}
  populationSummary(){
    const citizens=this.state.citizens||[],assigned=citizens.filter(c=>c.job).length;
    const landBeds=2*Math.max(0,Math.min(5,this.state.buildings.find(b=>b.type==='townhall'&&!b.constructingUntil)?.level||1)-1);
    const housing=Math.max(10,this.state.legacyHousing||0)+landBeds+this.state.buildings.filter(b=>b.type==='cottage'&&!b.constructingUntil&&!b.ruined&&!b.queued).reduce(n=>n+4,0);
    return{total:citizens.length,assigned,available:citizens.length-assigned,housing,nextArrivalIn:citizens.length<housing&&this.state.buildings.some(b=>b.type==='cottage'&&!b.constructingUntil&&!b.ruined&&!b.queued)?Math.ceil(120-(this.state.arrivalProgress||0)):null};
  }
  settleTownHallExpansion(b,previousLevel){
    const settled=Math.max(1,Number(b.populationLevel)||previousLevel),levels=Math.max(0,b.level-settled);b.populationLevel=Math.max(settled,b.level);
    // Each newly completed expansion adds two beds and two real, unassigned settlers.
    // Commit the rewarded level before emitting events so re-entry cannot duplicate them.
    const count=Math.min(levels*2,Math.max(0,this.populationSummary().housing-this.state.citizens.length));
    for(let i=0;i<count;i++){const n=this.state.citizens.length,citizen={id:uid(),name:CITIZEN_NAMES[n%CITIZEN_NAMES.length]+(n>=CITIZEN_NAMES.length?` ${Math.floor(n/CITIZEN_NAMES.length)+1}`:''),job:null};this.state.citizens.push(citizen);this.event('citizenArrived',{citizen,expansion:true,building:b});}
  }
  // A killed citizen is gone for good: the job is freed and nothing restores them except normal growth and the small recovery floor.
  killCitizen(id){const i=this.state.citizens.findIndex(c=>c.id===id);if(i<0)return this.result(false,'No such citizen.');const[c]=this.state.citizens.splice(i,1);this.state.stats.citizenDeaths=(this.state.stats.citizenDeaths||0)+1;this.event('citizenDied',{citizen:c});this.reconcileTutorial();this.save();this.notify();return this.result(true,`${c.name} is lost.`);}
  growPopulation(dt){
    // Bounded recovery: a village reduced below the floor slowly receives refugees (up to the floor only), so it can never dead-end.
    if(this.state.citizens.length<RECOVERY_FLOOR){this.state.recoveryProgress=(this.state.recoveryProgress||0)+Math.max(0,Math.min(3600,dt));while(this.state.recoveryProgress>=RECOVERY_SECONDS&&this.state.citizens.length<RECOVERY_FLOOR){this.state.recoveryProgress-=RECOVERY_SECONDS;const n=this.state.citizens.length;this.state.citizens.push({id:uid(),name:CITIZEN_NAMES[(n+(this.state.stats.citizenDeaths||0))%CITIZEN_NAMES.length],job:null});this.event('citizenArrived',{citizen:this.state.citizens.at(-1),recovery:true});}}else this.state.recoveryProgress=0;
    const p=this.populationSummary();if(p.nextArrivalIn===null){this.state.arrivalProgress=0;return;}
    this.state.arrivalProgress=(this.state.arrivalProgress||0)+Math.max(0,Math.min(3600,dt));
    while(this.state.arrivalProgress>=120&&this.state.citizens.length<p.housing){this.state.arrivalProgress-=120;const n=this.state.citizens.length;this.state.citizens.push({id:uid(),name:CITIZEN_NAMES[n%CITIZEN_NAMES.length]+(n>=CITIZEN_NAMES.length?` ${Math.floor(n/CITIZEN_NAMES.length)+1}`:''),job:null});this.event('citizenArrived',{citizen:this.state.citizens.at(-1)});}
    if(this.state.citizens.length>=p.housing)this.state.arrivalProgress=0;
  }
  staffSlots(b){if(!b)return 0;return b.type==='builderhut'?2+Math.floor((b.level-1)/2):STAFFED_TYPES.has(b.type)?1:0;}
  staffCount(id){if(typeof id==='object')id=id?.id;return(this.state.citizens||[]).filter(c=>c.job===id).length;}
  buildingOperational(b){return!!b&&!b.constructingUntil&&!b.ruined&&!b.queued&&(this.staffSlots(b)===0||this.staffCount(b.id)>=(b.type==='builderhut'?1:this.staffSlots(b)));}
  builderCapacity(){const hut=this.state.buildings.find(b=>b.type==='builderhut'&&!b.constructingUntil&&!b.ruined&&!b.queued);return hut?Math.min(this.staffSlots(hut),this.staffCount(hut.id)):2;}
  get builderLimit(){return this.builderCapacity();}
  assignWorker(id){const b=this.state.buildings.find(b=>b.id===id);if(b?.ruined)return this.result(false,'Rebuild this ruin before assigning workers.');if(!b||b.constructingUntil)return this.result(false,'Finish this building before assigning workers.');if(this.staffCount(id)>=this.staffSlots(b))return this.result(false,'Every worker slot is filled.');const citizen=this.state.citizens.find(c=>!c.job);if(!citizen)return this.result(false,'No citizens are available. Reassign a worker or make room for new settlers.');citizen.job=id;this.reconcileTutorial();this.save();this.notify();this.event('staffChanged',{building:b});return this.result(true,`${citizen.name} is assigned to ${BUILDINGS[b.type].name}.`);}
  unassignWorker(id){const b=this.state.buildings.find(b=>b.id===id),citizen=this.state.citizens.find(c=>c.job===id);if(!b||!citizen)return this.result(false,'There is no worker to reassign.');if(b.type==='builderhut'&&this.builderCapacity()-1<this.builderJobs().length)return this.result(false,'This builder is needed by an active construction or upgrade. Let the job finish first.');citizen.job=null;this.save();this.notify();this.event('staffChanged',{building:b});return this.result(true,`${citizen.name} is available for another job.`);}
  townHallLevel(){return this.state.buildings.find(b=>b.type==='townhall'&&!b.constructingUntil&&!b.ruined&&!b.queued)?.level||1;}
  villageSize(){return 16+2*(this.townHallLevel()-1);}
  bankCapacity(){return this.state.buildings.some(b=>b.type==='townhall'&&!b.constructingUntil&&!b.ruined&&!b.queued)?1000*this.townHallLevel()**2:0;}
  bankDeposit(n){if(!Number.isSafeInteger(n)||n<=0)return this.result(false,'Enter a positive whole number of gold.');if(!this.bankCapacity())return this.result(false,'Finish the Town Hall to open your Bank.');if(this.battle?.status==='active')return this.result(false,'Finish your expedition before moving bank savings.');if(n>this.state.gold)return this.result(false,'There is not enough gold in your wallet.');if(n+this.state.bankGold>this.bankCapacity())return this.result(false,'The Bank has insufficient space. Upgrade the Town Hall to expand it.');this.state.gold-=n;this.state.bankGold+=n;this.reconcileTutorial();this.save();this.notify();this.event('bank',{amount:n});return this.result(true,`${n.toLocaleString()} gold moved into protected savings.`);}
  bankWithdraw(n){if(!Number.isSafeInteger(n)||n<=0)return this.result(false,'Enter a positive whole number of gold.');if(!this.bankCapacity())return this.result(false,'Finish the Town Hall to open your Bank.');if(this.battle?.status==='active')return this.result(false,'Finish your expedition before moving bank savings.');if(n>this.state.bankGold)return this.result(false,'There is not enough gold in the Bank.');if(this.state.gold+n>this.capacity())return this.result(false,'Your wallet has insufficient space.');this.state.bankGold-=n;this.state.gold+=n;this.save();this.notify();this.event('bank',{amount:-n});return this.result(true,`${n.toLocaleString()} gold withdrawn to your wallet.`);}

  // A battle is not saved, so remember who is still out at a practice camp and what a win there has earned;
  // load() marches them home and pays it after a reload. `away` are those still waiting to be placed.
  save(){if(this.unreadable)return;const b=this.battle;if(b&&!b.pvp&&!b.spectator){if(b.status==='active'){this.state.afield=b.units.reduce((n,u)=>{if(!u.dead)n[u.type]=(n[u.type]||0)+1;return n;},{});this.state.away={...b.available};if(b.objective)this.state.pendingWin=this.practiceReward(b,this.starsNow(b));else delete this.state.pendingWin;}else{delete this.state.afield;delete this.state.away;delete this.state.pendingWin;}}this.state.savedAt=Date.now();try{localStorage.setItem(SAVE_KEY,JSON.stringify(this.state));}catch{}}
  onChange(fn){this.listeners.push(fn);return()=>this.listeners=this.listeners.filter(f=>f!==fn);}
  onEvent(fn){this.eventListeners.push(fn);return()=>this.eventListeners=this.eventListeners.filter(f=>f!==fn);}
  notify(){this.listeners.forEach(fn=>fn(this.state));}
  event(type,data={}){this.eventListeners.forEach(fn=>fn({type,...data}));}
  result(ok,message,extra={}){return {ok,message,...extra};}
  capacity(){return [10000,20000,50000,120000,250000][this.townHallLevel()-1]+this.state.buildings.filter(b=>b.type==='storage'&&!b.constructingUntil&&!b.ruined&&!b.queued).reduce((n,b)=>n+b.level*5000,0);}
  armySize(){return Object.entries(this.state.army).reduce((n,[k,v])=>n+v*TROOPS[k].space,0)+this.state.queue.reduce((n,q)=>n+TROOPS[q.type].space,0);}
  armyCapacity(){return Object.keys(TROOPS).reduce((n,k)=>n+this.roleCapacity(k),0);}
  builderJobs(){return this.state.buildings.filter(b=>b.constructingUntil||b.upgradingUntil);}
  builderBusy(){return this.builderJobs().length>=this.builderLimit;}
  upgradeCost(b){if(b.type==='wall')return b.perimeter?BORDER_WALL_COSTS[b.level]??Infinity:WALL_TIERS[b.level]?.upgrade??Infinity;if(b.type==='townhall')return[5000,20000,50000,120000][b.level-1]||Infinity;return Math.round(BUILDINGS[b.type].cost*(b.level+1)*.8);}
  gain(resource,n){this.state[resource]=Math.max(this.state[resource],Math.min(resource==='gold'||resource==='elixir'?this.capacity():Infinity,this.state[resource]+n));}
  addXP(n){this.state.xp+=n;this.state.level=1+Math.floor(this.state.xp/500);}
  progress(action){if(TUTORIAL[this.state.tutorial]?.action===action){this.state.tutorial++;this.event('tutorial',{step:this.state.tutorial});this.reconcileTutorial();}}
  reconcileTutorial(){
    if(!this.state.guide)return false;let changed=false;
    for(let i=0;i<TUTORIAL.length;i++){
      const t=TUTORIAL[this.state.tutorial];if(!t)break;
      if(t.action==='train'&&!this.state.skipUsed&&!this.state.trainGem){this.state.trainGem=true;this.state.gems=Math.max(this.state.gems||0,SKIP_ALL_COST);changed=true;}
      let done=false;
      if(t.action==='build')done=this.state.buildings.some(b=>b.type===t.type&&!b.constructingUntil&&!b.ruined&&!b.queued);
      if(t.action==='assign')done=this.state.buildings.some(b=>b.type===t.type&&!b.constructingUntil&&!b.ruined&&!b.queued&&this.staffCount(b.id)>=t.required);
      if(t.action==='collect')done=this.state.stats[t.resource==='gold'?'collectedGold':'collectedElixir']>=t.target;
      if(t.action==='supplies')done=!!this.state.supplies[t.supplies];
      if(t.action==='bank')done=this.state.bankGold>=t.amount;
      if(t.action==='upgrade')done=this.state.buildings.some(b=>b.type===t.type&&b.level>=2&&!b.upgradingUntil&&!b.upgradeQueued&&!b.ruined);
      if(t.action==='train')done=this.starterArmyReady();
      if(!done)break;
      this.state.tutorial++;changed=true;this.event('tutorial',{step:this.state.tutorial});
    }
    if(changed)this.save();return changed;
  }

  missingStarterBuildings(){return STARTER_BUILDINGS.filter(type=>!this.state.buildings.some(b=>b.type===type&&!b.constructingUntil&&!b.ruined&&!b.queued));}
  settlementReady(){return this.missingStarterBuildings().length===0;}
  starterArmyReady(){return Object.entries(STARTER_ARMY).every(([type,count])=>this.state.army[type]>=count);}
  claimSupplies(kind='village'){
    const step=TUTORIAL[this.state.tutorial];
    if(!['village','army'].includes(kind)||step?.action!=='supplies'||step.supplies!==kind)return this.result(false,'Follow your guide to the next supply caravan.');
    if(this.state.supplies[kind])return this.result(false,'This supply caravan has already been claimed.');
    if(kind==='army'&&!this.settlementReady())return this.result(false,'Finish the essential buildings before claiming expedition supplies.');
    const gold=kind==='village'?7000:0,elixir=kind==='army'?1100:0;
    this.state.supplies[kind]=true;this.gain('gold',gold);this.gain('elixir',elixir);this.event('supplies',{kind,gold,elixir});this.progress('supplies');this.save();this.notify();
    return this.result(true,kind==='village'?'The caravan delivered 7,000 gold. Your first foundation awaits.':'The expedition caravan delivered 1,100 elixir. Time to train your army.',{gold,elixir});
  }

  chooseGuide(id){if(!['rowan','strudel','welix'].includes(id))return this.result(false,'Choose a village guide.');this.state.guide=id;this.reconcileTutorial();this.save();this.notify();return this.result(true,'Your guide is ready.');}
  setVillageName(value){
    const name=typeof value==='string'?value.trim().replace(/\s+/g,' '):'';
    if([...name].length<2||[...name].length>24)return this.result(false,'Choose a village name between 2 and 24 characters.');
    if(!/^[\p{L}\p{N}][\p{L}\p{M}\p{N} '\u2019-]*$/u.test(name))return this.result(false,'Use letters, numbers, spaces, apostrophes or hyphens.');
    this.state.name=name;this.state.villageNamed=true;this.save();this.notify();return this.result(true,'Your village has its name.');
  }
  selectBuilding(id){const b=this.state.buildings.find(b=>b.id===id);if(b?.type==='townhall'&&!b.constructingUntil&&!b.ruined&&!b.queued){this.progress('select');this.save();this.notify();}return b;}
  tutorialNext(){if(TUTORIAL[this.state.tutorial]?.action==='next'){this.state.tutorial++;this.event('tutorial',{step:this.state.tutorial});this.reconcileTutorial();this.save();this.notify();}return this.result(true,'');}
  // Terminal commands (owner request: available to everyone). Returns null for text that is not a command.
  command(line){
    const parts=String(line).trim().replace(/^\$\s*/,'').split(/\s+/);if(parts[0].toLowerCase()!=='sudo')return null;
    const verb=(parts[1]||'').toLowerCase();
    if(verb==='skip-tutorial'&&parts.length===2)return this.finishTutorial();
    if(verb==='unlock-raids'&&parts.length===2)return this.unlockRaids();
    if(verb==='give'||verb==='remove'){
      const resource={gold:'gold',elixir:'elixir',elixr:'elixir',gem:'gems',gems:'gems'}[(parts[2]||'').toLowerCase()],m=/^(\d+(?:\.\d+)?)([kmb])?$/i.exec((parts[3]||'').replace(/,/g,''));
      const amount=m?Math.floor(Number(m[1])*({k:1e3,m:1e6,b:1e9}[(m[2]||'').toLowerCase()]||1)):0;
      if(!resource||amount<1||parts.length!==4)return this.result(false,`Usage: $sudo ${verb} gold|elixir|gems amount (for example 500, 5k, 2m)`);
      const before=this.state[resource]||0;this.state[resource]=verb==='give'?Math.max(before,Math.min(MAX_RESOURCE,before+amount)):Math.max(0,before-amount);this.save();this.notify();
      const change=Math.abs(this.state[resource]-before);
      if(!change)return this.result(true,verb==='give'?`You already hold the most ${resource} possible.`:`You have no ${resource} to remove.`);
      return this.result(true,`${verb==='give'?'Added':'Removed'} ${change.toLocaleString('en-US')} ${resource}.`);
    }
    return this.result(false,'Unknown command. Try $sudo give gold 5k, $sudo remove gems 10, $sudo skip-tutorial or $sudo unlock-raids');
  }
  // Counts all five practice raids as won (skipping the tutorial first if needed), so player raids open.
  unlockRaids(){
    if(!this.state.guide)return this.result(false,'Choose a guide first.');
    if(this.battle)return this.result(false,'Return from your raid first.');
    if(this.state.tutorial<TUTORIAL.length){const skipped=this.finishTutorial();if(!skipped.ok)return skipped;}
    for(let i=0;i<CAMPAIGN.length;i++)this.state.completed[i]=this.state.completed[i]||1;
    this.save();this.notify();
    const missing=this.missingStarterBuildings();
    if(missing.length)return this.result(true,`Practice raids marked as won. Rebuild these to raid players: ${missing.map(type=>BUILDINGS[type].name).join(', ')}.`);
    return this.result(true,'Player raids unlocked. Log in to an account, then open Campaign.');
  }
  // Skipping hands over what the tutorial would have left you with: the starter buildings, staff, a small army and some savings.
  finishTutorial(){
    if(!this.state.guide)return this.result(false,'Choose a guide first.');
    if(this.battle)return this.result(false,'Return from your raid first.');
    if(this.state.tutorial>=TUTORIAL.length)return this.result(false,'The tutorial is already finished.');
    const listeners=this.eventListeners;this.eventListeners=[];
    const wallet={gold:this.state.gold,elixir:this.state.elixir};
    const finishJobs=()=>{for(let pass=0;pass<4;pass++){for(const b of this.state.buildings){if(b.constructingUntil)b.constructingUntil=1;if(b.upgradingUntil)b.upgradingUntil=1;}this.completeTimers();}};
    const staff=type=>{const need=Math.max(0,...TUTORIAL.filter(t=>t.action==='assign'&&t.type===type).map(t=>t.required));for(const b of this.state.buildings.filter(v=>v.type===type))while(this.staffCount(b.id)<need&&this.assignWorker(b.id).ok);};
    try{
      finishJobs();
      for(const type of STARTER_BUILDINGS){
        const ruin=this.state.buildings.find(b=>b.type===type&&b.ruined);
        if(ruin){ruin.ruined=false;ruin.demolishing=false;delete ruin.hp;}
        if(this.missingStarterBuildings().includes(type)){
          this.state.gold=MAX_RESOURCE;this.state.elixir=MAX_RESOURCE;const size=this.villageSize();
          if(type==='wall')this.buildBorderWall(size/2,size/2);
          else{const spot=this.freeSpot(type);if(spot)this.build(type,spot.x,spot.y);}
          finishJobs();
        }
        staff(type);
      }
    }finally{this.eventListeners=listeners;this.state.gold=Math.max(wallet.gold,2000);this.state.elixir=Math.max(wallet.elixir,600);}
    this.state.queue=[];for(const [type,count] of Object.entries(STARTER_ARMY))this.state.army[type]=Math.max(this.state.army[type]||0,count);
    this.state.supplies={village:true,army:true};this.state.skipUsed=true;this.state.trainGem=true;this.state.tutorialLost=false;this.state.tutorial=TUTORIAL.length;
    this.save();this.event('tutorial',{step:this.state.tutorial});this.notify();
    return this.result(true,'Tutorial skipped. Your starter village is ready.');
  }
  // Nearest open patch to the middle of the village, keeping a one-tile lane around it when there is room.
  freeSpot(type){const size=BUILDINGS[type].size,span=this.villageSize(),mid=(span-size)/2,spots=[];for(let x=0;x<=span-size;x++)for(let y=0;y<=span-size;y++)if(this.canPlace(type,x,y))spots.push({x,y,d:Math.hypot(x-mid,y-mid)});spots.sort((a,b)=>a.d-b.d);const roomy=spots.find(p=>!this.state.buildings.some(b=>!b.perimeter&&p.x-1<b.x+BUILDINGS[b.type].size&&p.x+size+1>b.x&&p.y-1<b.y+BUILDINGS[b.type].size&&p.y+size+1>b.y));return roomy||spots[0]||null;}
  skipTutorial(){this.state.tutorial=TUTORIAL.length;this.save();this.notify();}
  restartTutorial(){this.state.tutorial=0;this.save();this.notify();}
  canPlace(type,x,y,ignoreId){const d=BUILDINGS[type];if(!d||!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x+d.size>this.villageSize()||y+d.size>this.villageSize())return false;return !this.state.buildings.some(b=>b.id!==ignoreId&&x<b.x+BUILDINGS[b.type].size&&x+d.size>b.x&&y<b.y+BUILDINGS[b.type].size&&y+d.size>b.y);}
  buildLimit(type){const d=BUILDINGS[type],t=BUILD_LIMITS[type];if(!t)return d.max;return Math.min(d.max,t[Math.max(0,Math.min(t.length,this.townHallLevel())-1)]);}
  buildCost(type){const d=BUILDINGS[type],table=HOME_COSTS[type],growth=COST_GROWTH[type];const n=this.state.buildings.filter(b=>b.type===type).length;if(!table&&growth)return n?Math.round(d.cost*Math.pow(growth,n)/50)*50:d.cost;if(!table)return d.cost;return table[n]??Math.round(table[table.length-1]*Math.pow(1.4,n-table.length+1)/50)*50;}
  build(type,x,y){
    this.completeTimers();const d=BUILDINGS[type];if(!d)return this.result(false,'Unknown building.');
    if(this.state.buildings.filter(b=>b.type===type).length>=this.buildLimit(type))return this.result(false,`You have reached the ${d.name} limit${this.buildLimit(type)<d.max?' for your Town Hall level. Upgrade the Town Hall to build more':''}.`);
    const queue=type==='wall'&&this.builderBusy();
    if(type!=='wall'&&this.builderBusy())return this.result(false,'No builder is available. Assign citizens to the Builders’ Hut or let an active job finish.');
    if(!this.canPlace(type,x,y))return this.result(false,'Choose an empty patch of land.');
    const price=this.buildCost(type);if(this.state[d.resource]<price)return this.result(false,`You need ${price} ${d.resource}.`);
    this.state[d.resource]-=price;const now=Date.now();
    const b={id:uid(),type,x,y,level:1,paid:price,stored:0,constructingStartedAt:queue?0:now,constructingUntil:queue?0:now+d.time*1000,upgradingStartedAt:0,upgradingUntil:0};
    if(queue){b.queued=true;(this.state.jobQueue||(this.state.jobQueue=[])).push({id:b.id,kind:'build'});}
    this.state.buildings.push(b);this.event('build',{building:b});this.save();this.notify();
    return this.result(true,queue?`${d.name} foundation laid. It waits for a free builder.`:`${d.name} construction started. Your builders need ${d.time} seconds.`,{building:b,duration:d.time,queued:queue});
  }
  move(id,x,y){const b=this.state.buildings.find(b=>b.id===id);if(b?.perimeter)return this.result(false,'The border wall follows your village edge and cannot be moved.');if(b?.constructingUntil||b?.upgradingUntil||b?.queued||b?.upgradeQueued)return this.result(false,'Wait for the builders to finish before moving this building.');if(!b||!this.canPlace(b.type,x,y,id))return this.result(false,'Choose an empty patch of land.');b.x=x;b.y=y;this.save();this.notify();return this.result(true,'Building moved.');}
  upgrade(id){
    this.completeTimers();const b=this.state.buildings.find(b=>b.id===id);if(!b)return this.result(false,'Select a building.');
    if(b.constructingUntil||b.queued)return this.result(false,'Finish construction before upgrading this building.');if(b.upgradeQueued)return this.result(false,'This segment is already waiting for a builder to upgrade it.');if(b.upgradingUntil)return this.result(false,'This building is already being upgraded.');
    if(b.ruined)return this.result(false,'Rebuild this ruin before upgrading it.');if(b.level>=this.maxLevel(b))return this.result(false,'This building is at its maximum level.');if(this.builderBusy())return this.result(false,'No builder is available. Assign citizens to the Builders’ Hut or let an active job finish.');
    const cost=this.upgradeCost(b),d=BUILDINGS[b.type];if(this.state.gold<cost)return this.result(false,`You need ${cost} gold to upgrade.`);
    this.state.gold-=cost;b.upgradingStartedAt=Date.now();b.upgradingUntil=b.upgradingStartedAt+(b.type==='wall'?WALL_TIERS[b.level].time:b.type==='townhall'?60:d.time)*(b.type==='wall'?1:b.level)*1000;this.event('upgradeStart',{building:b});this.save();this.notify();return this.result(true,`${d.name} upgrade started.`);
  }
  rushConstruction(id){return this.rushBuilding(id,'constructingUntil','construction');}
  rushUpgrade(id){return this.rushBuilding(id,'upgradingUntil','upgrade');}
  rushBuilding(id,key,label){this.completeTimers();const b=this.state.buildings.find(b=>b.id===id),now=Date.now();if(!b?.[key])return this.result(false,`This building has no active ${label}.`);if(key==='upgradingUntil'&&b.level>=this.maxLevel(b)){b.upgradingUntil=0;this.save();this.notify();return this.result(false,'This building is already at its maximum level.');}const cost=Math.max(1,Math.ceil((b[key]-now)/5000));if(this.state.gems<cost)return this.result(false,`You need ${cost} gems to finish this ${label}.`,{cost});this.state.gems-=cost;b[key]=now;this.completeTimers();return this.result(true,`${BUILDINGS[b.type].name} ${label} completed!`,{cost});}
  collect(id){
    const treasuries=this.state.buildings.filter(b=>b.type==='storage'&&!b.constructingUntil&&!b.ruined&&!b.queued);if(!id&&treasuries.length&&!treasuries.some(b=>this.buildingOperational(b)))return this.result(false,'Assign a treasury keeper to Collect all, or collect from an individual producer.');
    let total=0;const list=id?this.state.buildings.filter(b=>b.id===id):this.state.buildings;
    list.forEach(b=>{if(b.constructingUntil||b.ruined||!BUILDINGS[b.type].production)return;const n=Math.floor(b.stored||0),resource=b.type==='goldmine'?'gold':'elixir',actual=Math.min(n,this.capacity()-this.state[resource]);
      if(actual>0){this.gain(resource,actual);b.stored-=actual;total+=actual;this.state.stats[resource==='gold'?'collectedGold':'collectedElixir']+=actual;this.event('collect',{building:b,amount:actual,resource});}
    });
    if(total){this.state.stats.collected+=total;const step=TUTORIAL[this.state.tutorial];if(step?.action==='collect'&&this.state.stats[step.resource==='gold'?'collectedGold':'collectedElixir']>=step.target)this.progress('collect');this.save();this.notify();return this.result(true,`Collected ${total.toLocaleString()} resources!`,{amount:total});}
    const full=['gold','elixir'].filter(resource=>this.state[resource]>=this.capacity()&&list.some(b=>!b.constructingUntil&&!b.ruined&&BUILDINGS[b.type].production&&(b.type==='goldmine'?'gold':'elixir')===resource&&Math.floor(b.stored||0)>0));
    if(full.length)return this.result(false,`Your ${full.join(' and ')} storage is full. Spend some or build a Treasury to collect more.`);
    return this.result(false,'Your collectors are filling up. Check back shortly.');
  }

  train(type,count=1){const d=TROOPS[type];count=Math.max(1,Math.min(20,Math.floor(count)));if(!d)return this.result(false,'Choose a troop.');const home=this.roleHomeStatus(type);if(!home.built)return this.result(false,home.building?`Your ${home.name} is still under construction.`:`Build a ${home.name} to train ${d.name}s.`);if(!home.staffed)return this.result(false,`Assign a citizen to the ${home.name} before training.`);if(home.used+d.space*count>home.capacity)return this.result(false,`Your ${home.name} is full (${home.used} / ${home.capacity} spaces). Build another matching home for more room.`);if(this.state.elixir<d.cost*count)return this.result(false,`You need ${d.cost*count} elixir.`);this.state.elixir-=d.cost*count;let readyAt=Math.max(Date.now(),...this.state.queue.map(q=>q.readyAt));for(let i=0;i<count;i++){readyAt+=d.time*1000;this.state.queue.push({id:uid(),type,readyAt});}this.save();this.notify();return this.result(true,`${count} ${d.name}${count>1?'s':''} added to the training queue.`);}
  rushTraining(){this.completeTimers();if(!this.state.queue.length)return this.result(false,'There are no troops waiting to train.');const now=Date.now(),cost=SKIP_ALL_COST;if(this.state.gems<cost)return this.result(false,`You need ${cost} gem to skip the queue.`,{cost});this.state.gems-=cost;this.state.skipUsed=true;this.state.queue.forEach(q=>q.readyAt=now);this.completeTimers();return this.result(true,'The whole queue finished training!',{cost});}
  produce(dt){const now=Date.now(),start=now-dt*1000;this.state.buildings.forEach(b=>{const d=BUILDINGS[b.type];if(!d.production||b.upgradingUntil||!this.buildingOperational(b))return;const active=b.constructingUntil?Math.max(0,(now-Math.max(start,b.constructingUntil))/1000):dt;if(active)b.stored=Math.min(d.capacity*b.level,(b.stored||0)+d.production*b.level*active);});}
  cancelFixedHomeUpgrades(state=this.state){
    let changed=false;for(const b of state.buildings){if(!FIXED_HOME_TYPES.has(b.type)||(!b.upgradingUntil&&!b.upgradeQueued))continue;
      // Active upgrades used this exact historic price. Queued home upgrades were
      // never supported, so refund them only when a recorded payment exists.
      const recorded=Number.isSafeInteger(b.upgradePaidGold)&&b.upgradePaidGold>=0?b.upgradePaidGold:null,refund=recorded??(b.upgradingUntil&&b.level>=1&&b.level<5?Math.round(BUILDINGS[b.type].cost*(b.level+1)*.8):0);
      state.gold+=refund;b.upgradingUntil=0;b.upgradingStartedAt=0;b.upgradeQueued=false;delete b.upgradePaidGold;state.jobQueue=(state.jobQueue||[]).filter(j=>j.id!==b.id);changed=true;
    }return changed;
  }
  completeTimers(){const now=Date.now();let changed=this.cancelFixedHomeUpgrades();this.state.buildings.forEach(b=>{
    if(b.constructingUntil&&b.constructingUntil<=now){b.constructingUntil=0;b.completedAt=now;if(b.rebuilding){b.rebuilding=false;delete b.hp;this.event('rebuilt',{building:b});changed=true;return;}this.state.stats.built++;this.addXP(30);if(TUTORIAL[this.state.tutorial]?.action==='build'&&TUTORIAL[this.state.tutorial].type===b.type)this.progress('build');this.event('constructed',{building:b});changed=true;}
    if(b.upgradingUntil&&b.upgradingUntil<=now){b.upgradingUntil=0;changed=true;if(b.level>=this.maxLevel(b))return;const previousLevel=b.level;b.level++;delete b.hp;b.completedAt=now;this.state.stats.upgraded++;this.addXP(60);if(b.type==='townhall'){this.settleTownHallExpansion(b,previousLevel);}this.event('upgrade',{building:b});this.reconcileTutorial();}
  });const gone=this.state.buildings.filter(b=>b.demolishAt&&b.demolishAt<=now);if(gone.length){this.state.buildings=this.state.buildings.filter(b=>!gone.includes(b));gone.forEach(b=>this.event('demolished',{building:b}));changed=true;}if(this.startQueuedJobs(now))changed=true;const hold=TUTORIAL[this.state.tutorial]?.action==='train'&&!this.state.skipUsed;const completed=this.state.queue.filter(q=>q.readyAt<=now&&!hold);this.state.queue=this.state.queue.filter(q=>q.readyAt>now||hold);completed.forEach(q=>{this.state.army[q.type]++;this.state.stats.trained++;if(this.starterArmyReady())this.progress('train');this.event('trained',{troop:q.type});changed=true;});if(changed){this.save();this.notify();}}
  // Wall foundations and batch upgrades wait here (gold already paid) and start in order as builders free up.
  startQueuedJobs(now){let changed=false;const q=this.state.jobQueue;if(!q?.length)return false;while(q.length&&!this.builderBusy()){const job=q.shift(),b=this.state.buildings.find(x=>x.id===job.id);if(!b)continue;if(job.kind==='build'&&b.queued){b.queued=false;b.constructingStartedAt=now;b.constructingUntil=now+BUILDINGS[b.type].time*1000;this.event('build',{building:b});changed=true;}else if(job.kind==='upgrade'&&b.upgradeQueued){b.upgradeQueued=false;b.upgradingStartedAt=now;b.upgradingUntil=now+WALL_TIERS[b.level].time*1000;this.event('upgradeStart',{building:b});changed=true;}}return changed;}
  // Connected run of wall segments (4-neighbour), nearest first starting from the selected one.
  connectedWalls(id){const start=this.state.buildings.find(b=>b.id===id&&b.type==='wall'&&!b.ruined);if(!start)return[];if(start.perimeter)return[start];const at=new Map(this.state.buildings.filter(b=>b.type==='wall'&&!b.ruined).map(b=>[`${b.x},${b.y}`,b])),seen=new Set([start.id]),out=[start];for(let i=0;i<out.length;i++){const c=out[i];for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=at.get(`${c.x+dx},${c.y+dy}`);if(n&&!seen.has(n.id)){seen.add(n.id);out.push(n);}}}return out;}
  wallUpgradeable(b){return!!b&&b.type==='wall'&&!b.perimeter&&!b.ruined&&!b.constructingUntil&&!b.queued&&!b.upgradingUntil&&!b.upgradeQueued&&b.level<WALL_TIERS.length;}
  // Batch upgrade: each listed segment goes up one tier. Total gold is charged up front; segments start as builders allow and the rest queue.
  upgradeWalls(ids){this.completeTimers();const list=[...new Set(ids)].map(id=>this.state.buildings.find(b=>b.id===id)).filter(b=>this.wallUpgradeable(b));if(!list.length)return this.result(false,'None of those wall segments can be upgraded right now.');const cost=list.reduce((n,b)=>n+this.upgradeCost(b),0);if(this.state.gold<cost)return this.result(false,`You need ${cost} gold for ${list.length} segment${list.length>1?'s':''}.`,{cost});this.state.gold-=cost;const now=Date.now();let started=0,queued=0;for(const b of list){if(!this.builderBusy()){b.upgradingStartedAt=now;b.upgradingUntil=now+WALL_TIERS[b.level].time*1000;started++;this.event('upgradeStart',{building:b});}else{b.upgradeQueued=true;(this.state.jobQueue||(this.state.jobQueue=[])).push({id:b.id,kind:'upgrade'});queued++;}}this.save();this.notify();return this.result(true,`${list.length} wall segment${list.length>1?'s':''} upgrading for ${cost} gold${queued?` (${started} started, ${queued} waiting for builders)`:''}.`,{cost,started,queued,count:list.length});}
  questProgress(q){return q.stat==='hall'?this.townHallLevel()-1:this.state.stats[q.stat]||0;}
  getQuests(){return QUESTS.map(q=>({...q,progress:Math.min(q.target,this.questProgress(q)),claimed:this.state.quests.includes(q.id)}));}
  tutorialGoals(){if(TUTORIAL[this.state.tutorial]?.action==='goals'){this.progress('goals');this.save();this.notify();}return this.result(true,'');}
  claimQuest(id){const q=QUESTS.find(q=>q.id===id);if(!q||this.state.quests.includes(id)||this.questProgress(q)<q.target)return this.result(false,'Complete this goal first.');if(q.resource!=='gems'&&this.state[q.resource]+q.reward>this.capacity())return this.result(false,`Your ${q.resource} storage is too full for this reward. Spend some, then claim it.`);this.state.quests.push(id);this.gain(q.resource,q.reward);this.addXP(75);this.save();this.notify();return this.result(true,`Goal complete! +${q.reward} ${q.resource}.`);}
  // Campaign camp memory: a won camp is broken (cannot be raided until rebuilt) and its stores are drained, then regrow linearly.
  campState(index){const c=this.state.camps?.[index]||{},refill=c.drainedAt?Math.max(0,Math.min(1,(Date.now()-c.drainedAt)/(LOOT_REFILL_SECONDS*1000))):1;return{broken:!!c.broken,loot:refill,refillIn:refill>=1?0:Math.ceil(LOOT_REFILL_SECONDS*(1-refill))};}
  resetCamp(index){index=Number(index);if(!CAMPAIGN[index])return this.result(false,'Unknown camp.');if(this.battle?.status==='active')return this.result(false,'Finish the current battle first.');const c=this.state.camps?.[index];if(!c?.broken)return this.result(false,'This camp is already standing.');c.broken=false;this.save();this.event('campReset',{index});this.notify();return this.result(true,`${CAMPAIGN[index].name} has been rebuilt by its defenders. Its stores are still recovering.`);}
  campaignUnlocked(index){return index===0||!!this.state.completed[index-1];}
  startBattle(index=0,taking){index=Number(index);if(!this.settlementReady())return this.result(false,'Complete your settlement before starting an expedition. Missing: '+this.missingStarterBuildings().map(type=>BUILDINGS[type].name).join(', ')+'.');if(this.battle?.status==='active')return this.result(false,'A battle is already in progress.');if(!CAMPAIGN[index]||!this.campaignUnlocked(index))return this.result(false,'Conquer the previous outpost first.');if(Object.values(this.state.army).every(n=>n===0))return this.result(false,'Train some troops before raiding.');
    if(!taking){taking={};let room=this.expeditionCapacity();for(const k of['giant','warrior','archer']){const n=Math.min(this.state.army[k]||0,Math.floor(room/TROOPS[k].space));taking[k]=n;room-=n*TROOPS[k].space;}}
    const plan=this.planExpedition(taking);if(!plan.ok)return this.result(false,plan.errors[0]);
    const camp=this.campState(index);if(camp.broken)return this.result(false,`${CAMPAIGN[index].name} lies in ruins. Rebuild the camp from the Frontier map before raiding it again.`);
    const enemy=clone(CAMPAIGN[index]);const visits=this.state.raidVisits||(this.state.raidVisits={}),visit=visits[index]||0;visits[index]=visit+1;const factions=['Goblin Clan','Thornwood Raiders','Ironridge Mercenaries','Crimson Legion','Ashen Covenant'];enemy.faction=enemy.factionTitle=factions[index];enemy.encounter=visit+1;const appearances=[['goblin'],['bandit','goblin','bandit'],['orc','bandit'],['skeleton','bandit','orc'],['orc','skeleton','goblin','bandit']][index];const templates=[{type:'townhall',x:.5,y:.43},{type:'goldmine',x:.34,y:.35},{type:'elixir',x:.64,y:.4},{type:'storage',x:.5,y:.62},{type:'cannon',x:.33,y:.58}];if(index>=1)templates.push({type:'archertower',x:.67,y:.6});if(index>=2)templates.push({type:'cannon',x:.5,y:.25});if(index>=3)templates.push({type:'archertower',x:.28,y:.35});if(index>=4)templates.push({type:'cannon',x:.72,y:.27});const buildings=templates.map((v,i)=>({...v,id:`enemy-${i}`,faction:'enemy',level:Math.min(5,index+1),hp:Math.round(BUILDINGS[v.type].hp*.4*enemy.power),maxHp:Math.round(BUILDINGS[v.type].hp*.4*enemy.power),cooldown:1,dead:false}));const guardSpots=[[.30,.40],[.47,.59],[.66,.43],[.46,.25],[.70,.62],[.25,.63],[.64,.22]];
    const defenders=guardSpots.slice(0,3+index).map(([x,y],i)=>{const ranged=i%3===2,type=ranged?'slinger':'goblin',d=DEFENDERS[type],scale=1+index*.18,hp=Math.round(d.hp*scale),appearance=appearances[(i+visit)%appearances.length],roleName=ranged?{goblin:'Goblin Slinger',bandit:'Bandit Marksman',skeleton:'Bone Slinger',orc:'Orc Thrower'}[appearance]:{goblin:['Goblin Raider','Goblin Scout','Goblin Bruiser'][(i+visit)%3],bandit:'Bandit Swordsman',skeleton:'Skeleton Guard',orc:'Orc Enforcer'}[appearance];return{id:`defender-${i}`,type,appearance,displayName:roleName,roleName,variant:(i+visit)%3,spriteTone:['moss','rust','teal'][(i+visit)%3],faction:'enemy',x,y,homeX:x,homeY:y,hp,maxHp:hp,damage:Math.round(d.damage*scale),speed:d.speed,range:d.range,vx:0,vy:0,heading:0,moving:false,walkCycle:i,cooldown:.6+i*.12,target:null,dead:false};});
    const spots=[[.27,.5],[.42,.33],[.6,.54],[.4,.68],[.72,.48],[.3,.26],[.62,.3],[.55,.69]];
    const civilians=spots.slice(0,Math.min(8,4+index)).map(([x,y],i)=>({id:`civilian-${i}`,type:'civilian',faction:'enemy',x,y,homeX:x,homeY:y,hp:CIVILIAN_HP,maxHp:CIVILIAN_HP,vx:0,vy:0,heading:0,moving:false,travel:0,spriteVariant:(i+visit)%6,face:1,facing:'front',state:'working',delay:.8+((i*37+visit*11)%10)/10*6.4,dead:false}));
    const wallHp=Math.round(2400*enemy.power*(1+.4*index)),wall={id:'enemy-wall',type:'wall',isWall:true,faction:'enemy',level:Math.min(WALL_TIERS.length,index+1),rect:{x0:.19,y0:.18,x1:.81,y1:.74},thick:.012,x:.5,y:.46,hp:wallHp,maxHp:wallHp,dead:false};
    this.battle={enemy,buildings,wall,defenders,civilians,defendersRemaining:defenders.length,patrolTime:0,phase:'scout',units:[],projectiles:[],effects:[],available:clone(plan.taking),departed:clone(plan.taking),lootFraction:camp.loot,homeStaying:clone(plan.staying),timeLeft:120,elapsed:0,destruction:0,stars:0,status:'active',result:null,deployed:0,hadDeployment:false};for(const guard of defenders){const p=this.nearestCombatGround(guard.x,guard.y,this.fighterRadius(guard));guard.x=guard.homeX=p.x;guard.y=guard.homeY=p.y;}
    for(const civ of civilians){const p=this.nearestCombatGround(civ.x,civ.y,this.fighterRadius(civ));civ.x=civ.homeX=p.x;civ.y=civ.homeY=p.y;}this.save();this.event('battleStart',{battle:this.battle});this.notify();return this.result(true,'Scout the outpost, then begin deployment when you are ready.');}
  beginDeployment(){const b=this.battle;if(!b||b.status!=='active'||b.phase!=='scout')return this.result(false,'Scout an active outpost first.');b.phase='deploy';this.event('battlePhase',{phase:'deploy'});this.notify();return this.result(true,'Choose your troops and deploy in the outer grass.');}
  deploy(type,x,y){const b=this.battle,d=TROOPS[type];if(!b||b.status!=='active'||!d)return this.result(false,'No active battle.');if(b.phase==='scout')return this.result(false,'Begin deployment after scouting the enemy village.');if(!b.available[type])return this.result(false,`No ${d.name}s left to deploy.`);if(b.pvp){x=Math.round(x*1e4)/1e4;y=Math.round(y*1e4)/1e4;}if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>this.fieldSize()||y<0||y>this.fieldSize())return this.result(false,'Choose a deployment point inside the battlefield.');if(!this.deploymentValid(type,x,y))return this.result(false,'Deploy troops on clear outer grass, beyond the enemy base.');const spot=this.openSpot(type,x,y);if(!spot)return this.result(false,'It is too crowded there. Spread your troops out.');x=spot.x;y=spot.y;b.available[type]--;this.state.army[type]--;if(b.phase!=='combat'){b.phase='combat';b.alarmAt=b.elapsed;this.event('battlePhase',{phase:'combat'});this.event('alarm',{civilians:b.civilians.length});}b.units.push({id:b.pvp?`unit-${b.deployed}`:uid(),type,faction:'friendly',x,y,vx:0,vy:0,hp:d.hp,maxHp:d.hp,cooldown:(b.rng?b.rng():Math.random())*.3,target:null,dead:false});if(b.pvp){b.log.push(['d',type,x,y,b.step]);}b.deployed++;b.hadDeployment=true;this.save();this.event('deploy',{type,x,y});if(b.pvp)this.event('pvpAction',{log:b.log});this.notify();return this.result(true,`${d.name} deployed.`);}
  // Player raids run in fixed steps so the server can replay them exactly.
  tickPvp(dt){const b=this.battle;b.acc=(b.acc||0)+dt;while(b.acc>=PVP_STEP-1e-9){if(b.status!=='active'||b.phase!=='combat'||b.paused){b.acc=0;break;}b.acc-=PVP_STEP;this.stepPvp();}}
  stepPvp(){const b=this.battle;this.tickBattle(PVP_STEP);b.step++;}
  tick(dt=.016){dt=Math.min(2,Math.max(0,dt));this.produce(dt);this.growPopulation(dt);this.completeTimers();if(this.battle?.status==='active'){if(this.battle.pvp){if(!this.battle.spectator)this.tickPvp(dt);}else this.tickBattle(dt);}this.saveElapsed+=dt;if(this.saveElapsed>5){this.saveElapsed=0;this.save();this.notify();}}
  tickBattle(dt){
    const b=this.battle;
    if(b.phase!=='combat'){
      if(b.pvp)return;
      // Guards visibly patrol their own village while scouting, but never acquire targets or attack.
      b.patrolTime=(b.patrolTime||0)+dt;
      b.defenders.forEach((u,i)=>{if(u.dead)return;
        if(!u.patrolGoal){const phase=(u.patrolIndex??i)%4,offsets=[[.043,0],[0,.043],[-.043,0],[0,-.043]],offset=offsets[phase];u.patrolGoal=this.nearestCombatGround(u.homeX+offset[0],u.homeY+offset[1],this.fighterRadius(u));}
        const goal=u.patrolGoal;u.patrolWait=Math.max(0,(u.patrolWait||0)-dt);
        if(Math.hypot(goal.x-u.x,goal.y-u.y)<.009){u.patrolWait=1.2+(i%3)*.4;u.patrolIndex=(u.patrolIndex??i)+1;u.patrolGoal=null;}
        this.moveFighter(u,u.patrolWait?0:goal.x-u.x,u.patrolWait?0:goal.y-u.y,.025,b.defenders,dt,i,.006,goal);u.target=null;
      });return;
    }
    if(b.paused)return;
    b.elapsed+=dt;b.timeLeft=Math.max(0,b.timeLeft-dt);b.effects=b.effects.filter(e=>(e.life-=dt)>0);b.projectiles=b.projectiles.filter(e=>(e.life-=dt)>0);
    this.tickCivilians(dt);
    const units=b.units.filter(u=>!u.dead);
    this.wallBlocking=true;
    units.forEach((u,index)=>{
      if(u.dead)return;this.resolveFighterGround(u);const d=TROOPS[u.type],guards=b.defenders.filter(v=>!v.dead),buildings=b.buildings.filter(v=>!v.dead&&!v.broken);
      let nearby=guards.filter(v=>Math.hypot(v.x-u.x,v.y-u.y)<.26);
      // Giants remain defense breakers unless a guard is close enough to threaten them directly.
      if(u.type==='giant'&&buildings.some(v=>BUILDINGS[v.type].damage))nearby=nearby.filter(v=>v.target===u.id||Math.hypot(v.x-u.x,v.y-u.y)<.1);
      // Villagers are never hunted. Only a soldier with no guard to fight strikes one that is right beside it.
      const close=!nearby.length?this.nearestFighter(u,b.civilians.filter(v=>!v.dead&&v.state!=='sheltered'&&Math.hypot(v.x-u.x,v.y-u.y)<.035)):null;
      // Incidental civilian encounters use the same wall breach and melee LOS
      // validation as every other target; proximity never bypasses a live wall.
      let candidates=close?[close]:nearby;
      if(!candidates.length){candidates=buildings;if(u.type==='giant'){const defenses=buildings.filter(v=>BUILDINGS[v.type].damage);if(defenses.length)candidates=defenses;}}
      if(!candidates.length)candidates=guards;
      let target=this.nearestFighter(u,candidates);if(!target){u.vx=0;u.vy=0;u.moving=false;return;}
      target=this.breachTarget(u,target,d.range);
      u.target=target.id;u.cooldown-=dt;const dx=target.x-u.x,dy=target.y-u.y,distance=this.combatDistance(u,target),isGuard=target.id.startsWith('defender-');u.heading=Math.atan2(dy,dx);
      const reach=d.range+(isGuard?.014:0);
      if(distance>reach||u.type!=='archer'&&!this.combatAttackClear(u,target))this.moveFighter(u,dx,dy,d.speed,units,dt,index,reach,target);
      else{this.moveFighter(u,0,0,0,units,dt,index);if(u.cooldown<=0){u.cooldown=.85;this.combatStrike(u,target,b.pvp&&target.wallRef&&u.type==='giant'?d.damage*GIANT_WALL_BOOST:d.damage,u.type==='archer'?'arrow':'melee','friendly');}}
    });
    this.spreadOut(b.units.filter(u=>!u.dead),dt);
    this.wallBlocking=false;
    const guards=b.defenders.filter(u=>!u.dead),attackers=b.units.filter(v=>!v.dead);
    this.assignGuards(guards,attackers);
    guards.forEach((u,index)=>{
      const targets=b.units.filter(v=>!v.dead),target=targets.find(v=>v.id===u.assigned)||this.nearestFighter(u,targets);u.cooldown-=dt;
      if(!target){u.target=null;u.vx=0;u.vy=0;u.moving=false;return;}u.target=target.id;
      const dx=target.x-u.x,dy=target.y-u.y,distance=Math.hypot(dx,dy);u.heading=Math.atan2(dy,dx);
      // Owner rule: only projectiles cross a standing wall. A melee guard waits just inside it, opposite its target, for the breach.
      const melee=u.type!=='slinger';
      if(melee&&this.wallSegmentBlocked(u,target,0,true)){this.holdAtWall(u,target,guards,dt,index);return;}
      const guardReach=u.range+.012;
      if(distance>guardReach||melee&&!this.combatAttackClear(u,target))this.moveFighter(u,dx,dy,u.speed,guards,dt,index,guardReach,target);
      else{this.moveFighter(u,0,0,0,guards,dt,index);if(u.cooldown<=0){u.cooldown=melee?1.05:1.25;this.combatStrike(u,target,u.damage,melee?'melee':'stone','enemy');}}
    });
    this.spreadOut(guards.filter(u=>!u.dead),dt);
    this.keepGuardsInside(guards);
    this.tickWallDefenses(dt);
    b.buildings.filter(v=>!v.dead&&BUILDINGS[v.type].damage&&v.armed!==false).forEach(t=>{
      t.cooldown-=dt;const d=BUILDINGS[t.type],target=this.nearestFighter(t,b.units.filter(u=>!u.dead&&Math.hypot(u.x-t.x,u.y-t.y)<d.range));
      if(target&&t.cooldown<=0){t.cooldown=1.2;this.combatStrike(t,target,Math.round(d.damage*(t.damageScale??b.enemy.power)),t.type==='cannon'?'cannon':'arrow','enemy');}
    });
    const destroyed=b.buildings.filter(v=>v.dead||v.broken).length,guardsCleared=b.defenders.every(v=>v.dead);
    b.destruction=Math.round(destroyed/b.buildings.length*100);b.defendersRemaining=b.defenders.filter(v=>!v.dead).length;
    // Stars: objective (Town Hall at 100 HP) is the win; extra stars reward optional destruction.
    b.stars=b.objective?1+(b.destruction>=50?1:0)+(b.destruction===100&&guardsCleared?1:0):0;
    const noUnits=b.hadDeployment&&b.units.every(u=>u.dead)&&Object.values(b.available).every(n=>n===0);
    if(!b.paused&&(b.destruction===100&&guardsCleared||b.timeLeft<=0||noUnits))this.finishBattle();
  }
  wallBodyDistance(wall,unit){
    const {x0,y0,x1,y1}=wall.rect,t=wall.thick||0,rects=[[x0-t,y0-t,x1+t,y0+t],[x0-t,y1-t,x1+t,y1+t],[x0-t,y0+t,x0+t,y1-t],[x1-t,y0+t,x1+t,y1-t]];
    return Math.max(0,Math.min(...rects.map(([a,b,c,d])=>Math.hypot(Math.max(a-unit.x,0,unit.x-c),Math.max(b-unit.y,0,unit.y-d))))-this.fighterRadius(unit));
  }
  tickWallDefenses(dt){
    const b=this.battle,w=b?.wall;if(!b||b.status!=='active'||b.phase!=='combat'||b.paused||!w||w.dead||w.hp<=0||!(dt>0))return;
    dt=Math.min(2,dt);const tier=this.wallTier(w),r=w.rect,outside=u=>u.x<r.x0||u.x>r.x1||u.y<r.y0||u.y>r.y1,attackers=b.units.filter(u=>!u.dead&&u.hp>0&&(u.faction||'friendly')!==(w.faction||'enemy')&&outside(u));
    if(tier.thorns)for(const u of attackers){if(this.wallBodyDistance(w,u)>WALL_TURRETS.contactRange+1e-9)continue;u.wallThornRemainder=(u.wallThornRemainder||0)+tier.thorns*dt;const damage=Math.floor((u.wallThornRemainder+1e-9)/6)*6;if(damage){u.wallThornRemainder=Math.max(0,u.wallThornRemainder-damage);const hit={x:Math.max(r.x0,Math.min(r.x1,u.x)),y:Math.max(r.y0,Math.min(r.y1,u.y))};this.combatStrike({...w,...hit,displayName:tier.name},u,damage,'melee','enemy');}}
    if(!tier.turrets)return;w.turretCooldowns=w.turretCooldowns||wallCornerPositions(w).map(()=>WALL_TURRETS.cooldown);
    wallCornerPositions(w).forEach((corner,index)=>{w.turretCooldowns[index]=Math.max(0,w.turretCooldowns[index]-dt);if(w.turretCooldowns[index]>1e-9)return;const target=this.nearestFighter(corner,attackers.filter(u=>!u.dead&&Math.hypot(u.x-corner.x,u.y-corner.y)<=WALL_TURRETS.range));if(!target)return;w.turretCooldowns[index]=WALL_TURRETS.cooldown;(w.cornerShots||(w.cornerShots=[]))[index]={at:b.elapsed,heading:Math.atan2(target.y-corner.y,target.x-corner.x)};this.combatStrike({id:`${w.id}-turret-${index}`,type:'archertower',displayName:'Archer Fence turret',faction:w.faction,cornerIndex:index,projectileHeight:1.243,...corner},target,WALL_TURRETS.damage,'arrow','enemy');});
  }
  // Exact numbers shown in the paused choice. Pre-objective destruction never stacks with the cash-out.
  objectiveSpoils(){const b=this.battle,lf=b.lootFraction??1,e={...b.enemy,gold:b.enemy.gold*lf,elixir:b.enemy.elixir*lf},n=b.buildings.length,structures=b.buildings.filter(v=>v.dead||v.broken).length;const mined=this.minedLoot();return{mined,leave:{gold:Math.round(e.gold*LOOT_SHARE)+mined.gold,elixir:Math.round(e.elixir*LOOT_SHARE)+mined.elixir},forfeit:{gold:Math.round(e.gold*LOOT_SHARE),elixir:Math.round(e.elixir*LOOT_SHARE)},perStructure:{gold:Math.round(e.gold*STRUCTURE_REWARD),elixir:Math.round(e.elixir*STRUCTURE_REWARD)},structuresSoFar:structures,structures:n};}
  // Owner rule for player raids: whatever sat in a Gold Mine or Elixir Well is stolen when that building is destroyed.
  minedLoot(){const out={gold:0,elixir:0};for(const v of this.battle?.buildings||[])if(v.dead&&v.stored>0)out[v.type==='goldmine'?'gold':'elixir']+=Math.floor(v.stored);return out;}
  chooseObjective(choice){const b=this.battle;if(!b||b.status!=='active'||!b.objective||!b.paused)return this.result(false,'There is no decision to make.');if(b.objective.choice)return this.result(false,'You have already chosen.');if(choice==='leave'){if(b.pvp)b.log.push(['c','leave',b.step]);b.objective.choice='leave';b.cashedOut=true;b.paused=false;this.event('objectiveChoice',{choice});this.finishBattle();return this.result(true,'You take the loot and leave.');}if(choice==='continue'&&this.campCleared())return this.result(false,'Nothing is left to destroy. Take the loot.');
    if(choice==='continue'){if(b.pvp){b.log.push(['c','continue',b.step]);this.event('pvpAction',{log:b.log});}b.objective.choice='continue';b.forfeited=true;b.paused=false;if(!b.pvp)this.save();this.event('objectiveChoice',{choice});this.notify();return this.result(true,'The assault continues. The main payout is forfeit.');}return this.result(false,'Choose to leave with the loot or continue the assault.');}
  // Exposed villagers run for the Town Hall after a staggered delay; those who reach it are safe for the rest of the raid.
  tickCivilians(dt){const b=this.battle,hall=b.buildings.find(v=>v.type==='townhall');if(!b.civilians||!hall)return;
    b.civilians.forEach((c,i)=>{if(c.dead||c.state==='sheltered')return;
      if(c.state==='working'){if(b.alarmAt===undefined||b.elapsed<b.alarmAt+c.delay){c.moving=false;return;}c.state='fleeing';}
      if(this.combatDistance(c,hall)<=.03){c.state='sheltered';c.moving=false;c.vx=c.vy=0;this.event('civilianSheltered',{civilian:c});return;}
      this.moveFighter(c,hall.x-c.x,hall.y-c.y,CIVILIAN_SPEED,b.civilians,dt,i,.025,hall);
      c.face=c.vx<-.001?-1:c.vx>.001?1:c.face;c.facing=c.vy<-.001?'back':c.vy>.001?'front':c.facing;c.travel=(c.travel||0)+Math.hypot(c.vx,c.vy)*dt*6;});
    b.civilianStats=this.civilianStats();}
  civilianStats(){const list=this.battle?.civilians||[];return{total:list.length,sheltered:list.filter(c=>c.state==='sheltered'&&!c.dead).length,lost:list.filter(c=>c.dead).length,exposed:list.filter(c=>!c.dead&&c.state!=='sheltered').length};}
  // Bodies keep a little space between them, so a group never piles into a single picture.
  personalSpace(a,c){return(this.fighterRadius(a)+this.fighterRadius(c))*1.35;}
  nudge(u,dx,dy){const r=this.fighterRadius(u),x=u.x+dx,y=u.y+dy;if(this.combatSegmentFree(u,{x,y},r)){u.x=x;u.y=y;}else if(this.combatSegmentFree(u,{x,y:u.y},r))u.x=x;else if(this.combatSegmentFree(u,{x:u.x,y},r))u.y=y;}
  spreadOut(list,dt){const ease=Math.min(1,dt*8);for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const a=list[i],c=list[j],min=this.personalSpace(a,c);let dx=c.x-a.x,dy=c.y-a.y,d=Math.hypot(dx,dy);if(d>=min)continue;const gap=(min-d)/2*ease;if(d<1e-6){const angle=i*2.399+j;dx=Math.cos(angle);dy=Math.sin(angle);d=1;}this.nudge(a,-dx/d*gap,-dy/d*gap);this.nudge(c,dx/d*gap,dy/d*gap);}}
  // The nearest free patch to where the player pointed.
  openSpot(type,x,y){const me={type},crowded=(px,py)=>this.battle.units.some(u=>!u.dead&&Math.hypot(u.x-px,u.y-py)<this.personalSpace(me,u)-1e-9);if(!crowded(x,y))return{x,y};for(let ring=1;ring<=8;ring++){const steps=8*ring;for(let k=0;k<steps;k++){const angle=k/steps*Math.PI*2,px=Math.round((x+Math.cos(angle)*ring*.012)*1e4)/1e4,py=Math.round((y+Math.sin(angle)*ring*.012)*1e4)/1e4;if(this.deploymentValid(type,px,py)&&!crowded(px,py))return{x:px,y:py};}}return null;}
  // Defenders share themselves out by the size of each threat (a Giant counts three), nearest first, and move over when
  // a new threat appears somewhere else, so one decoy cannot pull the whole garrison.
  assignGuards(guards,attackers){if(!attackers.length){for(const g of guards)g.assigned=null;return;}const total=attackers.reduce((n,a)=>n+TROOPS[a.type].space,0),room=new Map(attackers.map(a=>[a.id,Math.max(1,Math.ceil(guards.length*TROOPS[a.type].space/total-1e-9))]));
    const pairs=[];guards.forEach((g,i)=>attackers.forEach((a,j)=>pairs.push({g,a,i,j,d:Math.hypot(a.x-g.x,a.y-g.y)*(g.assigned===a.id?.8:1)})));pairs.sort((p,q)=>p.d-q.d||p.i-q.i||p.j-q.j);
    const placed=new Set();for(const p of pairs){if(placed.has(p.g)||!room.get(p.a.id))continue;p.g.assigned=p.a.id;room.set(p.a.id,room.get(p.a.id)-1);placed.add(p.g);}for(const g of guards)if(!placed.has(g))g.assigned=null;}
  campCleared(){const b=this.battle;return!!b&&b.buildings.every(v=>v.dead||v.broken)&&b.defenders.every(v=>v.dead);}
  nearestFighter(source,candidates){return candidates.reduce((best,v)=>!best||Math.hypot(v.x-source.x,v.y-source.y)<Math.hypot(best.x-source.x,best.y-source.y)?v:best,null);}
  fighterRadius(u){return u.type==='giant'?.012:.008;}
  deploymentValid(type,x,y){if(!TROOPS[type]||!Number.isFinite(x)||!Number.isFinite(y))return false;const r=this.fighterRadius({type});const F=this.fieldSize();if(x<.025+r||x>F-.025-r||y<.025+r||y>F-.025-r)return false;const w=this.battle?.wall||this.battle?.zone;if(w){const p=DEPLOY_PAD+r;if(x>w.rect.x0-p&&x<w.rect.x1+p&&y>w.rect.y0-p&&y<w.rect.y1+p)return false;return this.combatGroundFree(x,y,r);}return(x<=.2||x>=.8||y<=.18||y>=.8)&&this.combatGroundFree(x,y,r);}
  // Camp wall: a thin band along a rectangle. It blocks friendly (attacking) units only; guards and villagers retain their permitted own-camp movement. The gate stays closed to attackers.
  wallBlocks(x,y,r=0){const w=this.battle?.wall;if(!w||w.dead||!this.wallBlocking)return false;const{x0,y0,x1,y1}=w.rect,t=w.thick+r;return x>x0-t&&x<x1+t&&y>y0-t&&y<y1+t&&!(x>x0+t&&x<x1-t&&y>y0+t&&y<y1-t);}
  wallSolidRects(){const w=this.battle?.wall;if(!w||w.dead)return[];const{x0,y0,x1,y1}=w.rect,t=w.thick;return[{x0:x0-t,y0:y0-t,x1:x1+t,y1:y0+t},{x0:x0-t,y0:y1-t,x1:x1+t,y1:y1+t},{x0:x0-t,y0:y0+t,x1:x0+t,y1:y1-t},{x0:x1-t,y0:y0+t,x1:x1+t,y1:y1-t}];}
  segmentHitsRect(a,z,r){let enter=0,exit=1;for(const axis of ['x','y']){const d=z[axis]-a[axis],lo=r[axis+'0'],hi=r[axis+'1'];if(Math.abs(d)<1e-12){if(a[axis]<lo||a[axis]>hi)return false;continue;}let near=(lo-a[axis])/d,far=(hi-a[axis])/d;if(near>far)[near,far]=[far,near];enter=Math.max(enter,near);exit=Math.min(exit,far);if(enter>exit)return false;}return exit>=0&&enter<=1;}
  wallSegmentBlocked(a,z,radius=0,always=false){if(!always&&!this.wallBlocking)return false;const e=1e-9;return this.wallSolidRects().some(r=>this.segmentHitsRect(a,z,{x0:r.x0-radius+e,y0:r.y0-radius+e,x1:r.x1+radius-e,y1:r.y1+radius-e}));}
  resolveFighterGround(u){const radius=this.fighterRadius(u),w=this.battle?.wall,outside=!!(this.wallBlocking&&w&&!w.dead);let corrected=false;
    // Attackers remain outside a standing wall even when a crowd, imported state
    // or a previous numerical overlap puts a body into its band. Never choose
    // the closer ground INSIDE the camp during overlap recovery.
    if(outside&&(this.insideWall(u)||this.wallBlocks(u.x,u.y,radius))){const{x0,y0,x1,y1}=w.rect,t=w.thick+radius+1e-7,candidates=[{x:x0-t,y:u.y},{x:x1+t,y:u.y},{x:u.x,y:y0-t},{x:u.x,y:y1+t}].filter(p=>this.combatGroundFree(p.x,p.y,radius)).sort((a,b)=>(a.x-u.x)**2+(a.y-u.y)**2-((b.x-u.x)**2+(b.y-u.y)**2));const p=candidates[0]||this.nearestCombatGround(u.x,u.y,radius,true);u.x=p.x;u.y=p.y;corrected=true;}
    if(!this.combatGroundFree(u.x,u.y,radius)){const p=this.nearestCombatGround(u.x,u.y,radius,outside);u.x=p.x;u.y=p.y;corrected=true;}if(corrected){u.vx=u.vy=0;u.route=null;}return corrected;
  }
  // Guards stay behind their own wall while it stands (they used to slip through it); once the wall is down they roam freely.
  keepGuardsInside(guards){const w=this.battle?.wall;if(!w||w.dead)return;const{x0,y0,x1,y1}=w.rect;for(const u of guards){const m=w.thick+this.fighterRadius(u)+1e-4;u.x=Math.min(x1-m,Math.max(x0+m,u.x));u.y=Math.min(y1-m,Math.max(y0+m,u.y));}}
  insideWall(p){const w=this.battle?.wall;return!!w&&p.x>w.rect.x0&&p.x<w.rect.x1&&p.y>w.rect.y0&&p.y<w.rect.y1;}
  // The nearest standing room inside the wall to an enemy on the other side. It is kept until the enemy has clearly moved.
  holdAtWall(u,target,guards,dt,index){const w=this.battle.wall,{x0,y0,x1,y1}=w.rect,r=this.fighterRadius(u),m=w.thick+r+1e-4,x=Math.min(x1-m,Math.max(x0+m,target.x)),y=Math.min(y1-m,Math.max(y0+m,target.y)),key=Math.round(x*32)+':'+Math.round(y*32);
    if(u.holdKey!==key){u.holdKey=key;u.hold=this.nearestCombatGround(x,y,r);}
    const dx=u.hold.x-u.x,dy=u.hold.y-u.y;if(Math.hypot(dx,dy)>.014)this.moveFighter(u,dx,dy,u.speed,guards,dt,index,.008,u.hold);else this.moveFighter(u,0,0,0,guards,dt,index);}
  // Melee troops that cannot reach their target through the wall break it first; archers shoot over it when the target is within range.
  breachTarget(u,target,range){const w=this.battle.wall;if(!w||w.dead||!target||target.wallRef)return target;if(u.type==='archer'&&this.combatDistance(u,target)<=range)return target;let end=target;if(this.battle.buildings.includes(target)){const r=this.combatRect(target);end={x:Math.max(r.x0,Math.min(r.x1,u.x)),y:Math.max(r.y0,Math.min(r.y1,u.y))};}if(!this.wallSegmentBlocked(u,end,0,true))return target;const p={x:Math.max(w.rect.x0,Math.min(w.rect.x1,u.x)),y:Math.max(w.rect.y0,Math.min(w.rect.y1,u.y))};return{id:w.id,type:'wall',isWall:true,wallRef:w,x:p.x,y:p.y,hp:w.hp,maxHp:w.maxHp,dead:false};}
  combatRect(building,padding=0){const half=(BUILDINGS[building.type]?.size||2)/32+padding;return{x0:building.x-half,x1:building.x+half,y0:building.y-half,y1:building.y+half};}
  combatDistance(source,target){if(!this.battle.buildings.includes(target))return Math.hypot(target.x-source.x,target.y-source.y);const r=this.combatRect(target);return Math.hypot(Math.max(r.x0-source.x,0,source.x-r.x1),Math.max(r.y0-source.y,0,source.y-r.y1));}
  combatAttackClear(source,target,ignoreWall=false){if(target.wallRef)return true;let x=target.x,y=target.y;if(this.battle.buildings.includes(target)){const r=this.combatRect(target);x=Math.max(r.x0,Math.min(r.x1,source.x));y=Math.max(r.y0,Math.min(r.y1,source.y));}if(!ignoreWall&&this.wallSegmentBlocked(source,{x,y},0,true))return false;const length=Math.hypot(x-source.x,y-source.y),steps=Math.max(1,Math.ceil(length/.004));for(let i=1;i<steps;i++){const px=source.x+(x-source.x)*i/steps,py=source.y+(y-source.y)*i/steps;if(this.battle.buildings.some(t=>{if(t===target||t.dead)return false;const r=this.combatRect(t);return px>r.x0&&px<r.x1&&py>r.y0&&py<r.y1;}))return false;}return true;}
  fieldSize(){return this.battle?.field||1;}
  combatGroundFree(x,y,radius=.008){const F=this.fieldSize();return x>=.025+radius&&y>=.025+radius&&x<=F-.025-radius&&y<=F-.025-radius&&!this.battle.buildings.some(t=>{if(t.dead)return false;const r=this.combatRect(t,radius);return x>r.x0&&x<r.x1&&y>r.y0&&y<r.y1;})&&!this.wallBlocks(x,y,radius);}
  combatSegmentFree(a,z,radius){if(this.wallSegmentBlocked(a,z,radius))return false;const n=Math.max(1,Math.ceil(Math.hypot(z.x-a.x,z.y-a.y)/.004));for(let i=1;i<=n;i++)if(!this.combatGroundFree(a.x+(z.x-a.x)*i/n,a.y+(z.y-a.y)*i/n,radius))return false;return true;}
  nearestCombatGround(x,y,radius=.008,outsideOnly=false){if(this.combatGroundFree(x,y,radius)&&(!outsideOnly||!this.insideWall({x,y})))return{x,y};let best=null,score=Infinity;const edge=Math.ceil(64*this.fieldSize())-1;for(let gy=2;gy<edge;gy++)for(let gx=2;gx<edge;gx++){const px=gx/64,py=gy/64,d=(px-x)**2+(py-y)**2;if(d<score&&this.combatGroundFree(px,py,radius)&&(!outsideOnly||!this.insideWall({x:px,y:py}))){best={x:px,y:py};score=d;}}return best||{x:.08,y:.08};}
  fighterWaypoint(u,goal,reach,target){
    const radius=this.fighterRadius(u),b=this.battle,signature=b.buildings.filter(t=>!t.dead).map(t=>t.id).join('|')+(b.wall&&!b.wall.dead&&this.wallBlocking?'|W':''),route=u.route;
    const goalDistance=p=>target?this.combatDistance(p,target):Math.hypot(goal.x-p.x,goal.y-p.y);
    if(route&&route.signature===signature&&route.target===(target?.id||'patrol')&&Math.hypot(route.gx-goal.x,route.gy-goal.y)<.024){while(route.points.length&&Math.hypot(route.points[0].x-u.x,route.points[0].y-u.y)<.007)route.points.shift();if(route.points.length&&this.combatSegmentFree(u,route.points[0],radius))return route.points[0];}
    // A direct ray is safe only if its entire swept body clears the lots.
    if(this.combatGroundFree(goal.x,goal.y,radius)&&this.combatSegmentFree(u,goal,radius)){u.route=null;return goal;}
    const n=64,wide=Math.ceil(n*this.fieldSize()),startGround=this.nearestCombatGround(u.x,u.y,radius),sx=Math.round(startGround.x*n),sy=Math.round(startGround.y*n),start=sy*wide+sx;
    b.navGrids??=new Map();const gridKey=signature+':'+radius;let grid=b.navGrids.get(gridKey);
    if(!grid){grid=new Uint8Array(wide*wide);for(let y=2;y<=wide-2;y++)for(let x=2;x<=wide-2;x++)if(this.combatGroundFree(x/n,y/n,radius))grid[y*wide+x]=1;b.navGrids.set(gridKey,grid);}
    const open=[],cost=new Map([[start,0]]),came=new Map(),closed=new Set();let found=null,limit=Math.round(4096*this.fieldSize()**2);
    const push=(key,priority)=>{let i=open.length;open.push({key,priority});while(i>0){const parent=(i-1)>>1;if(open[parent].priority<=priority)break;open[i]=open[parent];i=parent;}open[i]={key,priority};};
    const pop=()=>{const first=open[0],last=open.pop();if(open.length){let i=0;while(i*2+1<open.length){let child=i*2+1;if(child+1<open.length&&open[child+1].priority<open[child].priority)child++;if(open[child].priority>=last.priority)break;open[i]=open[child];i=child;}open[i]=last;}return first.key;};push(start,0);
    const point=k=>({x:(k%wide)/n,y:Math.floor(k/wide)/n});
    const valid=(x,y)=>x>=2&&y>=2&&x<=wide-2&&y<=wide-2&&grid[y*wide+x]===1;
    while(open.length&&limit--){const k=pop();if(closed.has(k))continue;closed.add(k);const p=point(k);if(goalDistance(p)<=Math.max(reach-.002,.008)&&(!target||u.type==='archer'||u.type==='slinger'||this.combatAttackClear(p,target))){found=k;break;}const x=k%wide,y=Math.floor(k/wide);
      for(const [dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const xx=x+dx,yy=y+dy,next=yy*wide+xx;if(!valid(xx,yy)||closed.has(next)||dx&&dy&&(!valid(x+dx,y)||!valid(x,y+dy)))continue;const value=cost.get(k)+(dx&&dy?Math.SQRT2:1);if(value<(cost.get(next)??Infinity)){cost.set(next,value);came.set(next,k);push(next,value+Math.max(0,goalDistance(point(next))-reach)*n);}}
    }
    if(found===null){u.route=null;return null;}const points=[];let current=found;while(current!==start){points.unshift(point(current));current=came.get(current);if(current===undefined)break;}
    // Skip grid vertices only when the straight shortcut clears the complete body.
    while(points.length>1&&this.combatSegmentFree(u,points[1],radius))points.shift();
    u.route={signature,target:target?.id||'patrol',gx:goal.x,gy:goal.y,points};return points[0]||point(found);
  }
  moveFighter(u,dx,dy,speed,formation,dt,index,reach=0,target=null){
    const radius=this.fighterRadius(u);this.resolveFighterGround(u);
    const requested=Math.hypot(dx,dy)>.003&&speed>0,goal={x:u.x+dx,y:u.y+dy};
    const waypoint=requested?this.fighterWaypoint(u,goal,reach,target):null;
    if(waypoint){dx=waypoint.x-u.x;dy=waypoint.y-u.y;}else dx=dy=0;
    const distance=Math.hypot(dx,dy),moving=distance>.001&&requested;
    const desiredX=moving?dx/distance*Math.min(speed,distance/Math.max(dt,.001)):0,desiredY=moving?dy/distance*Math.min(speed,distance/Math.max(dt,.001)):0;
    if(moving)u.heading=Math.atan2(dy,dx);
    let sx=0,sy=0;formation.forEach((other,j)=>{if(other===u||other.dead)return;let ox=u.x-other.x,oy=u.y-other.y,separation=Math.hypot(ox,oy);const radius=u.type==='giant'||other.type==='giant'?.029:.021;
      if(separation<radius){if(separation<.0001){const angle=(index*2.399+j)*1.37;ox=Math.cos(angle)*.001;oy=Math.sin(angle)*.001;separation=.001;}const force=(radius-separation)/radius*.035;sx+=ox/separation*force;sy+=oy/separation*force;}
    });if(!moving)sx=sy=0;const steer=Math.hypot(sx,sy);if(steer>.035){sx*=.035/steer;sy*=.035/steer;}
    const smooth=1-Math.exp(-dt*12);u.vx=(u.vx||0)+(desiredX+sx-(u.vx||0))*smooth;u.vy=(u.vy||0)+(desiredY+sy-(u.vy||0))*smooth;
    const before={x:u.x,y:u.y},next={x:u.x+u.vx*dt,y:u.y+u.vy*dt};
    if(this.combatSegmentFree(before,next,radius)){u.x=next.x;u.y=next.y;}else{if(this.combatSegmentFree(before,{x:next.x,y:u.y},radius))u.x=next.x;else u.vx=0;if(this.combatSegmentFree({x:u.x,y:u.y},{x:u.x,y:next.y},radius))u.y=next.y;else u.vy=0;u.route=null;}
    const travelled=Math.hypot(u.x-before.x,u.y-before.y);u.vx=(u.x-before.x)/Math.max(dt,.001);u.vy=(u.y-before.y)/Math.max(dt,.001);u.moving=travelled>dt*.001;u.travel=(u.travel||0)+travelled*16;u.walkCycle=(u.walkCycle||0)+travelled*75;
  }
  combatStrike(source,target,damage,kind,faction){
    const b=this.battle,rawTarget=target;if(target.wallRef)target=target.wallRef;if(target.dead||b.paused)return;const at=rawTarget.wallRef?rawTarget:target;
    const hallBefore=target.hp,isHall=target.type==='townhall'&&target.id.startsWith('enemy-');
    source.attackUntil=b.elapsed+.3;target.hitUntil=b.elapsed+.18;target.hp=Math.max(isHall?TOWN_HALL_FLOOR:0,target.hp-damage);
    const guard=target.id.startsWith('defender-'),building=target.id.startsWith('enemy-'),civilian=target.id.startsWith('civilian-');
    if(!building){const angle=Math.atan2(target.y-source.y,target.x-source.x);target.vx=(target.vx||0)+Math.cos(angle)*.009;target.vy=(target.vy||0)+Math.sin(angle)*.009;}
    b.effects.push({x:at.x,y:at.y,text:`-${damage}`,kind:'hit',faction,color:faction==='friendly'?'#ffe19a':'#ff957a',life:.55,maxLife:.55});
    if(kind!=='melee')b.projectiles.push({x:source.x,y:source.y,sourceHeight:Number.isFinite(source.projectileHeight)?source.projectileHeight:0,tx:at.x,ty:at.y,kind,faction,life:.3,maxLife:.3,color:faction==='enemy'?'#eb8566':'#d5c3a0'});
    this.event('attack',{source,target,damage,kind,faction});
    if(isHall&&hallBefore>TOWN_HALL_FLOOR&&target.hp<=TOWN_HALL_FLOOR&&!b.objective){
      // Decisive hit: the hall survives at its floor, combat freezes and the attacker must choose once.
      target.broken=true;target.brokenAt=b.elapsed;b.objective={at:b.elapsed,choice:null,hallId:target.id};b.paused=true;
      for(let i=0;i<4;i++)b.effects.push({x:target.x+(i-1.5)*.012,y:target.y+(i%2?.01:-.01),kind:'explosion',life:1.1,maxLife:1.1,color:'#dcc08a'});
      this.event('objective',{building:target,spoils:this.objectiveSpoils()});
      if(!b.pvp)this.save();
    }
    else if(target.hp<=0){target.dead=true;target.diedAt=b.elapsed;
      if(building){target.destroyedAt=b.elapsed;b.effects.push({x:at.x,y:at.y,kind:'explosion',life:1.1,maxLife:1.1,color:'#dcc08a'});this.event('destroy',{building:target});if(b.objective&&!b.pvp)this.save();}
      else if(guard){b.effects.push({x:target.x,y:target.y,kind:'defenderDown',life:.65,maxLife:.65,color:'#a6c46e'});this.event('defenderKilled',{defender:target});}
      else if(civilian){target.moving=false;target.vx=target.vy=0;b.effects.push({x:target.x,y:target.y,kind:'defenderDown',life:.65,maxLife:.65,color:'#d7a36e'});this.event('civilianKilled',{civilian:target});}
      // A fallen soldier is written down at once, so a reload cannot bring them back.
      else if(target.faction==='friendly')this.save();
    }
  }

  finishBattle(){const b=this.battle;if(!b||b.status!=='active')return;
    // Local default if the choice is abandoned: take the loot and leave (never silently continue). A server must define a finite timeout.
    if(b.objective&&!b.objective.choice){b.objective.choice='leave';b.cashedOut=true;b.paused=false;}
    if(b.pvp)return this.finishPvp();
    const reward=this.practiceReward(b),{win,gold,elixir,trophies,structures}=reward;
    if(!win&&b.deployed>0&&TUTORIAL[this.state.tutorial]?.action==='battle')this.state.tutorialLost=true;else if(win)this.state.tutorialLost=false;
    // Soldiers still standing march home, whether the raid was won, lost or called off. Only the fallen are gone.
    for(const u of b.units)if(!u.dead)this.state.army[u.type]=(this.state.army[u.type]||0)+1;
    this.awardPractice(reward);
    b.status='finished';b.phase='result';b.paused=false;b.result={win,gold,elixir,trophies,stars:b.stars,destruction:b.destruction,objective:win,choice:b.objective?.choice||null,cashedOut:!!b.cashedOut,forfeited:!!b.forfeited,structures,survivors:b.units.filter(u=>!u.dead).length,civilians:this.civilianStats(),lootFraction:b.lootFraction??1,wallBroken:!!b.wall?.dead};if(win)this.progress('battle');this.save();this.event('battleEnd',{result:b.result});this.notify();}
  finishPvp(){const b=this.battle,win=!!b.objective,mined=this.minedLoot(),structures=b.buildings.filter(v=>v.dead||v.broken).length;
    const share=resource=>b.cashedOut?Math.round(b.enemy[resource]*LOOT_SHARE):structures*Math.round(b.enemy[resource]*STRUCTURE_REWARD),wallet={gold:Math.min(b.enemy.gold,share('gold')),elixir:Math.min(b.enemy.elixir,share('elixir'))};
    const count=(list,key)=>list.reduce((n,u)=>{n[u[key]]=(n[u[key]]||0)+1;return n;},{warrior:0,archer:0,giant:0});
    b.status='finished';b.phase='result';b.paused=false;
    b.result={pvp:true,win,gold:wallet.gold+mined.gold,elixir:wallet.elixir+mined.elixir,wallet,mined,trophies:win?Math.round(b.enemy.trophies*b.stars/3):0,stars:b.stars,destruction:b.destruction,choice:b.objective?.choice||null,cashedOut:!!b.cashedOut,forfeited:!!b.forfeited,deployed:b.deployed,
      survivors:count(b.units.filter(u=>!u.dead),'type'),lost:count(b.units.filter(u=>u.dead),'type'),used:count(b.units,'type'),
      destroyed:b.buildings.filter(v=>v.dead).map(v=>v.refId),hall:b.buildings.filter(v=>v.type==='townhall'&&v.broken).map(v=>v.refId),
      damaged:b.buildings.filter(v=>!v.dead&&v.hp<v.startHp).map(v=>({id:v.refId,lost:v.startHp-v.hp})),
      wall:b.wall?{id:b.wall.refId,fraction:b.wall.dead?1:Math.max(0,(b.wall.startHp-b.wall.hp)/b.wall.maxHp)}:null,
      defenders:count(b.defenders.filter(u=>u.dead),'troop'),citizens:(b.civilians||[]).filter(c=>c.dead).map(c=>c.refId),civilians:this.civilianStats(),objective:win};
    this.event('battleEnd',{result:b.result});this.notify();}
  endBattle(){if(this.battle?.paused)return this.result(false,'Choose your loot first.');if(this.battle?.pvp&&this.battle.status==='active')this.battle.log.push(['e',this.battle.step]);this.finishBattle();return this.result(true,'Battle ended.');}
  closeBattle(){if(this.battle?.status==='active')this.finishBattle();this.battle=null;this.notify();}
  toggleSound(){this.state.settings.sound=!this.state.settings.sound;this.save();this.notify();return this.state.settings.sound;}
  reset(){this.battle=null;this.state=this.fresh();this.save();this.notify();}
}
