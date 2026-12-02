import {showVillageLoading} from './loading.js';
import {authMarkup,AUTH_NOTICE,AUTH_ERRORS} from './auth-ui.js';
import {Game, BUILDINGS, TROOPS, CAMPAIGN, TUTORIAL, STARTER_BUILDINGS, STARTER_ARMY, SAVE_KEY, WALL_TIERS, GATE_COST, TOWN_HALL_FLOOR, BORDER_WALL_COSTS, BORDER_WALL_SECONDS, SKIP_ALL_COST, AVATAR_COUNT, wipeOldWorld} from './game.js';
import {createPvp,raidBadge} from './pvp-ui.js';
import {createPlayLock} from './play-lock.js';
import {World} from './world.js';
import {icon, troopIcon, stars} from './icons.js';
import {Soundscape} from './audio.js';
import {COLLAPSE_SECONDS} from './destruction.js';

let bootReady=false;
const $=s=>document.querySelector(s);
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
wipeOldWorld();
const game=new Game();
const audio=new Soundscape(()=>game.state.settings);
const escapeText=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const villageName=()=>escapeText(game.state.name||'Ashwood Village');
const fmt=n=>Math.floor(n||0).toLocaleString();
const seconds=t=>Math.max(0,Math.ceil((t-Date.now())/1000));
let authMode='landing',authUser,authProviders={},authError=new URLSearchParams(location.search).get('auth_error'),syncVersion=game.state.syncedAt??null,syncOff=game.unreadable,stopped=false;let journey=null;const combatFeed=[];let objectiveRevealAt=0;
const atlasOrder=['townhall','goldmine','elixir','barracks','cannon','archertower','storage','wall'];
const order=['townhall','cottage','builderhut','goldmine','elixir','storage','barracks','archerlodge','gianthall','cannon','archertower','wall'];
const ART_ALIAS={archerlodge:'barracks',gianthall:'barracks'};
const DEFENDER_NAMES={goblin:'Goblin Raider',slinger:'Goblin Slinger'};
const guides={
 rowan:{name:'O Algo',role:'The patient planner',description:'Calm, careful, and always one step ahead. Build a lasting home one sensible decision at a time.',quote:'Every great kingdom begins with a little care.'},
 strudel:{name:'Case Baker',role:'The steady provisioner',description:'Warm, practical and always with something fresh from the oven. Learn to build a village that feeds itself.',quote:'Good foundations rise like good bread.'},
 welix:{name:'Welix Fang',role:'The sumo wrestler',description:'A sumo wrestler with a steady stance and a patient spirit. Learn to build a village on strong foundations.',quote:'Stand firm. Every strong village starts with balance.'}
};
let tab='village',modalType=null,selectedId=null,movingId=null,lastResult=null,guideCandidate=null,guideChange=false,lastTutorial=game.state.tutorial,placeSuggestion=null;
const art=(type,level=1)=>type==='wall'&&level<=1?`<div class="building-art wall-card-art"></div>`:type==='gianthall'?`<div class="building-art giant-lodge-art"></div>`:type==='archerlodge'||type==='cottage'&&level>=2?`<div class="building-art growth-building-art ${type}" style="--growth-col:${type==='archerlodge'?0:1}"></div>`:['cottage','builderhut'].includes(type)?`<div class="building-art settlement-building-art ${type}" style="--settlement-col:${type==='cottage'?0:1}"></div>`:`<div class="building-art ${ART_ALIAS[type]?'role-'+type:''}" style="--col:${atlasOrder.indexOf(ART_ALIAS[type]||type)%4};--row:${Math.floor(atlasOrder.indexOf(ART_ALIAS[type]||type)/4)}"></div>`;
const guideArt=(id,cls="")=>`<div class="guide-art ${id} ${cls}" role="img" aria-label="${guides[id]?.name||'Village guide'}"></div>`;
// Patch live interface nodes instead of replaying their entrance animations.
// Keys identify interactive controls and queue jobs; unkeyed layout/text nodes
// retain their position. New dialogs are mounted deliberately by modal().
function uiNodeKey(node){if(node.nodeType!==1)return '';if(node.id)return '#'+node.id;for(const name of ['data-ui-key','data-queue-id','data-train','data-workplace','data-assign','data-unassign','data-build','data-tab','data-action','data-move','data-upgrade','data-repair','data-rebuild','data-destroy','data-bank','data-rush-upgrade','data-rush-construction','data-collect','data-gate','data-wall-upgrade','data-objective','data-raid'])if(node.hasAttribute(name))return name+':'+node.getAttribute(name);return '';}
function sameUiNode(current,next){return current.nodeType===next.nodeType&&current.nodeName===next.nodeName&&uiNodeKey(current)===uiNodeKey(next);}
function patchUiNode(current,next){
 if(current.nodeType===3||current.nodeType===8){if(current.nodeValue!==next.nodeValue)current.nodeValue=next.nodeValue;return;}
 const focused=current.ownerDocument?.activeElement===current;
 for(const attr of [...current.attributes])if(!next.hasAttribute(attr.name))current.removeAttribute(attr.name);
 for(const attr of [...next.attributes])if(current.getAttribute(attr.name)!==attr.value)current.setAttribute(attr.name,attr.value);
 if(!focused&&['INPUT','TEXTAREA','SELECT'].includes(current.nodeName)&&current.value!==next.value)current.value=next.value;
 patchUiChildren(current,next);
}
function patchUiChildren(current,next){
 let cursor=current.firstChild;
 for(const wanted of [...next.childNodes]){
  let child=cursor;
  if(!child||!sameUiNode(child,wanted)){
   child=null;const key=uiNodeKey(wanted);
   if(key)for(let candidate=cursor;candidate;candidate=candidate.nextSibling)if(sameUiNode(candidate,wanted)){child=candidate;break;}
   if(child)current.insertBefore(child,cursor);else{child=wanted.cloneNode(true);current.insertBefore(child,cursor);}
  }
  patchUiNode(child,wanted);cursor=child.nextSibling;
 }
 while(cursor){const next=cursor.nextSibling;current.removeChild(cursor);cursor=next;}
}
function html(selector,markup){const el=typeof selector==='string'?$(selector):selector;if(!el||el._markup===markup)return;const doc=el.ownerDocument;if(el.childNodes&&doc?.createElement){const template=doc.createElement('template');template.innerHTML=markup;patchUiChildren(el,template.content);}else el.innerHTML=markup;el._markup=markup;}

function toast(message,ok=true){if(!message)return;const el=document.createElement('div');el.className=`toast ${ok?'success':'error'}`;el.innerHTML=icon(ok?'check':'help')+`<span>${message}</span>`;$('#toasts').append(el);while($('#toasts').children.length>3)$('#toasts').firstElementChild.remove();setTimeout(()=>{el.classList.add('fx-out');setTimeout(()=>el.remove(),220);},3600);}
function result(r,quiet=false){if(!r)return;if(!quiet||!r.ok)toast(r.message,r.ok);if(!r.ok)audio.play('error');render();return r;}
function tutorial(){return game.state.guide?TUTORIAL[game.state.tutorial]:null;}
function busy(b){return b.constructingUntil>Date.now()||b.upgradingUntil>Date.now();}
function jobProgress(b){const end=b.constructingUntil||b.upgradingUntil,start=(b.constructingUntil?b.constructingStartedAt:b.upgradingStartedAt)||end-BUILDINGS[b.type].time*1000;return Math.max(0,Math.min(100,(Date.now()-start)/(end-start)*100));}

const world=new World($('#world'),game,{
 onSelect:b=>{document.body.classList.remove('build-menu-open');selectedId=b?.id||null;world.selected=selectedId;if(b&&!game.battle)game.selectBuilding?.(b.id);render();audio.play('click');},
 onPaintWalls:(cells)=>{let placed=0,stop=null,first=null;for(const cell of cells){const r=game.build('wall',cell.x,cell.y);if(r.ok){placed++;if(tutorial()){world.placing=null;placeSuggestion=null;break;}}else{first??=r.message;if(/need \d+ gold|limit/.test(r.message)){stop=r.message;break;}}}
  if(placed){audio.play('build');renderDock();render();toast(`${placed} wall segment${placed>1?'s':''} placed.${game.state.jobQueue?.length?' Extras wait for free builders.':''}${stop?` Stopped: ${stop}`:''}`);}else toast(stop||first||'Choose clear ground for the wall.');},
 onPlace:(type,x,y)=>{const r=movingId?game.move(movingId,x,y):type==='wall'?game.buildBorderWall(x+.5,y+.5):game.build(type,x,y);if(r.ok){world.placing=null;world.movingId=null;movingId=null;placeSuggestion=null;document.body.classList.remove('build-menu-open');if(!tutorial())selectedId=r.building?.id||null;renderDock();audio.play('build');}result(r);},
 onDeploy:(type,x,y)=>game.battle?.spectator?null:result(game.deploy(type,x,y),true)
});
world.inputGuard=action=>{
 if(!game.state.guide||!game.state.villageNamed||journey||modalType==='guide'||modalType==='village-name')return false;
 if(action.action==='inspect'&&game.battle?.status==='active')return true;
 const step=tutorial();if(!step)return !game.battle||game.battle.phase!=='scout';
 if(step.action==='assign')return action.action==='select'&&action.building?.type===step.type;
 if(step.action==='bank')return action.action==='select'&&action.building?.type==='townhall';
 if(step.action==='upgrade')return action.action==='select'&&action.building?.type===step.type;
 if(step.action==='build')return action.action==='place'&&action.type===step.type&&!game.state.buildings.some(b=>b.type===step.type&&busy(b));
 if(step.action==='battle'&&game.battle?.phase!=='scout'&&action.action==='deploy'){
  const preferred=game.battle.available.giant?'giant':game.battle.available.warrior?'warrior':'archer';
  return game.battle.hadDeployment||action.type===preferred;
 }
 if(step.action==='battle'&&game.state.tutorialLost&&!game.battle)return action.action==='select'||action.action==='place'&&['barracks','archerlodge','gianthall'].includes(action.type);
 return false;
};

function renderResources(){html('#profile>span',`<span class="village-name">${villageName()}</span><small id="player-level">Level ${game.state.level} · ${fmt(game.state.trophies)} trophies</small>`);if(game.battle){html('#resources',`<div class="faction-matchup"><span class="friendly-team">${icon('shield')} ${game.battle.spectator?'ATTACKERS':`${villageName().toUpperCase()} ARMY`}</span><b>VS</b><span class="enemy-team">${icon('flag')} ${game.battle.spectator?'YOUR VILLAGE':game.battle.enemy.faction.toUpperCase()}</span></div>`);return;}html('#resources',['gold','elixir','gems'].map(k=>`<div class="resource ${k}"><div class="resource-icon">${icon(k==='gems'?'gem':k)}</div><div class="resource-info"><label>${k[0].toUpperCase()+k.slice(1)}</label><strong>${fmt(game.state[k])}</strong><div class="resource-track"><i style="width:${Math.max(0,Math.min(100,game.state[k]/(k==='gems'?100:game.capacity())*100))}%"></i></div></div></div>`).join(''));$('#player-level').textContent=`Level ${game.state.level} · ${fmt(game.state.trophies)} trophies`;}
function renderQuests(){const qs=game.getQuests();if(modalType==='goals')showGoals();$('#quest-count').textContent=`${qs.filter(q=>q.claimed).length}/${qs.length}`;html('#quests',qs.filter(q=>!q.claimed).slice(0,3).map(q=>`<button class="quest ${q.progress>=q.target?'complete':''}" data-quest="${q.id}"><span class="quest-check">${q.progress>=q.target?icon('check'):''}</span><span class="quest-copy"><strong>${q.name}</strong><small>${q.description}</small><span class="progress"><i style="width:${q.progress/q.target*100}%"></i></span><span class="reward">${q.progress>=q.target?'Claim reward':`${q.progress} / ${q.target}`}<span>${icon(q.resource==='gems'?'gem':q.resource)} ${fmt(q.reward)}</span></span></span></button>`).join('')||'<div class="empty-state">All village goals completed. Your kingdom is thriving.</div>');}
function renderBuilders(){const jobs=game.state.buildings.filter(busy);html('#builders',jobs.length?jobs.map(b=>`<div class="builder-row"><span class="builder-icon">${icon('builders')}</span><div><strong>${BUILDINGS[b.type].name}</strong><small>${b.constructingUntil?'Under construction':`Upgrading to level ${b.level+1}`} · ${seconds(b.constructingUntil||b.upgradingUntil)}s</small><div class="progress"><i style="width:${jobProgress(b)}%"></i></div></div><span class="work-dot"></span></div>`).join(''):`<div class="builder-row"><span class="builder-icon">${icon('builders')}</span><div><strong>${game.builderLimit?'Your builders are ready':'Your hut needs builders'}</strong><small>${game.builderLimit} builders available · ${game.populationSummary().available} citizens awaiting work.</small></div><span class="available-dot"></span></div>`);const count=Object.values(game.state.army).reduce((a,b)=>a+b,0);$('#army-count').textContent=`${count} ${count===1?'troop':'troops'}`;html('#army-preview',Object.entries(TROOPS).map(([k,t])=>`<div class="unit-mini"><span class="unit-face ${k}">${troopIcon(k)}</span><strong>${game.state.army[k]}</strong><small>${t.name}</small></div>`).join(''));}
function renderDock(){
 html('#build-dock',tab==='army'?Object.entries(TROOPS).map(([type,t])=>`<button class="building-card troop-dock" data-train-open="${type}"><span class="unit-face ${type}">${troopIcon(type)}</span><span class="building-name">${t.name}</span><span class="building-price purple">${icon('elixir')} ${fmt(t.cost)}</span></button>`).join(''):order.map(type=>`<button class="building-card ${world.placing===type?'chosen':''}" data-build="${type}" ${game.state.buildings.filter(b=>b.type===type).length>=game.buildLimit(type)?"disabled":""}>${art(type)}<span class="owned-limit">${game.state.buildings.filter(b=>b.type===type).length}/${game.buildLimit(type)}</span><span class="building-name">${BUILDINGS[type].name}</span><span class="building-price">${icon('gold')} ${fmt(placeCost(type))} <small>${icon('clock')} ${placeTime(type)}s</small></span></button>`).join(''));
 if(tutorial()?.action==='build'&&document.body.classList.contains('build-menu-open'))$(`[data-build="${tutorial().type}"]`)?.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'});
}

// The Wall build item buys one border around the whole village, so its price and time differ from the legacy per-segment values.
const placeCost=type=>type==='wall'?BORDER_WALL_COSTS[0]:game.buildCost(type),placeTime=type=>type==='wall'?BORDER_WALL_SECONDS:BUILDINGS[type].time;
function selectBuild(type){if(game.battle)return;const border=type==='wall'&&game.state.buildings.find(v=>v.perimeter&&!v.demolishing);if(border){selectedId=border.id;world.selected=border.id;world.placing=null;movingId=null;world.movingId=null;document.body.classList.remove('build-menu-open');toast('Your village is already walled. Select the wall to upgrade or repair it.');renderDock();render();return;}movingId=null;world.movingId=null;world.placing=world.placing===type?null:type;selectedId=null;world.selected=null;if(world.placing){document.body.classList.remove('build-menu-open');$('#open-build').setAttribute('aria-expanded','false');toast(type==='wall'?'Hover inside your village to preview the full border and its gate, then click to build it.':`Position your ${BUILDINGS[type].name}, then click a clear footprint.`);audio.play('click');}renderDock();render();}
function buildingTitle(b){return b.type==='wall'?`${game.wallTier(b).name}${b.gate?' · Gate':''}`:BUILDINGS[b.type].name;}
function healthMarkup(b){if(b.constructingUntil>Date.now()||b.ruined)return '';const hp=game.health(b),max=game.maxHealth(b),pct=Math.round(hp/max*100);return `<div class="health-row ${hp<max?'damaged':''}"><span>${icon('heart')} Health ${fmt(hp)} / ${fmt(max)}${b.type==='townhall'&&hp<=TOWN_HALL_FLOOR?' · severely damaged':''}</span><div class="progress"><i style="width:${pct}%"></i></div></div>`;}
function structureActions(b){const out=[],destroy=b.type==='townhall'?'':`<button class="secondary danger" data-destroy="${b.id}">${icon('close')} ${b.ruined?'Clear ruins':'Destroy'}</button>`;if(b.ruined)return `<button class="primary" data-rebuild="${b.id}">${icon('hammer')} Rebuild · ${fmt(game.rebuildCost(b))} gold</button>${destroy}`;const repair=game.repairCost(b);out.push(`<button class="${repair>0?'primary':'secondary'} repair-action" data-repair="${b.id}" ${repair>0?'':"disabled title='Already at full health'"}>${icon('heart')} ${repair>0?`Repair · ${fmt(repair)} gold`:'Repair · Full health'}</button>`);if(b.type==='wall'&&!b.perimeter)out.push(b.gate?`<button class="secondary" data-gate="${b.id}:off">${icon('wall')} Remove gate</button>`:`<button class="secondary" data-gate="${b.id}:on">${icon('wall')} Fit gate · ${fmt(GATE_COST)} gold</button>`);if(destroy)out.push(destroy);return out.join('');}
function staffingMarkup(b){
 const slots=game.staffSlots(b),count=game.staffCount(b.id),p=game.populationSummary();
 if(!slots)return b.type==='cottage'?`<p class="settlement-detail">${icon('shield')} Homes for ${4} citizens · ${p.total} / ${p.housing} beds occupied</p>`:'';
 return `<div class="staffing-inline ${count<slots?'needs-staff':''}"><div><span class="eyebrow">${b.type==='builderhut'?'ASSIGNED BUILDERS':'ASSIGNED WORKERS'}</span><strong>${count} / ${slots}</strong><small>${count?'Staffed and ready':b.type==='builderhut'?'Assign builders to start village projects':'No workers assigned · operation stopped'}</small></div><div class="staff-controls"><button class="secondary" data-unassign="${b.id}" ${!count?'disabled':''} aria-label="Release one worker from ${BUILDINGS[b.type].name}">−</button><button class="primary" data-assign="${b.id}" ${count>=slots||!p.available?'disabled':''}>${icon('plus')} Assign${b.type==='builderhut'?' builder':' worker'}</button></div></div>`;
}
function renderSelection(){
 const el=$('#selected-panel'),b=game.state.buildings.find(b=>b.id===selectedId);if(!b||b.demolishing||game.battle){el.hidden=true;return;}el.hidden=false;
 const constructing=b.constructingUntil>Date.now(),upgrading=b.upgradingUntil>Date.now(),working=constructing||upgrading;
 // Countdown ticks update text and fill only. Keep hovered Bank/Finish buttons
 // attached to the same DOM nodes until the selected job actually changes.
 const workingKey=working?[b.id,b.type,b.level,b.constructingUntil,b.upgradingUntil,b.ruined,game.health(b),game.maxHealth(b)].join(':'):null;
 if(workingKey&&el._workingSelectionKey===workingKey){const timer=el.querySelector('[data-job-countdown]'),fill=el.querySelector('[data-job-fill]'),cost=el.querySelector('[data-rush-cost]'),bank=el.querySelector('[data-bank-balance]');if(timer)timer.textContent=`${seconds(b.constructingUntil||b.upgradingUntil)}s remaining`;if(fill)fill.style.width=`${jobProgress(b)}%`;if(cost)cost.textContent=String(Math.max(1,Math.ceil(((b.constructingUntil||b.upgradingUntil)-Date.now())/5000)));if(bank)bank.textContent=`${fmt(game.state.bankGold||0)} / ${fmt(game.bankCapacity())}`;return;}
 el._workingSelectionKey=workingKey;
 const nextLand=b.type==='townhall'&&b.level<5?`<p class="townhall-next">${icon('castle')} Next level: ${16+b.level*2} × ${16+b.level*2} land · ${fmt(1000*(b.level+1)**2)} bank capacity · 2 new citizens & beds</p>`:'';
 html(el,`${art(b.type,b.level)}<div class="selected-info"><span class="eyebrow">${constructing?'FOUNDATION LAID':b.ruined?'RUINS':`LEVEL ${b.level}`}</span><h3>${buildingTitle(b)}</h3><p>${b.ruined?'Destroyed. The ruin keeps its level and footprint until rebuilt. Rebuilding needs a free builder.':b.perimeter?b.level>=5?'Barbed perimeter with four automatic corner crossbows. Each fires 10 damage every 1.5 seconds within 2.88 tiles. Barbs deal 12 damage per second to nearby outsiders.':b.level>=4?'Barbed perimeter: 12 damage per second to outsiders near the fence. One shared health pool; upgrade to add four corner crossbows.':'A wall around your whole village with a matching gate. One health pool, one upgrade and one repair for the whole border.':BUILDINGS[b.type].description}</p>${healthMarkup(b)}${nextLand}${b.queued||b.upgradeQueued?`<div class="build-progress"><span>${icon('hammer')} ${b.queued?'Foundation laid':'Upgrade paid'} · waiting for a free builder</span></div>`:working?`<div class="build-progress"><span>${icon('hammer')} ${constructing?'Building':'Upgrading'} · <span data-job-countdown>${seconds(b.constructingUntil||b.upgradingUntil)}s remaining</span></span><div class="progress"><i data-job-fill style="width:${jobProgress(b)}%"></i></div></div>`:staffingMarkup(b)}</div><div class="selected-actions">${!constructing&&b.type==='townhall'?`<button class="secondary bank-open" data-bank="${b.id}">${icon('gold')} Bank <small data-bank-balance>${fmt(game.state.bankGold||0)} / ${fmt(game.bankCapacity())}</small></button>`:''}${working?`<button class="secondary" ${constructing?`data-rush-construction="${b.id}"`:`data-rush-upgrade="${b.id}"`}>${icon('gem')} Finish now · <span data-rush-cost>${Math.max(1,Math.ceil(((b.constructingUntil||b.upgradingUntil)-Date.now())/5000))}</span></button>`:`${structureActions(b)}${b.perimeter?'':`<button class="secondary" data-move="${b.id}">${icon('move')} Move</button>`}${BUILDINGS[b.type].production?`<button class="secondary" data-collect="${b.id}">${icon(b.type==='goldmine'?'gold':'elixir')} Collect ${fmt(b.stored)}</button>`:''}${['cottage','barracks','archerlodge','gianthall'].includes(b.type)?'':`<button class="primary" ${b.type==='wall'&&!b.perimeter?'data-wall-upgrade':'data-upgrade'}="${b.id}" ${b.level>=game.maxLevel(b)||b.ruined||!game.wallUpgradeable(b)&&b.type==='wall'&&!b.perimeter?'disabled':''}>${icon('hammer')} ${b.level>=game.maxLevel(b)?'Maximum level':b.type==='wall'?`Upgrade to ${WALL_TIERS[b.level].name} · ${fmt(game.upgradeCost(b))} gold`:`Upgrade · ${fmt(game.upgradeCost(b))} gold`}</button>`}`}</div><button class="close" id="deselect" aria-label="Close building">${icon('close')}</button>`);
}
function focusSettlementBuilding(id){
 closeModal();const b=game.state.buildings.find(b=>b.id===id);if(!b)return;
 selectedId=id;world.selected=id;document.body.classList.remove('build-menu-open');render();
}
function renderPopulation(){
 const p=game.populationSummary(),button=$('#population-overview');if(!button)return;button.hidden=!!game.battle||!game.state.guide||!game.state.villageNamed;
 html(button,`${icon('citizens')}<span>Citizens <strong>${p.total} / ${p.housing}</strong><small>${p.available} available · ${p.assigned} assigned</small></span>${icon('chevron')}`);
 if(modalType==='population')html('#population-content',populationContent());
 if(modalType==='bank')renderBankSummary();
}
function populationContent(){
 const p=game.populationSummary(),hut=game.state.buildings.some(b=>b.type==='builderhut'&&!b.constructingUntil),builders=game.builderLimit;
 return `<div class="settlement-stats"><div><span>Citizens</span><strong>${p.total} / ${p.housing}</strong><small>Occupied / available beds</small></div><div><span>Available</span><strong>${p.available}</strong><small>Ready for assignment</small></div><div><span>Builders</span><strong>${builders}</strong><small>${hut?'Assigned to the Builders’ Hut':'Arrival crew · build your hut'}</small></div></div><p class="help-text">${game.state.buildings.some(b=>b.type==='cottage'&&!b.constructingUntil)?p.total>=p.housing?'Housing is full. Build another cottage or upgrade the Town Hall to welcome more citizens.':`Next settler arrives in ${Math.ceil(p.nextArrivalIn||0)}s. Cottages provide room for your growing village.`:'Build a cottage to welcome new settlers. Your arrival camp houses the founding citizens.'}</p><div class="workplace-list">${game.state.buildings.filter(b=>!b.constructingUntil&&(game.staffSlots(b)||b.type==='cottage')).map(b=>{const slots=game.staffSlots(b),count=game.staffCount(b.id);return `<button class="workplace-row" data-workplace="${b.id}">${art(b.type,b.level)}<span><strong>${BUILDINGS[b.type].name}</strong><small>${slots?`${count} / ${slots} assigned${count<slots?' · needs workers':''}`:`${4} cottage beds`} · Level ${b.level}</small></span><span class="${slots&&!count?'workplace-alert':'workplace-ready'}">${slots&&!count?'!':icon('chevron')}</span></button>`;}).join('')||'<div class="empty-state">Your clearing is ready for its first foundations.</div>'}</div>`;
}
function populationOverview(){modal('Your village at work','CITIZENS & WORKPLACES','<div id="population-content"></div>','<button class="secondary" id="close-help">Back to village</button>','population');html('#population-content',populationContent());}
function townHallBank(){
 if(!game.state.buildings.some(b=>b.type==='townhall'&&!b.constructingUntil))return result({ok:false,message:'Complete the Town Hall before opening the bank.'});
 modal('Town Hall bank','SAVINGS FOR YOUR SETTLEMENT',`<div class="bank-intro">${icon('shield')}<p>Gold deposited here is separate from your spending balance. Your savings are protected from raids. Town Hall upgrades increase bank space and expand your land.</p></div>${tutorial()?.action==='bank'?'<p class="bank-lesson">Your guide: deposit 100 gold to learn how protected savings work.</p>':''}<div id="bank-summary"></div><label class="settlement-label" for="bank-amount">Gold to transfer</label><input class="settlement-input" id="bank-amount" type="number" min="1" step="1" inputmode="numeric" value="${tutorial()?.action==='bank'?100:''}" placeholder="Enter an amount" aria-describedby="bank-feedback"><p id="bank-feedback" role="status" aria-live="polite"></p>`,`<button class="primary" id="bank-deposit">${icon('gold')} Deposit gold</button><button class="secondary" id="bank-withdraw">Withdraw gold</button>`,'bank');renderBankSummary();$('#bank-amount')?.focus();
}
function renderBankSummary(){html('#bank-summary',`<div class="settlement-stats bank-stats"><div><span>Spending balance</span><strong>${fmt(game.state.gold)}</strong><small>Available gold</small></div><div><span>Protected bank</span><strong>${fmt(game.state.bankGold||0)} / ${fmt(game.bankCapacity())}</strong><small>${fmt(Math.max(0,game.bankCapacity()-(game.state.bankGold||0)))} free space</small></div></div>`);}
function transferBank(deposit){
 const field=$('#bank-amount');if(!field)return;const lesson=tutorial()?.action==='bank';const value=Number(field.value),r=deposit?game.bankDeposit(value):game.bankWithdraw(value);
 const feedback=$('#bank-feedback');if(feedback){feedback.textContent=r.message;feedback.className=r.ok?'transfer-success':'transfer-error';}field.setAttribute('aria-invalid',String(!r.ok));if(r.ok){audio.play('collect');renderBankSummary();render();if(lesson&&tutorial()?.action!=='bank')closeModal();}else audio.play('error');
}


function showGuidePicker(change=false){guideChange=change;guideCandidate=change?game.state.guide:null;modalType='guide';$('#app').inert=true;renderGuidePicker();$('.guide-option')?.focus();}
// Selecting a guide updates the open picker in place; rebuilding it replayed the entrance animation and reloaded the portraits (a visible flash).
function renderGuidePicker(){const screen=modalType==='guide'?$('#modal-root .guide-screen'):null;if(screen){screen.querySelectorAll('.guide-option').forEach(b=>{const on=b.dataset.guide===guideCandidate;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on));});const quote=screen.querySelector('.guide-footer p');if(quote)quote.textContent=guideCandidate?`“${guides[guideCandidate].quote}”`:'Find the right companion for your village.';const confirm=screen.querySelector('#guide-confirm');if(confirm){confirm.disabled=!guideCandidate;confirm.innerHTML=`${guideCandidate?`Set out with ${guides[guideCandidate].name}`:'Choose your guide'} ${icon('chevron')}`;}return;}renderGuidePickerFull();}
function renderGuidePickerFull(){html('#modal-root',`<div class="guide-backdrop"><section class="guide-screen" role="dialog" aria-modal="true" aria-label="Choose your village guide"><div class="guide-intro"><span class="eyebrow">${guideChange?'YOUR COMPANION':'YOUR STORY BEGINS'}</span><div class="guide-crest">${icon('castle')}</div><h1>${guideChange?'Who should walk <br>beside you?':'Every great story <br>starts with a guide.'}</h1><p>${guideChange?'Choose a guide. Your village and progress stay as they are.':'Choose a guide. They’ll teach you the basics.'}</p></div><div class="guide-options">${Object.entries(guides).map(([id,g])=>`<button class="guide-option ${guideCandidate===id?'selected':''}" data-guide="${id}" aria-pressed="${guideCandidate===id}"><span class="guide-selection">${icon('check')}</span><div class="guide-art-stage">${guideArt(id)}</div><span class="guide-name">${g.name}</span><span class="guide-role">${g.role}</span><span class="guide-description">${g.description}</span></button>`).join('')}</div><div class="guide-footer"><p>${guideCandidate?`“${guides[guideCandidate].quote}”`:'Find the right companion for your village.'}</p><button class="primary guide-confirm" id="guide-confirm" ${!guideCandidate?'disabled':''}>${guideCandidate?`Set out with ${guides[guideCandidate].name}`:'Choose your guide'} ${icon('chevron')}</button>${guideChange?'<button class="secondary" id="cancel-guide">Keep my guide</button>':''}</div></section></div>`);}

function showVillageNaming(rename=false){
 modal('Name your village',rename?'YOUR VILLAGE':'NEW VILLAGE',`<div class="village-naming"><div class="naming-guide">${guideArt(game.state.guide)}<div><span class="eyebrow">${guides[game.state.guide]?.name||'Your guide'}</span><p>Choose a name for your village.</p></div></div><label for="village-name">Village name</label><input id="village-name" type="text" maxlength="24" autocomplete="off" spellcheck="false" value="${rename?villageName():''}" placeholder="e.g. Willowbrook" aria-describedby="village-name-help village-name-error"><p id="village-name-help">2–24 characters. Letters, numbers, spaces, apostrophes and hyphens.</p><p id="village-name-error" role="status" aria-live="polite"></p></div>`,`<button class="primary" id="save-village-name">${rename?'Save village name':'Found my village'} ${icon('chevron')}</button>${rename?'<button class="secondary" id="cancel-village-name">Keep current name</button>':''}`,'village-name');
 $('#app').inert=true;$('#close-modal')?.remove();$('#village-name').focus();
}
function saveVillageName(){
 const field=$('#village-name');if(!field)return;const r=game.setVillageName(field.value);
 if(!r.ok){$('#village-name-error').textContent=r.message;field.setAttribute('aria-invalid','true');field.focus();audio.play('error');return;}
 const name=game.state.name;closeModal();audio.play('guide');render();toast(`Welcome to ${escapeText(name)}.`);
}

const buildToggle=document.createElement('button');buildToggle.id='open-build';buildToggle.className='hud-build-button';buildToggle.setAttribute('aria-label','Open build menu');buildToggle.innerHTML=`${icon('build')}<span>Build</span>`;$('.game-layout').append(buildToggle);
const populationButton=document.createElement('button');populationButton.id='population-overview';populationButton.className='population-overview';populationButton.setAttribute('aria-label','Open citizens and workplaces');$('.game-layout').append(populationButton);
// The build menu scrolls sideways with a mouse wheel (vertical wheel becomes horizontal) and natively with a trackpad swipe.
$('#build-dock')?.addEventListener('wheel',e=>{const dock=e.currentTarget;if(dock.scrollWidth<=dock.clientWidth+1)return;const dx=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(!dx)return;const before=dock.scrollLeft;dock.scrollLeft+=dx*(e.deltaMode===1?32:1);if(dock.scrollLeft!==before||(dx<0?before>0:before<dock.scrollWidth-dock.clientWidth))e.preventDefault();e.stopPropagation();},{passive:false});
const coach=document.createElement('div');coach.id='coach-shade';coach.innerHTML='<div class="coach-spotlight"></div><div class="coach-label"></div>';document.body.append(coach);
// Suggested tiles stay inside the village (not in the forest at the edge) and out from under the HUD panels, so the highlighted spot is always visible and clickable.
function hudBlocked(type,x,y){const size=BUILDINGS[type].size,p=world.point(x+size/2,y+size/2),c=world.canvas.getBoundingClientRect(),X=c.left+p.x,Y=c.top+p.y;if(X<c.left+40||X>c.right-40||Y<c.top+70||Y>c.bottom-60)return true;
 if(X<c.left+380&&Y>c.top+120&&Y<c.top+470)return true; // where the taller guide card sits during assign lessons
 // The Build menu is closed by the time a spot is suggested; its element stays on the page, so it is not listed.
 return ['.world-top .village-badge','#tutorial','#left-rail','#right-rail','.bottom-bar','#population-overview','.profile','.resource-bar','#selected-panel'].some(sel=>{const el=$(sel);if(!el||el.hidden)return false;const r=el.getBoundingClientRect();return r.width>0&&X>r.left-50&&X<r.right+50&&Y>r.top-110&&Y<r.bottom+20;});}
function nextOpenTile(type){
 const n=game.villageSize(),size=BUILDINGS[type].size,destinations={townhall:[7,6],goldmine:[4,5],elixir:[10,5],storage:[3,8],barracks:[5,9],archerlodge:[11,8],gianthall:[4,11],cannon:[8,10],archertower:[7,3],wall:[6,7]};
 const [cx,cy]=destinations[type]||[8,8],free=[];
 // Buildings stand much taller than their tiles, so compare the pictures: how much of the new one would overlap others.
 // The highlight frames the whole new picture; other pictures are trimmed a little because their edges are empty.
 const picture=(kind,x,y,level,trim)=>{const p=world.buildingPoint({type:kind,x,y}),m=world.spriteMetrics(kind,p.x,p.y,level);return{l:m.x+m.width*trim,r:m.x+m.width*(1-trim),t:m.y+m.height*trim,b:m.y+m.height*(1-trim)};};
 const others=game.state.buildings.filter(b=>!b.perimeter).map(b=>picture(b.type,b.x,b.y,b.level,.08));
 const covered=(x,y)=>{const a=picture(type,x,y,1,0);return others.reduce((sum,o)=>sum+Math.max(0,Math.min(a.r,o.r)-Math.max(a.l,o.l))*Math.max(0,Math.min(a.b,o.b)-Math.max(a.t,o.t)),0)/((a.r-a.l)*(a.b-a.t));};
 // First a tile clear of the screen panels and of other pictures, then the least overlapped one clear of the panels, then any.
 for(let pass=0;pass<3&&!free.length;pass++){const margin=pass<2?2:1;for(let y=margin;y<=n-size-margin;y++)for(let x=margin;x<=n-size-margin;x++){if(!game.canPlace(type,x,y)||pass<2&&hudBlocked(type,x,y))continue;const overlap=pass<2?covered(x,y):0;if(pass===0&&overlap>.04)continue;free.push({x,y,overlap:pass===1?overlap:0,d:Math.hypot(x-cx,y-cy)});}}
 return free.sort((p,q)=>p.overlap-q.overlap||p.d-q.d)[0];
}
function armyNeeded(type){return Math.max(0,STARTER_ARMY[type]-game.state.army[type]-game.state.queue.filter(q=>q.type===type).length);}
function tutorialInfo(){
 const step=tutorial();if(!step)return null;
 const buildings=game.state.buildings;let title=step.title,text=step.text,target=null,worldTarget=null,wait=false;
 if(step.action==='next')target='#tutorial-next';
 if(step.action==='goals')target=modalType==='goals'?'#goals-done':'#tutorial-goals';
 if(step.action==='supplies'){target='#claim-supplies';text=step.supplies==='village'?'You have no buildings, army, or resources yet. Open the founders’ caravan to receive 7,000 gold. You will spend it yourself to build every part of your village.':'You built the entire starter village. Claim the expedition reward of 1,100 elixir, then use the Barracks to recruit your own army.';}
 if(step.action==='build'){
  const type=step.type,pending=buildings.find(b=>b.type===type&&b.constructingUntil>Date.now());
  if(pending){text=`Your ${BUILDINGS[type].name} is under construction. Watch the foundation become a working building. ${seconds(pending.constructingUntil)} seconds remain.`;worldTarget=pending.perimeter?null:pending;wait=true;}
  else if(game.state.gold<placeCost(type)){const stored=buildings.reduce((n,b)=>n+(b.type==='goldmine'&&!b.constructingUntil?Math.floor(b.stored||0):0),0);if(stored>0){target='#collect';text=`You need ${fmt(placeCost(type))} gold for the ${BUILDINGS[type].name} but only have ${fmt(game.state.gold)}. Press Collect all to bring your mine’s stored gold into your wallet.`;}else{wait=true;text=`You need ${fmt(placeCost(type))} gold for the ${BUILDINGS[type].name}. Your staffed Gold Mine is still producing; collect its gold in a moment.`;}}
  else if(world.placing===type){if(type==='wall'){text='Hover over any tile in your village. A timber wall appears all around the border, with its matching gate always in the middle of the side facing the river. Click to build the whole wall for 500 gold.';placeSuggestion=null;}else{placeSuggestion ||=nextOpenTile(type);text=`Position the ${BUILDINGS[type].name} on the highlighted ground. The preview shows its real size. Gold is spent when you place its foundation.`;worldTarget=placeSuggestion?{...placeSuggestion,type}:null;}}
  else if(!document.body.classList.contains('build-menu-open')){target='#open-build';text=`Open Build to find your ${BUILDINGS[type].name}. ${step.text}`;}else{target=`[data-build="${type}"]`;text=step.text;}
 }
 if(step.action==='assign'){
  const homes=buildings.filter(b=>b.type===step.type&&!b.constructingUntil&&!b.ruined),building=homes.find(b=>game.staffCount(b.id)<(step.required||1))||homes[0];worldTarget=building;target=building&&selectedId===building.id?`[data-assign="${building.id}"]`:'#tutorial-staff';
  if(target!=='#tutorial-staff')worldTarget=null;
  text=`${step.text} Assigned: ${building?game.staffCount(building.id):0} / ${step.required||1}. Available citizens: ${game.populationSummary().available}.`;
 }
 if(step.action==='upgrade'){
  const mine=buildings.find(b=>b.type===step.type&&!b.constructingUntil&&!b.ruined&&!b.queued),cost=mine?game.upgradeCost(mine):0;
  if(mine?.upgradingUntil){worldTarget=mine;wait=true;text=`Your ${BUILDINGS[step.type].name} is being upgraded. ${seconds(mine.upgradingUntil)} seconds remain. Upgrading raises its output and storage.`;}
  else if(game.builderBusy()){worldTarget=mine;wait=true;text='Your builders are still busy with another job. The upgrade can start as soon as one is free.';}
  else if(game.state.gold<cost){target='#collect';text=`The upgrade costs ${fmt(cost)} gold and you have ${fmt(game.state.gold)}. Press Collect all to bring your mine’s stored gold into your wallet.`;}
  else if(mine&&selectedId===mine.id){target=`[data-upgrade="${mine.id}"]`;text=`Press Upgrade. It costs ${fmt(cost)} gold and your builders work on it for a short while. Higher levels hold and produce more.`;}
  else{worldTarget=mine;text=step.text;}
 }
 if(step.action==='bank'){target=modalType==='bank'?'#bank-deposit':'#tutorial-bank';text=modalType==='bank'?'Deposit 100 gold. It moves out of your spending balance into protected savings. Upgrade the Town Hall to grow both bank capacity and the village border.':step.text;}
 if(step.action==='collect'){
  const type=step.resource==='gold'?'goldmine':'elixir',stat=step.resource==='gold'?'collectedGold':'collectedElixir';
  const gathered=game.state.stats[stat]||0,stored=buildings.filter(b=>b.type===type&&!b.constructingUntil).reduce((n,b)=>n+Math.floor(b.stored||0),0),remaining=Math.max(0,step.target-gathered);
  if(stored<remaining){worldTarget=buildings.find(b=>b.type===type);wait=true;text=`Your ${BUILDINGS[type].name} generates ${step.resource} automatically, but it stays inside the building. Watch it fill: ${Math.min(step.target,gathered+stored)} / ${step.target}. Then collect it into your resource bar.`;}
  else{target='#collect';text=`Your ${step.resource} is ready. Click Collect all to move it from the producer into your available resources. Buildings cost gold; training costs elixir.`;}
 }
 if(step.action==='train'){
  const ready=Object.entries(STARTER_ARMY).reduce((n,[type,count])=>n+Math.min(count,game.state.army[type]),0),total=Object.values(STARTER_ARMY).reduce((a,b)=>a+b,0);
  const next=Object.keys(STARTER_ARMY).find(type=>armyNeeded(type)>0);
  if(modalType==='train'&&next){target=`[data-train="${next}"]`;text=`Recruit ${STARTER_ARMY[next]} ${TROOPS[next].name}${STARTER_ARMY[next]>1?'s':''}. ${TROOPS[next].description} The highlighted button queues the remaining troops for this lesson.`;}
  else if(!next){const waiting=game.state.queue.length>0&&!game.state.skipUsed;if(waiting){wait=false;target=modalType==='train'?'#rush-training':innerWidth<761?'[data-tab="army"]':'[data-action="train"]';text=`Your soldiers are queued in their lodges, and training takes a long time. Press Skip all: it costs the 1 gem your guide just gave you and finishes the whole queue at once. Ready: ${ready} / ${total}.`;}else{wait=true;target=modalType==='train'?'#training-queue h4':innerWidth<761?'[data-tab="army"]':'#army-preview';text=`Your soldiers are finishing training. Ready: ${ready} / ${total}.`;}}
  else{target=innerWidth<761?'[data-tab="army"]':'[data-action="train"]';text='Your completed Barracks unlocks training. Open the training grounds and spend elixir to recruit 8 Warriors, 4 Archers, and 1 Giant.';}
 }
 if(step.action==='battle'){
  if(game.battle?.paused){target='[data-objective="leave"]';title='The hall is broken';text='You reduced the Town Hall to 100 HP, which wins the raid. Combat is frozen. Take the loot to leave with 75% of the camp’s wealth, or press on and forfeit that payout for extra stars. Taking the loot is the safe choice.';}
  else if(game.battle?.phase==='scout'){target='#begin-deployment';title='Know your opponent';text='You are away from home at the Goblin Outpost. Red structures belong to the goblins. Your blue army is waiting off the battlefield. Inspect the camp, then choose Begin deployment. No fighting has started yet.';}
  else if(game.battle?.status==='active'){
   title=game.battle.phase==='combat'?'Battle is live':'Deploy your first soldier';
   if(!game.battle.hadDeployment){const type=game.battle.available.giant?'giant':game.battle.available.warrior?'warrior':'archer';if(world.deployType===type){worldTarget=null;text=`Click anywhere in the blue area outside the fence to deploy your ${TROOPS[type].name}. Red means troops cannot be placed. The battle clock and enemy defences begin only after your first troop enters.`;}else{target=`[data-deploy="${type}"]`;text=`Select your ${TROOPS[type].name}. Your troops are blue; the enemy goblin buildings and defences are red.`;}}
   else if(Object.values(game.battle.available).some(n=>n>0)){target='.battle-controls';text='The battle is live. Deploy the rest of your Warriors and Archers in the blue outer grass. Your soldiers seek enemy structures automatically; goblin towers fire back.';}
   else{text='Your blue army is fighting red goblin guards and defences. Both sides attack and take damage. Watch the combat feed. Reduce the Town Hall to 100 HP to win. Destroying half the camp earns a second star; clearing everything earns a third.';}
  }else if(modalType==='expedition'){target='#expedition-confirm';title='Choose who marches';text='Pick exactly how many Warriors, Archers and Giants leave. Everyone you keep home stays behind to defend, and the warnings tell you when too few remain. Then press March.';}else if(modalType==='campaign'){target='[data-raid="0"]';text='Your home village will stay safe here. Choose Scout & attack to travel to the separate Goblin Outpost battlefield.';}
  else if(game.state.tutorialLost){const homes=['barracks','archerlodge','gianthall'],open=homes.filter(t=>game.state.buildings.filter(b=>b.type===t).length<game.buildLimit(t)),pick=open.find(t=>game.state.gold>=game.buildCost(t))||open[0];title='Your army needs more room';
   if(!pick){target=modalType==='train'?'[data-train="warrior"]':innerWidth<761?'[data-tab="army"]':'[data-action="train"]';text='Your army could not take the outpost. Train fresh soldiers, then march again.';}
   else if(world.placing===pick){text=`Place the second ${BUILDINGS[pick].name} on open ground, then assign a citizen to staff it.`;}
   else if(!document.body.classList.contains('build-menu-open')){target='#open-build';text=`Your army could not take the outpost. Soldiers can only live in the space their homes give, so get more by building another ${BUILDINGS[pick].name}. Each extra home costs far more than the last (${fmt(game.buildCost(pick))} gold), so gather your gold first. Open Build.`;}
   else{target=`[data-build="${pick}"]`;text=`Choose the ${BUILDINGS[pick].name} for ${fmt(game.buildCost(pick))} gold. Staff it, train more soldiers and try the outpost again.`;}
  }
  else if(Object.values(game.state.army).every(n=>n===0)){target=modalType==='train'?'[data-train="warrior"]':innerWidth<761?'[data-tab="army"]':'[data-action="train"]';text='Your army needs reinforcements. Recruit more troops before returning to the outpost.';}
  else if(modalType&&!['campaign','expedition','objective'].includes(modalType)){target='#close-modal';title='Close this menu';text='Press the X in the corner to close this menu. The Escape key closes menus too. Then press To battle.';}
  else if(document.body.classList.contains('build-menu-open')){target='#open-build';title='Close this menu';text='Press Build again to close the menu. The Escape key closes menus too. Then press To battle.';}
  else if(selectedId&&!$('#selected-panel')?.hidden){target='#deselect';title='Close this panel';text='Press the X to close this panel. The Escape key closes it too. Then press To battle.';}
  else{target='[data-action="attack"]';text='Your village is complete and your army is trained. Open To battle to choose an enemy camp. We will leave your village and travel to enemy territory.';}
 }
 return {s:step,title,text,target,worldTarget,wait};
}

function renderTutorial(){const el=$('#tutorial'),info=tutorialInfo();$('#campaign-event').hidden=!!info;document.body.classList.toggle('coaching',!!info);document.body.classList.toggle('coaching-modal',!!info&&!!modalType&&!['guide','auth'].includes(modalType));if(!info||['guide','village-name','auth'].includes(modalType)||['Make yourself at home','account-conflict','terminal'].includes(modalType)||game.battle?.result||journey){el.hidden=true;coach.hidden=true;world.tutorialTarget=null;return;}if(modalType==='bank'){el.hidden=true;renderCoach(info);return;}el.hidden=false;const {s,title,text,wait}=info,g=guides[game.state.guide];html(el,`${guideArt(game.state.guide,"advisor-portrait")}<div class="tutorial-copy"><div class="tutorial-kicker"><span class="eyebrow">${g.name} · YOUR GUIDE</span><span class="coach-step">${game.state.tutorial+1} / ${TUTORIAL.length}</span></div><h3>${title}</h3><p>${text}</p>${s.action==='next'&&game.state.tutorial>0&&game.state.tutorial<TUTORIAL.length-1?`<div class="settlement-review">${STARTER_BUILDINGS.map(type=>`<span>${icon('check')} ${BUILDINGS[type].name}</span>`).join('')}</div>`:''}<div class="tutorial-bottom"><div class="tutorial-progress"><i style="width:${(game.state.tutorial+1)/TUTORIAL.length*100}%"></i></div>${s.action==='assign'?`<button class="primary tutorial-action" id="tutorial-staff">${icon('hammer')} Open ${BUILDINGS[s.type].name}</button>`:s.action==='bank'?`<button class="primary tutorial-action" id="tutorial-bank">${icon('gold')} Open Town Hall bank</button>`:s.action==='goals'?`<button class="primary tutorial-action" id="tutorial-goals">${icon('goals')} Show village goals</button>`:s.action==='supplies'?`<button class="primary supply-button" id="claim-supplies">${icon(s.supplies==='village'?'gold':'elixir')} ${s.supplies==='village'?'Open founders’ caravan':'Claim expedition supplies'}</button>`:s.action==='next'?`<button class="tutorial-next tutorial-action" id="tutorial-next">${game.state.tutorial===0?'Start my village':game.state.tutorial===TUTORIAL.length-1?'My village awaits':'Review complete · continue'} ${icon('chevron')}</button>`:`<span class="tutorial-checklist">${icon(game.battle?.phase==='combat'?'swords':wait?'clock':'target')} ${game.battle?.phase==='combat'?'Watch the live battle':wait?'Learning takes a moment':'Follow the highlight'}</span>`}</div></div>`);renderCoach(info);}
function positionTutorialCard(){
 const card=$('#tutorial'),dock=$('#build-dock');
 if(!card||card.hidden)return;
 const open=document.body.classList.contains('build-menu-open');
 card.style.removeProperty('width');card.style.removeProperty('max-height');
 if(document.body.classList.contains('staffing-lesson')){
  const selection=$('#selected-panel');
  if(selection&&!selection.hidden){const r=selection.getBoundingClientRect();if(innerWidth>760&&r.left>=280)card.style.width=`${Math.min(350,r.left-36)}px`;else{const top=card.getBoundingClientRect().top;card.style.maxHeight=`${Math.max(64,r.top-top-16)}px`;}}
 }
 card.classList.toggle('above-build-menu',open);
 if(open&&dock){const rect=dock.getBoundingClientRect(),top=Math.max(150,($('#population-overview')?.getBoundingClientRect().bottom||140)+12);card.style.setProperty('--tutorial-dock-clearance',`${Math.max(0,innerHeight-rect.top)+16}px`);card.style.setProperty('--tutorial-available-height',`${Math.max(100,rect.top-top-16)}px`);}
}
function renderCoach(info=tutorialInfo()){positionTutorialCard();if(!info||['guide','village-name','auth'].includes(modalType)||['Make yourself at home','account-conflict','terminal'].includes(modalType)||game.battle?.result||journey||game.battle?.phase==='combat'){coach.hidden=true;world.tutorialTarget=null;return;}let rect=null;world.tutorialTarget=null;if(info.worldTarget){const t=info.worldTarget;world.tutorialTarget={x:t.x,y:t.y,size:t.size||BUILDINGS[t.type]?.size||2};const local=t.id?world.screenPointForBuilding?.(t.id):null;const cr=$('#world').getBoundingClientRect();if(local)rect={x:cr.x+local.x-local.width/2,y:cr.y+local.y-local.height/2,width:local.width,height:local.height};else{const size=t.size||BUILDINGS[t.type]?.size||2,p=world.point(t.x+size/2,t.y+size/2);rect={x:cr.x+p.x-66,y:cr.y+p.y-55,width:132,height:95};}}else if(info.target){const el=$(info.target);if(el&&!el.hidden){const key=modalType+':'+info.target;if(coach.dataset.target!==key){coach.dataset.target=key;if(modalType==='train')el.scrollIntoView({block:'center',behavior:'instant'});}rect=el.getBoundingClientRect();}}coach.hidden=!rect;if(!rect)return;const spot=coach.querySelector('.coach-spotlight');Object.assign(spot.style,{left:`${rect.x-7}px`,top:`${rect.y-7}px`,width:`${rect.width+14}px`,height:`${rect.height+14}px`});const label=coach.querySelector('.coach-label');label.hidden=info.wait||info.target==='#tutorial-next'||document.body.classList.contains('build-menu-open');label.textContent='';label.hidden=true;Object.assign(label.style,{left:`${Math.max(12,Math.min(innerWidth-240,rect.x))}px`,top:`${Math.max(12,rect.y>130?rect.y-40:rect.y+rect.height+16)}px`});}

function modal(title,subtitle,body,footer='',type=title){const alreadyOpen=modalType===type&&!!$('#modal-root .modal')?.isConnected;const dialogClass=alreadyOpen?$('#modal-root .modal').className:'modal';if(!alreadyOpen)html('#modal-root','');modalType=type;html('#modal-root',`<div class="modal-backdrop" data-scene="${type==='village-name'?'guide':type==='result'?(game.battle?.result?.win?'victory':'defeat'):''}"><section class="${dialogClass}" role="dialog" aria-modal="true" aria-label="${title}"><header class="modal-header"><div><span class="eyebrow">${subtitle}</span><h2>${title}</h2></div>${type==='objective'?'':`<button class="close" id="close-modal" aria-label="Close dialog">${icon('close')}</button>`}</header><div class="modal-body">${body}</div>${footer?`<footer class="modal-footer">${footer}</footer>`:''}</section></div>`);if(!alreadyOpen)$('#close-modal')?.focus();renderTutorial();}
function closeModal(force){if(modalType==='auth')return;if(modalType==='pvp-wait'&&force!==true)return;if(modalType==='village-name'&&!game.state.villageNamed)return;if(modalType==='objective'&&game.battle?.paused)return;$('#app').inert=false;if(game.battle?.result){returnHome();return;}closeRoot();modalType=null;document.querySelectorAll('[data-tab]').forEach(el=>el.classList.toggle('active',el.dataset.tab==='village'));renderTutorial();}
function armyHelp(){const homes=Object.keys(TROOPS).map(k=>game.roleHomeStatus(k)),missing=homes.filter(h=>!h.built&&!h.building),building=homes.filter(h=>h.building),unstaffed=homes.filter(h=>h.built&&!h.staffed);if(missing.length===homes.length)return 'Your army starts empty. Build and staff a Warrior Barracks, Archer Lodge and Giant Lodge to recruit each role with elixir.';const parts=['Each role trains and lives in its own home. Review ready troops, recruit reinforcements and watch the queue.'];if(missing.length)parts.push(`Still to build: ${missing.map(h=>h.name).join(', ')}.`);if(building.length)parts.push(`Under construction: ${building.map(h=>h.name).join(', ')}.`);if(unstaffed.length)parts.push(`Needs an assigned attendant: ${unstaffed.map(h=>h.name).join(', ')}.`);return parts.join(' ');}
function trainBlocked(k,count,step){const t=TROOPS[k],h=game.roleHomeStatus(k);return !h.built||!h.staffed||!count||!!step&&!['train','battle'].includes(step.action);}
function training(){
 if(modalType==='train'&&$('#training-queue')?.isConnected){renderTrainingQueue();renderTutorial();return;}
 const step=tutorial(),homes=Object.fromEntries(Object.keys(TROOPS).map(k=>[k,game.roleHomeStatus(k)]));
 const ready=Object.values(game.state.army).reduce((a,b)=>a+b,0),canExpedition=game.settlementReady()&&ready>0&&(!step||step.action==='battle');
 const help=armyHelp();
 modal('Your army','ROSTER & TRAINING GROUNDS',`<p id="army-help" class="help-text">${help}</p><div id="army-status" class="help-text"></div><div class="troop-list">${Object.entries(TROOPS).map(([k,t])=>{const count=step?.action==='train'?armyNeeded(k):1,blocked=trainBlocked(k,count,step);return `<article class="troop-card" data-ui-key="troop-${k}"><div class="troop-icon unit-face ${k}">${troopIcon(k)}</div><div class="troop-detail"><h3>${t.name}</h3><p>${t.description}</p><p id="army-ready-${k}"></p><div class="troop-stats"><span>${icon('heart')} ${t.hp}</span><span>${icon('swords')} ${t.damage}</span><span>${icon('clock')} ${t.time}s</span></div></div><button class="primary${!blocked&&(game.state.elixir<t.cost*Math.max(1,count)||homes[k].used+t.space*Math.max(1,count)>homes[k].capacity)?' soft-off':''}" data-train="${k}" ${blocked?'disabled':''}>${!homes[k].built||!homes[k].staffed?'Locked':step?.action==='train'?count?`Train ${count}`:'Queued':'Train'}<small>${icon('elixir')} ${fmt(t.cost*Math.max(1,count))}</small></button></article>`;}).join('')}</div><div id="training-queue" class="training-queue"></div>`,`<span id="army-capacity">${icon('shield')} Soldier space: ${game.armySize()} / ${game.armyCapacity()}</span><button class="primary" id="army-expedition-action" data-action="attack" ${canExpedition?'':'disabled'}>${icon('swords')} Choose expedition</button>`,'train');renderTrainingQueue();document.querySelectorAll('[data-tab]').forEach(el=>el.classList.toggle('active',el.dataset.tab==='army'));renderTutorial();
}
function renderTrainingQueue(){const q=game.state.queue,step=tutorial();if(modalType==='train'){html('#army-help',armyHelp());Object.entries(TROOPS).forEach(([k,t])=>{const button=$(`[data-train="${k}"]`);if(!button)return;const count=step?.action==='train'?armyNeeded(k):1,h=game.roleHomeStatus(k);button.disabled=trainBlocked(k,count,step);button.classList?.toggle('soft-off',!button.disabled&&(game.state.elixir<t.cost*Math.max(1,count)||h.used+t.space*Math.max(1,count)>h.capacity));html(button,`${!h.built||!h.staffed?'Locked':step?.action==='train'?count?`Train ${count}`:'Queued':'Train'}<small>${icon('elixir')} ${fmt(t.cost*Math.max(1,count))}</small>`);});}const ready=Object.values(game.state.army).reduce((a,b)=>a+b,0),expedition=$('#army-expedition-action');if(expedition){expedition.disabled=!game.settlementReady()||ready===0||!!step&&step.action!=='battle';expedition.title=expedition.disabled?'Finish your starter village and train a ready troop before an expedition.':'Choose an enemy camp';}html('#army-status',`<strong>${ready} ready to deploy</strong> · ${q.length} training · ${game.armySize()} / ${game.armyCapacity()} soldier space`);Object.keys(TROOPS).forEach(k=>{const h=game.roleHomeStatus(k);html(`#army-ready-${k}`,`${game.state.army[k]||0} ready · ${q.filter(t=>t.type===k).length} in training · ${h.name}: ${h.built?`${h.used} / ${h.capacity} space${h.staffed?'':' · needs attendant'}`:h.building?'under construction':'not built'}`);});html('#army-capacity',`${icon('shield')} Soldier space: ${game.armySize()} / ${game.armyCapacity()}`);const queue=$('#training-queue'),showSkip=!step||step.action==='train',structureKey=JSON.stringify([showSkip,q.map(t=>[t.id,t.type,t.readyAt])]);
// Countdown-only refreshes must preserve the header and hovered Skip all node.
if(queue&&queue._queueStructureKey===structureKey){for(const timer of queue.querySelectorAll?.('[data-training-ready]')||[]){const item=q[Number(timer.dataset.trainingReady)];if(item)timer.textContent=`${seconds(item.readyAt)}s`;}}
else{if(queue)queue._queueStructureKey=structureKey;html('#training-queue',`<h4>Training queue <span class="badge">${q.length}</span><button class="secondary small" id="rush-training" ${showSkip?'':'hidden'} ${q.length?'':'disabled'} title="${q.length?'Finish the whole queue for 1 gem':'No troops are waiting to train'}">${icon('gem')} Skip all · ${SKIP_ALL_COST}</button></h4>${q.length?q.map((t,index)=>`<div class="queue-item" data-queue-id="${t.id}"><span>${troopIcon(t.type)} ${TROOPS[t.type].name}</span><strong data-training-ready="${index}">${seconds(t.readyAt)}s</strong></div>`).join(''):'<p class="muted">No troops in training. Recruit above once the matching role home is built and staffed.</p>'}`);}}

function campaign(){if(!game.settlementReady())return result({ok:false,message:'Complete your starter village before exploring the frontier.'});modal('The Strudel Frontier','FIVE LANDS TO RECLAIM',`<p class="help-text">Reduce the enemy Town Hall to 100 HP to win. It never falls, and combat pauses so you can choose between the loot and a longer assault. Half the camp earns a second star; clearing everything earns three.</p><div class="campaign-list">${CAMPAIGN.map((c,i)=>`<article class="campaign-card ${game.campaignUnlocked(i)?'':'locked'}"><span class="campaign-emblem">${icon(i===4?'trophy':i>1?'castle':'flag')}</span><div><span class="eyebrow">${c.region} · CHAPTER ${i+1}</span><h3>${c.name}</h3><p>${c.description}</p><span class="reward">${icon('gold')} ${fmt(c.gold*game.campState(i).loot)} <span>${icon('elixir')} ${fmt(c.elixir*game.campState(i).loot)}</span></span>${campStatus(i)}</div><div class="campaign-end"><span class="stars">${stars(game.state.completed[i]||0)}</span>${game.campState(i).broken?`<button class="secondary" data-camp-reset="${i}">${icon('hammer')} Rebuild camp</button>`:`<button class="${game.campaignUnlocked(i)?'primary':'secondary'}" data-raid="${i}" ${game.campaignUnlocked(i)?'':'disabled'}>${game.campaignUnlocked(i)?game.state.completed[i]?'Raid again':'Scout & attack':'Locked'}</button>`}</div></article>`).join('')}</div>`,'<span>Soldiers who survive come home. Those who fall are lost.</span>','campaign');document.querySelectorAll('[data-tab]').forEach(el=>el.classList.toggle('active',el.dataset.tab==='campaign'));}
function campStatus(i){const c=game.campState(i);if(!game.campaignUnlocked(i))return '';const mins=Math.ceil(c.refillIn/60),regrow=c.loot<1?` · stores ${Math.round(c.loot*100)}% full, refilled in ${mins>=60?`${Math.floor(mins/60)}h ${mins%60}m`:`${mins}m`}`:'';return c.broken?`<p class="camp-status ruined">${icon('flag')} Camp in ruins${regrow}. Rebuild it to raid again.</p>`:regrow?`<p class="camp-status">${icon('flag')} Camp standing${regrow}</p>`:'';}
let expeditionDraft=null,expeditionTarget=null;
function openExpedition(index){if(pvpUI.underAttack())return result({ok:false,message:'You are being raided. Practice camps open again when the raid is over.'});const check=game.campaignUnlocked(index)&&CAMPAIGN[index];if(!check)return result({ok:false,message:'Conquer the previous outpost first.'});if(!game.settlementReady())return result({ok:false,message:'Complete your settlement before starting an expedition.'});if(Object.values(game.state.army).every(n=>n===0))return result({ok:false,message:'Train some troops before raiding.'});expeditionTarget=index;presetExpedition('fit',true);renderExpedition();}
function presetExpedition(kind,silent){const army=game.state.army,draft={warrior:0,archer:0,giant:0};if(kind==='fit'||kind==='all'){let room=game.expeditionCapacity();for(const k of['giant','warrior','archer']){const n=Math.min(army[k]||0,Math.floor(room/TROOPS[k].space));draft[k]=n;room-=n*TROOPS[k].space;}}else if(kind==='half'){let room=game.expeditionCapacity();for(const k of['giant','warrior','archer']){const n=Math.min(Math.ceil((army[k]||0)/2),Math.floor(room/TROOPS[k].space));draft[k]=n;room-=n*TROOPS[k].space;}}expeditionDraft=draft;if(!silent)renderExpedition();}
function adjustExpedition(k,delta){if(!TROOPS[k])return;const max=game.state.army[k]||0;expeditionDraft[k]=Math.max(0,Math.min(max,(expeditionDraft[k]||0)+delta));renderExpedition();}
function renderExpedition(){const plan=game.planExpedition(expeditionDraft),enemy=CAMPAIGN[expeditionTarget],rows=Object.entries(TROOPS).map(([k,t])=>{const have=plan.available[k]||0;return `<article class="expedition-row"><div class="troop-icon unit-face ${k}">${troopIcon(k)}</div><div class="expedition-name"><h3>${t.name}</h3><small>${t.space} space each</small></div><dl class="expedition-counts"><div><dt>Available</dt><dd>${have}</dd></div><div class="taking"><dt>Taking</dt><dd>${plan.taking[k]}</dd></div><div><dt>Staying</dt><dd>${plan.staying[k]}</dd></div></dl><div class="expedition-step"><button class="secondary" data-exp-step="${k}:-1" aria-label="Take one fewer ${t.name}" ${plan.taking[k]<=0?'disabled':''}>−</button><button class="secondary" data-exp-step="${k}:1" aria-label="Take one more ${t.name}" ${plan.taking[k]>=have?'disabled':''}>+</button></div></article>`;}).join(''),warnings=plan.warnings.map(w=>`<p class="expedition-warning">${icon('flag')} ${w}</p>`).join(''),errors=plan.errors.map(w=>`<p class="expedition-error">${w}</p>`).join('');modal(`March on ${enemy.name}`,'CHOOSE YOUR EXPEDITION',`<p class="help-text">Soldiers you take leave the village and cannot defend it until the raid ends. Soldiers who fall in battle are lost for good. Anyone you keep home stays to defend.</p><div class="expedition-list">${rows}</div><div class="expedition-summary"><span><strong id="expedition-space">${plan.takingSpace} / ${plan.capacity}</strong> expedition space</span><span><strong id="expedition-home">${plan.defense.space} / ${plan.defense.capacity}</strong> home defence space</span></div>${warnings}${errors}<div class="expedition-presets"><button class="secondary small" data-exp-preset="all">Take as many as fit</button><button class="secondary small" data-exp-preset="half">Take half</button><button class="secondary small" data-exp-preset="none">Clear</button></div>`,`<span>Every soldier still standing returns home after the raid.</span><button class="primary" id="expedition-confirm" ${plan.ok?'':'disabled'}>${icon('swords')} March out</button>`,'expedition');}
const journeyOverlay=document.createElement('div');journeyOverlay.className='journey-overlay';journeyOverlay.hidden=true;journeyOverlay.setAttribute('role','status');journeyOverlay.setAttribute('aria-live','polite');document.body.append(journeyOverlay);
const phaseAnnouncement=document.createElement('div');phaseAnnouncement.className='phase-announcement';phaseAnnouncement.hidden=true;document.body.append(phaseAnnouncement);
function beginJourney(kind,enemy,done){
 const home=kind==='home';journey={until:Date.now()+(matchMedia('(prefers-reduced-motion:reduce)').matches?500:home?1600:2600),done};
 journeyOverlay.style.setProperty('--journey-duration',home?'1.6s':'2.6s');journeyOverlay.hidden=false;journeyOverlay.innerHTML=`<div class="journey-content"><span class="eyebrow">${home?'THE EXPEDITION RETURNS':'LEAVING YOUR HOME VILLAGE'}</span><div class="journey-route"><div class="journey-stop ${home?'enemy':'friendly'}">${icon(home?'flag':'castle')}<span>${home?enemy.name:villageName()}</span></div><div class="journey-road"><i></i><span>${icon('swords')}</span></div><div class="journey-stop ${home?'friendly':'enemy'}">${icon(home?'castle':'flag')}<span>${home?villageName():enemy.name}</span></div></div><h2>${home?`Home to ${villageName()}`:`Crossing into ${enemy.faction||'enemy'} territory`}</h2><p>${home?'Your village and collected rewards await.':'Your village stays behind. Your army marches to a separate enemy camp.'}</p><div class="journey-progress"><i></i></div></div>`;
 renderTutorial();audio.play(home?'home':'panel');
}
function announcePhase(title,description){phaseAnnouncement.hidden=false;phaseAnnouncement.innerHTML=`${icon('swords')}<h2>${title}</h2><p>${description}</p>`;phaseAnnouncement.classList.remove('playing');void phaseAnnouncement.offsetWidth;phaseAnnouncement.classList.add('playing');setTimeout(()=>phaseAnnouncement.hidden=true,1900);}
function startBattle(index,taking){if(pvpUI.underAttack())return result({ok:false,message:'You are being raided. Practice camps open again when the raid is over.'});document.body.classList.remove('build-menu-open');
 const r=game.startBattle(index,taking);if(!r.ok)return result(r);audio.tick(true,false,false);$('#toasts').replaceChildren();closeModal();selectedId=null;world.placing=null;world.selected=null;world.center();world.deployType='warrior';lastResult=null;combatFeed.length=0;
 beginJourney('battle',game.battle.enemy,()=>{world.enterBattle?.();render();});render();
}
function renderBattle(){
 const battle=game.battle,el=$('#battle-overlay');document.body.classList.toggle('in-battle',!!battle);document.body.classList.toggle('scouting',battle?.phase==='scout');
 $('#left-rail').hidden=!!battle;$('#right-rail').hidden=!!battle;$('.bottom-bar').hidden=!!battle;$('.world-top').hidden=!!battle;el.hidden=!battle||battle.status!=='active';
 if(!battle){html('[data-action="attack"]',`${icon('battle')}<div>To battle</div>`);return;}
 if(battle.spectator){el.hidden=false;html(el,pvpUI.watchMarkup(battle));return;}
 if(battle.result){if(lastResult!==battle.result){lastResult=battle.result;showResult(battle);}return;}
 if(battle.paused&&modalType!=='objective'&&performance.now()>=objectiveRevealAt)showObjective();
 const scout=battle.phase==='scout',live=battle.phase==='combat',left=Object.values(battle.available).reduce((a,b)=>a+b,0);
 html(el,`<div class="battle-hud"><button class="secondary" id="retreat">${icon('flag')} ${live?'End battle':'Return home'}</button>${battle.pvp?raidBadge(battle.enemy.name):`<div class="battle-title enemy-title"><span class="eyebrow">ENEMY TERRITORY · ${battle.enemy.region.toUpperCase()}</span><h2>${battle.enemy.name}</h2><div class="defender-count">${icon('shield')} ${battle.defenders?.filter(d=>!d.dead).length||0} enemy guards remaining</div>${battle.civilians?.length?`<div class="defender-count">${icon('flag')} ${game.civilianStats().sheltered} / ${battle.civilians.length} villagers sheltered${game.civilianStats().lost?` · ${game.civilianStats().lost} lost`:''}</div>`:''}<div class="combat-status ${live?'live':''}"><i></i>${scout?'SCOUTING · NO FIGHTING YET':live?'BATTLE LIVE':'READY TO DEPLOY'}</div></div>`}<div class="battle-stats"><span>${icon('clock')} ${live?`${Math.ceil(battle.timeLeft)}s`:'Clock paused'}</span><strong>${battle.destruction}%</strong><span class="stars">${stars(battle.stars)}</span></div></div>${scout?`<div class="scout-briefing"><div class="scout-emblem">${icon('flag')}</div><span class="eyebrow">YOUR OPPONENT: ${battle.enemy.faction.toUpperCase()}</span><h3>Scout before you strike</h3><p>${battle.pvp?`This is ${escapeText(battle.enemy.name)}: <b>${battle.buildings.length} buildings</b>, ${battle.defenders.length} soldiers at home, and whatever cannons and towers are crewed. Your army is waiting outside their village.`:`These <b>${battle.buildings.length} red structures</b> belong to the ${battle.enemy.faction}. ${battle.defenders?.length||0} armed enemy guards will rush your blue troops and fight back alongside their towers. Your army is waiting outside the camp.`}</p><div class="scout-facts"><span>${icon('shield')} ${left} troops in reserve</span><span>${icon('target')} Break the Town Hall to win</span></div><button class="primary" id="begin-deployment">${icon('swords')} Begin deployment</button><small>The battle starts when you place your first troop.</small></div>`:`<div class="battle-controls"><div class="deploy-hint">${live?left?`BATTLE LIVE · ${left} TROOPS STILL IN RESERVE`:`YOUR BLUE ARMY IS FIGHTING ${battle.enemy.faction.toUpperCase()}`:'SELECT A TROOP CARD, THEN CLICK ANYWHERE IN THE BLUE AREA OUTSIDE THE FENCE (RED = NOT ALLOWED)'}</div><div class="deploy-troops">${Object.entries(TROOPS).map(([type,t])=>`<button class="deploy-card ${world.deployType===type?'active':''}" data-deploy="${type}" ${battle.available[type]?'':'disabled'}><span class="unit-face ${type}">${troopIcon(type)}</span><strong>Your ${t.name}</strong><span>×${battle.available[type]}</span></button>`).join('')}</div></div>`}${live?`<div class="combat-feed"><h4>${icon('swords')} LIVE COMBAT</h4>${combatFeed.slice(-3).map(log=>`<p class="${log.friendly?'friendly-attack':'enemy-attack'}">${log.text}</p>`).join('')||`<p>Your troops are advancing toward the ${battle.enemy.faction} defences.</p>`}</div>`:''}`);
}

function wallUpgradeOptions(id){const run=game.connectedWalls(id),ok=run.filter(b=>game.wallUpgradeable(b)),one=ok.filter(b=>b.id===id),cost=l=>l.reduce((n,b)=>n+game.upgradeCost(b),0);return{run,ok,one,cost};}
let wallUpgradeId=null;
function showWallUpgrade(id,count){wallUpgradeId=id;const o=wallUpgradeOptions(id),sel=game.state.buildings.find(b=>b.id===id);if(!sel)return;const n=Math.max(1,Math.min(o.ok.length||1,Number(count)||Math.min(5,o.ok.length)||1)),chosen=o.ok.slice(0,n),gold=game.state.gold,afford=c=>gold>=c;modal('Upgrade walls','WALL SEGMENTS',`<p class="help-text">Each segment you choose goes up one tier. You pay for every segment now. Builders work through them in order, so some wait their turn. ${o.run.length} segment${o.run.length>1?'s':''} are connected to this one.</p><div class="wall-upgrade-options"><article class="wall-upgrade-card"><h3>This segment</h3><p>${game.wallTier(sel).name} to ${WALL_TIERS[sel.level]?.name||'maximum'}.</p><button class="primary" data-wall-go="one" ${o.one.length&&afford(o.cost(o.one))?'':'disabled'}>${icon('hammer')} Upgrade · ${fmt(o.cost(o.one))} gold</button></article><article class="wall-upgrade-card"><h3>All connected</h3><p>${o.ok.length} of ${o.run.length} connected segments can be upgraded.</p><button class="primary" data-wall-go="all" ${o.ok.length&&afford(o.cost(o.ok))?'':'disabled'}>${icon('hammer')} Upgrade ${o.ok.length} · ${fmt(o.cost(o.ok))} gold</button></article><article class="wall-upgrade-card"><h3>A number</h3><p>The nearest segments first, starting with this one.</p><label class="wall-count">How many <input id="wall-count" type="number" min="1" max="${Math.max(1,o.ok.length)}" value="${n}" inputmode="numeric"></label><button class="primary" id="wall-go-n" data-wall-go="n" ${o.ok.length&&afford(o.cost(chosen))?'':'disabled'}>${icon('hammer')} <span id="wall-go-label">Upgrade ${chosen.length} · ${fmt(o.cost(chosen))} gold</span></button></article></div><p class="help-text">You have ${fmt(gold)} gold.</p>`,'<span>Walls need no staff, but each upgrade needs a builder.</span>','wall-upgrade');}
document.addEventListener('input',e=>{if(e.target.id!=='wall-count'||modalType!=='wall-upgrade')return;const o=wallUpgradeOptions(wallUpgradeId),n=Math.max(1,Math.min(o.ok.length||1,Math.floor(Number(e.target.value))||1)),chosen=o.ok.slice(0,n),cost=o.cost(chosen),btn=$('#wall-go-n'),label=$('#wall-go-label');if(label)label.textContent=`Upgrade ${chosen.length} · ${fmt(cost)} gold`;if(btn)btn.disabled=!o.ok.length||game.state.gold<cost;});
function showDestroyConfirm(id){const b=game.state.buildings.find(v=>v.id===id);if(!b||b.type==='townhall')return;const ruin=!!b.ruined,value=ruin?0:game.investedValue(b),name=buildingTitle(b),staff=game.staffCount(b.id);modal(ruin?'Clear the ruins?':`Destroy ${name}?`,ruin?'CLEAR THE LAND':'DESTROY STRUCTURE',`<p class="help-text">${ruin?'The rubble is removed and the tile becomes free to build on.':'This structure collapses and its tile becomes free. It cannot be sold, so <strong>nothing is refunded</strong>.'}</p>${ruin?'':`<div class="destroy-facts"><span>${icon('gold')} ${fmt(value)} gold invested is lost</span>${staff?`<span>${icon('shield')} ${staff===1?'Its worker becomes':`Its ${staff} workers become`} available again</span>`:''}</div>`}<p class="help-text">This cannot be undone.</p>`,`<button class="secondary" id="destroy-keep">Keep it</button><button class="primary danger" data-destroy-confirm="${b.id}">${icon('close')} ${ruin?'Clear ruins':'Destroy it'}</button>`,'destroy-confirm');}
function showObjective(){const b=game.battle;if(!b?.paused||!b.objective||b.objective.choice)return;const sp=game.objectiveSpoils(),n=v=>fmt(v);modal('The Town Hall is breaking','OBJECTIVE COMPLETE',`<p class="help-text">Your army has broken the ${b.enemy.name} Town Hall down to ${fmt(100)} HP. It will not fall further. The battle is frozen. Choose once; this cannot be undone.</p><div class="objective-choices"><article class="objective-card leave"><h3>Take the loot and leave</h3><p>The raid ends now. Surviving troops return home.</p><div class="objective-reward"><span>${icon('gold')} ${n(sp.leave.gold)}</span><span>${icon('elixir')} ${n(sp.leave.elixir)}</span></div><small>${b.pvp?'75% of their wallet, plus anything from mines and wells you destroyed.':'75% of the camp’s lootable gold and elixir.'}</small><button class="primary" data-objective="leave">${icon('flag')} Take the loot</button></article><article class="objective-card continue"><h3>Continue the assault</h3><p>Keep destroying the camp for extra stars. The main payout is forfeited for good, even if you retreat later.</p><div class="objective-reward forfeit"><span>${icon('gold')} −${n(sp.forfeit.gold)}</span><span>${icon('elixir')} −${n(sp.forfeit.elixir)}</span></div><small>Each structure destroyed pays only ${n(sp.perStructure.gold)} gold and ${n(sp.perStructure.elixir)} elixir. ${sp.structuresSoFar} of ${sp.structures} structures already down.</small><button class="secondary" data-objective="continue" ${game.campCleared()?'disabled':''}>${icon('swords')} ${game.campCleared()?'Nothing left to destroy':'Press on'}</button></article></div>`,'<span>Fighting resumes only if you continue. Bank savings are never at risk.</span>','objective');}
function showResult(b){const r=b.result;if(r.pvp){pvpUI.finished();return;}modal(r.win?`Victory for ${villageName()}!`:'The frontier holds','BATTLE COMPLETE',`<div class="result" data-outcome="${r.win?'victory':'defeat'}"><div class="result-stars stars">${stars(r.stars)}</div><h3>${r.win?'A tale worth telling.':'Every battle teaches us.'}</h3><p>${r.win?(r.cashedOut?'You broke the Town Hall and took the loot.':r.forfeited?'You pressed on and forfeited the main payout.':'Your army has earned this loot for the village.'):'Break the enemy Town Hall to win. Train a balanced force and lead with your Giants.'}</p><div class="stats-grid"><div class="stat"><span>Destruction</span><strong>${r.destruction}%</strong></div><div class="stat"><span>Gold earned</span><strong>${icon('gold')} ${fmt(r.gold)}</strong></div><div class="stat"><span>Elixir earned</span><strong>${icon('elixir')} ${fmt(r.elixir)}</strong></div>${r.civilians?.total?`<div class="stat"><span>Villagers</span><strong>${r.civilians.sheltered} safe · ${r.civilians.lost} lost${r.civilians.exposed?` · ${r.civilians.exposed} outside`:''}</strong></div>`:''}</div></div>`,'<button class="primary full" id="return-home">Return to village</button>','result');audio.tick(true,false,false);audio.play(r.win?'victory':'defeat');}
function returnHome(){const enemy=game.battle?.enemy,r=game.battle?.result,lost=!!r&&!r.pvp&&!r.win&&game.battle.deployed>0;if(!enemy)return;html('#modal-root','');modalType=null;beginJourney('home',enemy,()=>{game.closeBattle();lastResult=null;combatFeed.length=0;world.returnVillage?.();render();if(lost&&!tutorial())showLossAdvice();});}
// The guide only gives advice here: nothing is highlighted or locked.
function showLossAdvice(){const id=guides[game.state.guide]?game.state.guide:'rowan',open=['barracks','archerlodge','gianthall'].filter(t=>game.state.buildings.filter(b=>b.type===t).length<game.buildLimit(t)).map(t=>`${BUILDINGS[t].name} (${fmt(game.buildCost(t))} gold)`);
 const advice=open.length?`That camp was too strong for us. Soldiers can only live in the space their homes give, so buy another ${open.length>1?`${open.slice(0,-1).join(', ')} or ${open.at(-1)}`:open[0]}, staff it and train a bigger army.`:'That camp was too strong for us. Every army home is already built, so staff them all, fill them with fresh soldiers and try again.';
 modal(`Advice from ${guides[id].name}`,'AFTER THE BATTLE',`<div class="loss-advice">${guideArt(id)}<p class="help-text">${advice}</p></div>`,'<button class="primary full" id="close-help">Got it</button>','loss-advice');}

function settings(){modal('Make yourself at home','VILLAGE SETTINGS',`<div class="setting-row"><div><h3>Game audio</h3><p>Layered building, resource, and battle sounds.</p></div><button class="secondary" id="toggle-sound">${icon('volume')} ${game.state.settings.sound?'Sound on':'Sound off'}</button></div><div class="setting-row"><div><h3>Master volume</h3><p>Adjust the game volume.</p></div><input id="master-volume" aria-label="Master volume" type="range" min="0" max="100" value="${Math.round((game.state.settings.volume??.65)*100)}"></div><div class="setting-row"><div><h3>Soundtracks & ambience</h3><p>Music in the village and in battle, plus ambient sounds.</p></div><button class="secondary" id="toggle-ambience">${game.state.settings.music===false?'Enable':'Enabled'}</button></div><div class="setting-row"><div><h3>Your village</h3><p>${villageName()} · a name for your growing settlement.</p></div><button class="secondary" id="rename-village">Rename village</button></div><div class="setting-row"><div><h3>Your companion</h3><p>${guides[game.state.guide]?.name||'Choose a guide'} walks beside you.</p></div><button class="secondary" id="change-guide">Change guide</button></div><div class="setting-row"><div><h3>Terminal</h3><p>A quiet space to type.</p></div><button class="secondary" id="open-terminal">Open terminal</button></div>${authUser?`<div class="setting-row"><div><h3>Your account</h3><p>Signed in as ${escapeText(authUser.name)}. Log out to leave this device; your village stays on your account.</p></div><button class="danger" id="account-logout" data-account-logout>Log out</button></div>`:`<div class="setting-row"><div><h3>Save to an account</h3><p>You are a guest. Log in to keep this village and link it to your account.</p></div><button class="primary" id="account-login" data-account-login>Log in</button></div>`}<div class="setting-row"><div><h3>Support</h3><p>Make support or bug tickets on the Neon AI website.</p></div><button class="secondary" id="open-neon">Go to Neon AI</button></div>`);$('#modal-root .modal')?.classList.add('settings-modal');}
function openTerminal(){modal('Terminal','',`<div class="terminal-window"><label class="terminal-label" for="terminal-input">Terminal input</label><textarea id="terminal-input" aria-label="Terminal input" spellcheck="false" autocomplete="off" autocapitalize="off"></textarea></div>`,'','terminal');$('#modal-root .modal')?.classList.add('terminal-modal');$('#terminal-input')?.focus();}
function help(){modal('A little village wisdom','YOUR FIELD GUIDE',`<div class="help-grid">${[['castle','Lay a foundation','Choose a building, position the real preview on empty ground, and let your builders complete construction. Green footprints fit. Red footprints are blocked.'],['gold','Staff your workplaces','Assign available citizens to mines, wells and services. Unstaffed buildings show red alerts. Open Citizens & workplaces to review jobs, housing and builders.'],['shield','Protect your savings','Select the Town Hall and open Bank. Deposited gold is separate from your wallet. Town Hall upgrades expand your land and protected bank capacity together.'],['swords','Raise a balanced army','Giants absorb defensive fire. Warriors fight at close range. Archers strike from behind them.'],['flag','Reclaim the frontier','Select troops and deploy in the outer grass. Break the Town Hall down to 100 HP to win. Then choose: take the loot, or press on for more stars and give up that loot. Soldiers still standing come home.'],['hammer','Wall in your village','Choose Wall in Build and click inside the village to put one wall around the whole border. Upgrade or repair it as one structure. Barbed walls hurt attackers who press against them, and the Archer Fence also shoots from its four corners.'],['trophy','Raid other players','Win all five practice raids and sign in to unlock Raid players. The defender gets a 30 second warning. Break their Town Hall, then take the loot or keep destroying. Soldiers who fall are gone, banked gold is safe, and a raided village is shielded for 6 hours.']].map(([i,t,p])=>`<article><span>${icon(i)}</span><h3>${t}</h3><p>${p}</p></article>`).join('')}</div><p class="help-text">Drag to pan. Scroll or use the zoom controls. Escape cancels placement.</p>`,'<button class="primary" id="close-help">Back to the village</button>');}

function allowedDuringTutorial(button){
 const step=tutorial();if(!step)return !journey;
 const d=button.dataset,id=button.id;
 if(journey)return false;
 if(id==='settings'||id==='raid-players')return true;
 if(['population-overview','close-modal','close-help'].includes(id))return true;
 if(modalType==='population')return !!d.workplace;
 if(modalType==='Make yourself at home')return ['rename-village','open-terminal','toggle-sound','toggle-ambience','change-guide','account-login','account-logout','open-neon','close-modal'].includes(id);
 if(modalType==='bank')return step.action==='bank'&&['bank-deposit','bank-withdraw','tutorial-bank'].includes(id);
 if(step.action==='assign')return id==='tutorial-staff'||!!d.assign&&game.state.buildings.find(b=>b.id===d.assign)?.type===step.type||!!d.unassign&&game.state.buildings.find(b=>b.id===d.unassign)?.type===step.type;
 if(step.action==='bank')return id==='tutorial-bank'||!!d.bank;
 if(step.action==='upgrade')return id==='collect'||!!d.upgrade&&game.state.buildings.find(b=>b.id===d.upgrade)?.type===step.type;
 if(modalType==='village-name')return ['save-village-name','cancel-village-name'].includes(id);
 if(modalType==='auth'||modalType==='account-conflict')return true;
 if((d.tab==='army'||d.action==='train'||d.trainOpen)&&armyNavUnlocked())return true;
 if(step.action==='next')return id==='tutorial-next';
 if(step.action==='goals')return ['tutorial-goals','goals-done','open-goals','close-modal'].includes(id)||!!d.quest;
 if(step.action==='supplies')return id==='claim-supplies';
 if(step.action==='collect')return id==='collect';
 if(step.action==='build')return id==='open-build'||(id==='collect'&&game.state.gold<placeCost(step.type))||d.build===step.type&&!game.state.buildings.some(b=>b.type===step.type&&busy(b));
 if(step.action==='train')return d.tab==='army'||d.action==='train'||!!d.trainOpen||!!d.train&&armyNeeded(d.train)>0||id==='close-modal'||id==='rush-training';
 if(step.action==='battle')return id==='collect'||game.state.tutorialLost&&(id==='open-build'||['barracks','archerlodge','gianthall'].includes(d.build)||!!d.assign||!!d.unassign||id==='tutorial-staff')||d.tab==='army'||d.action==='train'||!!d.trainOpen||!!d.train||d.action==='attack'||id==='campaign-event'||d.raid==='0'||!!d.objective||!!d.expStep||!!d.expPreset||id==='expedition-confirm'||!!d.deploy||id==='begin-deployment'||id==='return-home'||id==='close-modal'||id==='deselect'||id==='open-build'&&document.body.classList.contains('build-menu-open');
 return false;
}

document.addEventListener('pointerdown',()=>{try{audio.unlock();}catch{}},{once:false,passive:true});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.closest('.taken-over'))return;if(modalType==='village-name'){if(!['save-village-name','cancel-village-name'].includes(b.id)){e.preventDefault();e.stopImmediatePropagation();}return;}if(modalType==='guide'){if(!b.dataset.guide&&!['guide-confirm','cancel-guide'].includes(b.id)){e.preventDefault();e.stopImmediatePropagation();}return;}if(tutorial()&&!game.battle?.result&&!allowedDuringTutorial(b)){e.preventDefault();e.stopImmediatePropagation();$('#tutorial').classList.remove('nudge');void $('#tutorial').offsetWidth;$('#tutorial').classList.add('nudge');audio.play('error');}},{capture:true});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;audio.play(['close-modal','close-help','deselect'].includes(b.id)?'close':d.tab||['settings','open-build'].includes(b.id)||d.action==='train'||d.action==='attack'?'panel':'click');
 if(d.guide){guideCandidate=d.guide;renderGuidePicker();$(`[data-guide="${d.guide}"]`)?.focus();return;}
 if(d.workplace)return focusSettlementBuilding(d.workplace);
 if(d.assign)return result(game.assignWorker(d.assign));
 if(d.unassign)return result(game.unassignWorker(d.unassign));
 if(d.bank)return townHallBank();
 if(d.build)return selectBuild(d.build);
 if(d.tab){if(d.tab==='army'){document.body.classList.remove('build-menu-open');return training();}if(d.tab==='campaign')return campaign();tab=d.tab;if(tab==='village')document.body.classList.remove('build-menu-open');document.querySelectorAll('[data-tab]').forEach(el=>el.classList.toggle('active',el.dataset.tab===tab));renderDock();return;}
 if(d.action==='train'||d.trainOpen)return training();if(d.action==='attack')return campaign();
 if(d.train){const r=game.train(d.train,tutorial()?.action==='train'?armyNeeded(d.train):1);if(r.ok){audio.play('trainStart');if(modalType==='train')training();}return result(r);}if(d.pvp)return pvpUI.click(b);if(d.raid!==undefined)return openExpedition(+d.raid);if(d.campReset!==undefined){const r=game.resetCamp(d.campReset);result(r);if(r.ok&&modalType==='campaign')campaign();return;}if(d.expStep){const[k,delta]=d.expStep.split(':');return adjustExpedition(k,+delta);}if(d.expPreset)return presetExpedition(d.expPreset);if(b.id==='expedition-confirm'){const target=expeditionTarget;return startBattle(target,{...expeditionDraft});}
 if(d.move){const v=game.state.buildings.find(v=>v.id===d.move);movingId=v.id;world.movingId=v.id;world.placing=v.type;selectedId=null;world.selected=null;render();toast('Choose a new clear footprint.');return;}
 if(d.objective){const r=game.chooseObjective(d.objective);if(r.ok&&modalType==='objective'){closeRoot();modalType=null;$('#app').inert=false;renderTutorial();}return result(r);}if(d.destroy){showDestroyConfirm(d.destroy);return;}if(d.destroyConfirm){const r=game.destroyStructure(d.destroyConfirm);closeRoot();modalType=null;$('#app').inert=false;selectedId=null;world.selected=null;result(r);if(r.ok)audio.play('destroy');render();return;}if(d.wallUpgrade){showWallUpgrade(d.wallUpgrade);return;}if(d.wallGo){const o=wallUpgradeOptions(wallUpgradeId);const n=Math.max(1,Math.min(o.ok.length,Number($('#wall-count')?.value)||1));const list=d.wallGo==='one'?o.one:d.wallGo==='all'?o.ok:o.ok.slice(0,n);const r=game.upgradeWalls(list.map(b=>b.id));result(r);if(r.ok){closeRoot();modalType=null;$('#app').inert=false;render();}return;}if(d.upgrade)return result(game.upgrade(d.upgrade));if(d.repair)return result(game.repair(d.repair));if(d.rebuild)return result(game.rebuild(d.rebuild));if(d.gate){const[gid,mode]=d.gate.split(':');return result(game.setGate(gid,mode==='on'));}if(d.rushUpgrade)return result(game.rushUpgrade(d.rushUpgrade));if(d.rushConstruction)return result(game.rushConstruction(d.rushConstruction));if(d.collect)return result(game.collect(d.collect));if(d.quest){const r=game.claimQuest(d.quest);if(r.ok)audio.play('collect');return result(r);}if(d.deploy){world.deployType=d.deploy;renderBattle();renderTutorial();return;}
 switch(b.id){
 case 'guide-confirm':if(!guideCandidate)return;game.chooseGuide(guideCandidate);audio.play('guide');if(!game.state.villageNamed)showVillageNaming();else{$('#app').inert=false;html('#modal-root','');modalType=null;render();}break;
 case 'save-village-name':saveVillageName();break;
 case 'rename-village':showVillageNaming(true);break;
 case 'cancel-village-name':closeModal();break;
 case 'cancel-guide':closeModal();break;
 case 'population-overview':populationOverview();break;
 case 'bank-deposit':transferBank(true);break;case 'bank-withdraw':transferBank(false);break;
 case 'tutorial-bank':townHallBank();break;
 case 'tutorial-staff':{const v=game.state.buildings.find(v=>v.type===tutorial()?.type&&!v.constructingUntil);if(v){selectedId=v.id;world.selected=v.id;render();}break;}
 case 'open-build':document.body.classList.toggle('build-menu-open');buildToggle.setAttribute('aria-expanded',String(document.body.classList.contains('build-menu-open')));renderDock();renderTutorial();break;
 case 'claim-supplies':result(game.claimSupplies(tutorial().supplies),true);break;
 case 'begin-deployment':result(game.beginDeployment(),true);announcePhase('Deploy your army','Choose a blue troop card, then place soldiers in the blue outer grass.');break;
 case 'tutorial-next':game.tutorialNext();render();break;
 case 'tutorial-goals':case 'open-goals':showGoals();break;
 case 'goals-done':game.tutorialGoals();closeModal();render();break;
 case 'collect':result(game.collect());break;
 case 'rush-training':result(game.rushTraining());break;
 case 'campaign-event':campaign();break;
 case 'close-modal':case 'close-help':closeModal();break;
 case 'settings':settings();break;case 'help':help();break;
 case 'zoom-in':world.zoomBy(.12);renderCoach();break;case 'zoom-out':world.zoomBy(-.12);renderCoach();break;case 'recenter':world.center();renderCoach();break;
 case 'deselect':selectedId=null;world.selected=null;render();break;
 case 'toggle-sound':game.toggleSound();audio.tick();settings();break;
 case 'toggle-ambience':game.state.settings.music=game.state.settings.music===false;game.state.settings.ambience=game.state.settings.music;game.save();audio.tick();settings();break;
 case 'change-guide':showGuidePicker(true);break;
 case 'profile':showProfile();break;
 case 'open-terminal':openTerminal();break;
 case 'open-neon':window.open('https://freestudyresources.org/','_blank','noopener');break;
 case 'destroy-keep':closeModal();break;case 'retreat':if(game.battle?.pvp&&!game.battle.deployed){pvpUI.abandon();break;}if(game.battle?.phase==='scout'||game.battle?.phase==='deploy')returnHome();else{game.endBattle();render();}break;case 'return-home':returnHome();break;
 }
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&modalType==='village-name'){e.preventDefault();saveVillageName();return;}if(e.key==='Escape'){if(modalType==='terminal'){e.preventDefault();closeModal();return;}if(world.painting){world.painting=null;world.ghostCells=null;world.cancelPaint=true;e.preventDefault();return;}if(modalType==='guide'||modalType==='auth'||modalType==='village-name'&&!game.state.villageNamed){e.preventDefault();return;}e.preventDefault();if(modalType)closeModal();else{world.placing=null;world.movingId=null;movingId=null;document.body.classList.remove('build-menu-open');selectedId=null;world.selected=null;renderDock();render();}}if(e.key==='Tab'&&modalType){const els=[...$('#modal-root').querySelectorAll('input:not([disabled]),button:not([disabled]),select:not([disabled]),textarea:not([disabled])')];if(e.shiftKey&&document.activeElement===els[0]){e.preventDefault();els.at(-1)?.focus();}else if(!e.shiftKey&&document.activeElement===els.at(-1)){e.preventDefault();els[0]?.focus();}}});
$('#modal-root').addEventListener('click',e=>{if(e.target.classList.contains('modal-backdrop')&&!tutorial()&&!game.battle?.result)closeModal();});
$('.left-rail .panel-heading')?.addEventListener('click',()=>{if(!tutorial())$('.left-rail').classList.toggle('collapsed');});
game.onChange(()=>render());
game.onEvent(ev=>{
 if(ev.type==='pvpAction')pvpUI?.actions();
 if(ev.type==='objective'){objectiveRevealAt=performance.now()+COLLAPSE_SECONDS*1000;audio.play('destroy');}

 const soundMap={collect:'collect',build:'build',constructed:'complete',upgrade:'complete',trained:'trained',deploy:'deploy',destroy:'destroy',destroyed:'destroy',upgradeStart:'upgradeStart',repaired:'complete'};
 if(soundMap[ev.type])audio.play(soundMap[ev.type]);if(ev.type==='attack')audio.play(ev.kind==='cannon'?'cannon':ev.kind==='arrow'?'arrow':ev.kind==='stone'?'stone':'melee');
 if(ev.type==='defenderKilled'){audio.play('fall');}if(ev.type==='supplies'){toast(ev.gold?`Founders’ caravan opened: +${fmt(ev.gold)} gold.`:'Expedition reward claimed: +1,100 elixir.');audio.play('collect');}if(ev.type==='battlePhase'&&ev.phase==='combat'){audio.tick(true,false,true);audio.play('horn');}if(ev.type==='deploy'&&game.battle?.deployed===1)announcePhase('Battle is live',`Your blue army is engaging the ${game.battle?.enemy.faction||'enemy defences'}.`);if(ev.type==='attack'){const friendly=ev.faction?ev.faction==='friendly':!!TROOPS[ev.source?.type],source=friendly?`Your ${TROOPS[ev.source?.type]?.name||'soldier'}`:ev.source?.displayName||DEFENDER_NAMES[ev.source?.type]||`${game.battle?.enemy.faction||'Enemy'} ${BUILDINGS[ev.source?.type]?.name||'defence'}`,target=friendly?ev.target?.displayName||DEFENDER_NAMES[ev.target?.type]||`${game.battle?.enemy.faction||'Enemy'} ${BUILDINGS[ev.target?.type]?.name||'structure'}`:`your ${TROOPS[ev.target?.type]?.name||'troop'}`;combatFeed.push({friendly,text:`${source} hit ${target} · ${ev.damage} damage`});if(combatFeed.length>6)combatFeed.shift();}if(ev.type==='tutorialSkip')toast(ev.reason);if(ev.type==='constructed')toast(`${BUILDINGS[ev.building.type].name} is ready.`);if(ev.type==='trained')toast(game.battle?`${TROOPS[ev.troop].name} trained at home and will wait in your village.`:`${TROOPS[ev.troop].name} has joined your army.`);if(ev.type==='upgrade')toast(`${BUILDINGS[ev.building.type].name} reached level ${ev.building.level}.`);
 if(ev.type==='tutorial'){selectedId=null;world.selected=null;renderDock();if(modalType==='train')renderTrainingQueue();audio.play('guide');}
});
function armyNavUnlocked(){const firstTraining=TUTORIAL.findIndex(step=>step.action==='train');return !tutorial()||firstTraining>=0&&game.state.tutorial>=firstTraining;}
function renderArmyNav(){
 const button=$('[data-tab="army"]');if(!button)return;
 const locked=!armyNavUnlocked();
 button.disabled=locked;button.classList.toggle('nav-locked',locked);
 button.title=locked?'Army unlocks during the training lesson, after you finish your village and Barracks.':'Open your army roster and training queue';
 if(locked)button.setAttribute('aria-label','Army — unlocks during the training lesson');else button.removeAttribute('aria-label');
}
function render(){document.body.classList.toggle('staffing-lesson',tutorial()?.action==='assign');if(lastTutorial!==game.state.tutorial){lastTutorial=game.state.tutorial;placeSuggestion=null;if(tutorial()?.action==='build')world.center();}$('#open-build').hidden=!!game.battle;renderArmyNav();renderResources();renderQuests();renderBuilders();renderPopulation();renderSelection();renderBattle();if(modalType==='train')renderTrainingQueue();renderTutorial();}
world.onFrame=()=>renderCoach();
renderDock();render();if(!game.state.guide&&!game.state.accountChoice)showAuth('landing');else if(!game.state.guide)showGuidePicker();else if(!game.state.villageNamed)showVillageNaming();
let previous=performance.now(),wall=Date.now(),acc=0;function loop(now){if(stopped)return;const dt=Math.min((now-previous)/1000,1);previous=now;const away=(Date.now()-wall)/1000;wall=Date.now();try{if(away>2&&bootReady)game.catchUp(away-dt);if(!bootReady){requestAnimationFrame(loop);return;}game.tick(dt);if(journey&&Date.now()>=journey.until){const done=journey.done;journey=null;journeyOverlay.hidden=true;done();}acc+=dt;if(acc>.2){render();audio.tick(!!game.battle,game.state.buildings.some(busy),game.battle?.phase==='combat'&&game.battle.status==='active');acc=0;}}catch(error){world.reportError(error);}requestAnimationFrame(loop);}requestAnimationFrame(loop);
document.addEventListener('input',e=>{if(e.target.id==='master-volume'){game.state.settings.volume=+e.target.value/100;game.save();audio.tick();}});
window.addEventListener('resize',()=>renderCoach());

// Logging out in another tab wipes this device: start over.
window.addEventListener('storage',event=>{if(!stopped&&event.key===SAVE_KEY&&event.newValue===null){game.save=()=>{};location.reload();}});
// Another tab or device has taken the village over: nothing here may save, send or play after this.
function stopPlaying(why){
  if(stopped)return;stopped=true;syncOff=true;game.save=()=>{};pvpUI?.halt();
  game.state.settings={...game.state.settings,sound:false,music:false,ambience:false};audio.tick(false);
  const cover=document.createElement('div');cover.className='taken-over';cover.setAttribute('role','alertdialog');cover.setAttribute('aria-label','Game paused');
  cover.innerHTML=why==='tab'?'<section class="auth-card"><h2 class="auth-wordmark">Open in another tab</h2><p class="auth-sub">Your village carries on in the newest tab. This one is paused so the two cannot overwrite each other.</p><button class="primary full">Play here instead</button></section>':'<section class="auth-card"><h2 class="auth-wordmark">Played somewhere else</h2><p class="auth-sub">Your account village changed on another device. Load it to carry on from there.</p><button class="primary full">Load my village</button></section>';
  cover.querySelector('button').onclick=()=>location.reload();
  $('#app').inert=true;$('#modal-root').inert=true;document.body.append(cover);cover.querySelector('button').focus();
}

// The stored village would not open. A copy is kept, and nothing is saved over it until the player decides.
function showUnreadable(){
  if(stopped)return;stopped=true;syncOff=true;pvpUI?.halt();
  game.state.settings={...game.state.settings,sound:false,music:false,ambience:false};audio.tick(false);
  const cover=document.createElement('div');cover.className='taken-over';cover.setAttribute('role','alertdialog');cover.setAttribute('aria-label','Village could not be opened');
  cover.innerHTML='<section class="auth-card"><h2 class="auth-wordmark">Your village would not open</h2><p class="auth-sub">The village saved on this device could not be read. A copy has been kept here and nothing has been written over it.</p><button class="primary full" data-again>Try again</button><button class="secondary full" data-new>Start a new village</button></section>';
  cover.querySelector('[data-again]').onclick=()=>location.reload();
  cover.querySelector('[data-new]').onclick=()=>{try{localStorage.removeItem(SAVE_KEY);localStorage.removeItem('emberfall-village-v3');}catch{}location.reload();};
  $('#app').inert=true;$('#modal-root').inert=true;document.body.append(cover);cover.querySelector('button').focus();
}

// Exit animation for dialogs: mark the open dialog as closing, then clear the root once the animation has played.
function closeRoot(){const root=$('#modal-root'),node=root?.firstElementChild;if(!node||!node.classList||matchMedia('(prefers-reduced-motion:reduce)').matches){html('#modal-root','');return;}node.classList.add('closing');setTimeout(()=>{if(root.firstElementChild===node)html('#modal-root','');},210);}
// Smooth show/hide for panels toggled through the hidden property: hiding plays an exit animation first, showing plays an entrance.
function fxHidden(el){if(!el||el._fx)return;el._fx=true;const d=Object.getOwnPropertyDescriptor(HTMLElement.prototype,'hidden'),calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;let t=0;Object.defineProperty(el,'hidden',{configurable:true,get(){return d.get.call(el);},set(v){v=!!v;if(v){if(d.get.call(el)||el.classList.contains('fx-out'))return;if(calm()){d.set.call(el,true);return;}clearTimeout(t);el.classList.remove('fx-in');el.classList.add('fx-out');t=setTimeout(()=>{el.classList.remove('fx-out');d.set.call(el,true);},200);}else{clearTimeout(t);el.classList.remove('fx-out');if(d.get.call(el)){d.set.call(el,false);if(!calm()){el.classList.remove('fx-in');void el.offsetWidth;el.classList.add('fx-in');t=setTimeout(()=>el.classList.remove('fx-in'),320);}}}}});}
['#selected-panel','#tutorial','#left-rail','#right-rail','.bottom-bar','.world-top','#open-build','#campaign-event','#population-overview'].forEach(sel=>fxHidden(document.querySelector(sel)));fxHidden(journeyOverlay);fxHidden(phaseAnnouncement);

// Accounts. 'landing' on first visit, 'gate' once every practice raid is cleared. Sign-in itself is done by the server (/auth/<provider>/start).
function authNotice(){const n=authError?AUTH_ERRORS[authError]||AUTH_ERRORS.failed:'';if(authError){authError=null;history.replaceState(null,'',location.pathname);}return n;}
function showAuth(mode,notice){authMode=mode;modalType='auth';$('#app').inert=true;html('#modal-root',authMarkup(mode,notice===undefined?authNotice():notice,authProviders));$('#modal-root .auth-provider:not([disabled])')?.focus();}
function authGateDue(){return !game.battle&&!modalType&&!journey&&!tutorial()&&authUser===null&&!game.state.gateGuest&&CAMPAIGN.every((_,i)=>game.state.completed?.[i]);}
function leaveAuthScreen(){modalType=null;$('#app').inert=false;html('#modal-root','');}
function cleanVillage(){const v=JSON.parse(JSON.stringify(game.state));delete v.account;return v;}
// Saves this device has sent. The account can hold one whose reply never arrived (page closed, network lost).
function sentStamps(){try{const list=JSON.parse(localStorage.getItem('cos-sent'));return Array.isArray(list)?list:[];}catch{return [];}}
function noteSent(stamp){try{localStorage.setItem('cos-sent',JSON.stringify([...sentStamps().slice(-7),stamp]));}catch{}}
function ownCopy(remote){return !!remote?.state?.savedAt&&sentStamps().includes(remote.state.savedAt)&&(remote.state.raidSeq||0)===(game.state.raidSeq||0);}
// Saves go to the account one at a time, so this browser can never conflict with itself.
let pushQueue=Promise.resolve(),refusalTold=false;
function pushVillage(base){const next=pushQueue.then(()=>sendVillage(base===undefined?syncVersion:base));pushQueue=next.catch(()=>false);return next;}
async function sendVillage(base){if(stopped)return false;try{const village=cleanVillage();noteSent(village.savedAt);const r=await fetch('/api/village',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({state:village,baseUpdatedAt:base})});
  if(r.ok){const j=await r.json();syncVersion=j.updatedAt;game.state.syncedAt=j.updatedAt;game.state.accountId=authUser.id;game.save();return true;}
  if(r.status===409){const why=(await r.json().catch(()=>({}))).error;if(why==='raiding')return false;if(why==='raided'){pvpUI?.poll();return false;}
    const latest=await fetch('/api/village');if(!latest.ok)return false;const remote=await latest.json();
    if(base!==remote.updatedAt&&ownCopy(remote)){syncVersion=remote.updatedAt;return sendVillage(syncVersion);}
    stopPlaying('device');}
  else if(r.status===401)authUser=null;
  else if(r.status===422&&!refusalTold){refusalTold=true;toast('This village could not be saved to your account. Reload the page, and report it if this keeps happening.',false);}}catch{}return false;}
// Take the account's copy: write it down as it is (so time away still counts) and start again from it.
function adoptRemote(remote){const st=remote.state;st.accountId=authUser.id;st.syncedAt=remote.updatedAt;game.save=()=>{};try{localStorage.setItem(SAVE_KEY,JSON.stringify(st));}catch{}location.reload();}
// This device holds a different account's village: it stays with that account and this one starts clean.
function startFresh(){game.save=()=>{};try{localStorage.removeItem(SAVE_KEY);localStorage.removeItem('emberfall-village-v3');}catch{}location.reload();}
function villageBrief(st){return `Level ${st.level||1} · ${(st.buildings||[]).length} buildings · ${fmt(st.trophies||0)} trophies · ${fmt(st.gold||0)} gold`;}
function showAccountConflict(remote){syncOff=true;modal('Which village do you want to keep?','YOUR ACCOUNT',`<p>This device and your account each have a village. Pick one. The other is replaced.</p><div class="settlement-stats"><div><span>This device</span><strong>${villageBrief(game.state)}</strong></div><div><span>Your account</span><strong>${villageBrief(remote.state)}</strong></div></div>`,`<button class="secondary" data-account-use="device">Keep this device's village</button><button class="primary" data-account-use="account">Use my account's village</button>`,'account-conflict');$('#modal-root').dataset.remote='1';accountRemote=remote;}
let accountRemote=null;let pvpUI=null;
// The raid button stays chained shut until every practice raid is won and the player is signed in, then the chains break once.
let raidLockTimer=null,raidLockArtReady=false;
function renderRaidButton(){
  const lock=$('#raid-lock');if(!lock||!bootReady||raidLockTimer)return;
  const won=CAMPAIGN.every((_,i)=>game.state.completed?.[i]);
  if(won&&authUser===undefined)return; // still finding out who is signed in
  const open=won&&!!authUser;
  $('#raid-players').classList.toggle('locked',!open);
  // Without the art there is nothing to show, and the one-time break is kept for later.
  if(!raidLockArtReady){lock.hidden=true;return;}
  if(!open){if(!won&&game.state.raidUnlockSeen){game.state.raidUnlockSeen=false;game.save();}lock.hidden=false;lock.style.backgroundPosition='0% 0%';return;}
  if(game.state.raidUnlockSeen){lock.hidden=true;return;}
  // Wait until the player can actually see the village.
  if(game.battle||journey||modalType||document.hidden)return;
  game.state.raidUnlockSeen=true;game.save();breakRaidLock(lock);
}
function breakRaidLock(lock){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches){lock.hidden=true;return;}
  lock.hidden=false;audio.play('destroy');let frame=0;
  raidLockTimer=setInterval(()=>{frame++;if(frame<8){lock.style.backgroundPosition=`${(frame%4)*100/3}% ${Math.floor(frame/4)*100}%`;return;}if(frame<12)return;clearInterval(raidLockTimer);raidLockTimer=null;lock.hidden=true;},130);
}
// Every village goal with what it asks for and what it pays.
function showGoals(){const rows=game.getQuests().map(q=>`<article class="goal-row" data-ui-key="goal-${q.id}"><div><h3>${q.name}</h3><p>${q.description}</p><small>${q.claimed?'Claimed':`${fmt(q.progress)} / ${fmt(q.target)}`} · pays ${fmt(q.reward)} ${q.resource}</small></div>${q.claimed?`<span class="goal-done">${icon('check')}</span>`:`<button class="primary" data-quest="${q.id}" ${q.progress>=q.target?'':'disabled'}>Claim</button>`}</article>`).join('');
  modal('Village goals','REWARDS FOR PLAYING',`<p class="help-text">Finish a goal, then claim its reward. The next ones are always listed on the left of your village.</p><div class="goal-list">${rows}</div>`,tutorial()?.action==='goals'?'<button class="primary full" id="goals-done">Got it</button>':'','goals');}
// Sign-in opens in a small pop-up so the game stays put; if the browser blocks it, the whole page goes to the provider instead.
let popupWaiting=false;
function signInWith(provider){
  game.save();const url='/auth/'+provider+'/start',width=500,height=680,left=Math.max(0,Math.round(screenX+(outerWidth-width)/2)),top=Math.max(0,Math.round(screenY+(outerHeight-height)/2));
  const win=window.open(url+'?popup=1','cos-signin',`popup=yes,width=${width},height=${height},left=${left},top=${top}`);
  if(!win){location.href=url;return;}
  win.focus?.();popupWaiting=true;const note=$('#modal-root .auth-notice');if(note)note.textContent='Finish signing in using the pop-up window.';
  const timer=setInterval(()=>{if(!popupWaiting){clearInterval(timer);return;}if(win.closed){clearInterval(timer);checkPopupSignIn();}},600);
}
async function checkPopupSignIn(){
  if(!popupWaiting)return;
  try{const me=await(await fetch('/api/me')).json();if(!me.user)return;}catch{return;}
  if(!popupWaiting)return;popupWaiting=false;await refreshAccount();if(authUser)toast(`Signed in as ${authUser.name}.`);
}
function popupSignInFailed(code){popupWaiting=false;authError=code;if(modalType==='auth')showAuth(authMode);}
// Profile icons live in assets/avatars/avatar-01.png to avatar-10.png. Until a file exists the old crest is shown.
function avatarSrc(n){return `assets/avatars/avatar-${String(n).padStart(2,'0')}.png`;}
function readyAvatars(){return avatarArt.map((img,i)=>img.complete&&img.naturalWidth?i+1:0).filter(Boolean);}
function profileCrest(){const ready=readyAvatars();if(!ready.length)return `<div class="profile-crest">${icon('castle')}</div>`;const n=ready.includes(game.state.avatar)?game.state.avatar:ready[0],arrow=(step,label)=>ready.length>1?`<button class="secondary avatar-step" data-avatar-step="${step}" aria-label="${label}">${icon('chevron')}</button>`:'';return `<div class="avatar-picker">${arrow(-1,'Previous icon')}<img class="profile-avatar" src="${avatarSrc(n)}" alt="Profile icon ${n}">${arrow(1,'Next icon')}</div>`;}
// The top-left village badge wears the chosen profile icon; the plain shield stays until the art has loaded.
function renderBadge(){const el=$('.profile .avatar'),ready=readyAvatars();if(!el||!ready.length)return;const n=ready.includes(game.state.avatar)?game.state.avatar:ready[0];el.classList.add('has-art');el.innerHTML=`<img src="${avatarSrc(n)}" alt="">`;}
function stepAvatar(step){const ready=readyAvatars();if(!ready.length)return;const i=Math.max(0,ready.indexOf(game.state.avatar));game.state.avatar=ready[(i+step+ready.length)%ready.length];game.save();renderBadge();showProfile();}
function showProfile(){modal(villageName(),'PROFILE',`<div class="profile-summary">${profileCrest()}<h3>Level ${game.state.level}</h3><p>${authUser?`Signed in as ${escapeText(authUser.name)}`:'Playing as a guest'}</p>${authUser?'<button class="secondary" id="account-logout" data-account-logout>Log out</button>':''}</div><div class="stats-grid">${[['Trophies',game.state.trophies],['Buildings',game.state.buildings.length],['Experience',game.state.xp]].map(([k,v])=>`<div class="stat"><span>${k}</span><strong>${fmt(v)}</strong></div>`).join('')}</div>`,'','profile');}
// Signing out saves the village to the account one last time, ends the session and clears this device. The progress lives on the server until the player signs back in.
async function signOutAndWipe(){if(game.battle){toast('Finish the raid before logging out.',false);return;}if(game.state.guide&&game.state.villageNamed){if(syncOff||game.state.accountId!==authUser?.id){toast('This village is not saved to your account yet. Reload the page, then log out.',false);return;}if(!await pushVillage()){toast('Could not save your village to your account. Check your connection and try again.',false);return;}}try{await fetch('/api/logout',{method:'POST'});}catch{toast('Could not log out. Check your connection and try again.',false);return;}game.save=()=>{};try{localStorage.removeItem(SAVE_KEY);localStorage.removeItem('emberfall-village-v3');}catch{}location.reload();}
// A signed-in village belongs to its account; a guest village belongs to this device.
async function syncVillage(){const r=await fetch('/api/village');if(r.status===401){authUser=null;return;}
  // A device save that would not open is restored from the account, once, so a damaged account copy cannot loop.
  if(game.unreadable){let tried=false;try{tried=sessionStorage.getItem('cos-restored')==='1';sessionStorage.setItem('cos-restored','1');}catch{tried=true;}if(r.ok&&!tried)adoptRemote(await r.json());return;}
  const hasVillage=!!game.state.guide&&game.state.villageNamed,linked=game.state.accountId===authUser.id,foreign=!!game.state.accountId&&!linked;
  if(r.status===404){if(foreign){startFresh();return;}game.state.accountId=authUser.id;if(hasVillage)await pushVillage(null);else game.save();return;}
  if(!r.ok)return;const remote=await r.json();
  if(linked&&game.state.syncedAt===remote.updatedAt){syncVersion=remote.updatedAt;return;}
  if(linked&&ownCopy(remote)){syncVersion=game.state.syncedAt=remote.updatedAt;game.save();await pushVillage();return;}
  // A linked village that differs from the account's takes the account's copy; only a guest village is asked about.
  if(foreign||!hasVillage||linked&&game.state.syncedAt){adoptRemote(remote);return;}
  showAccountConflict(remote);}
async function refreshAccount(){
  try{const [c,m]=await Promise.all([fetch('/api/config'),fetch('/api/me')]);const cj=c.ok?await c.json():null;authProviders=cj?.providers||{google:false,neon:false};authUser=m.ok?((await m.json()).user||null):null;}catch{authUser=null;authProviders={google:false,neon:false};}
  if(authUser){const wasAuth=modalType==='auth';if(wasAuth)leaveAuthScreen();try{await syncVillage();}catch{toast('Could not reach your account. Reload the page to try again.',false);}if(wasAuth&&!modalType){if(!game.state.guide)showGuidePicker();else if(!game.state.villageNamed)showVillageNaming();}}
  else if(modalType==='auth')showAuth(authMode);
  render();}
$('#modal-root').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
  if(t.dataset.accountLogout!==undefined){signOutAndWipe();return;}
  if(t.dataset.avatarStep){stepAvatar(Number(t.dataset.avatarStep));return;}
  if(t.dataset.accountLogin!==undefined){if(game.battle){toast('Finish the raid before logging in.',false);return;}showAuth('link');return;}
  if(modalType==='account-conflict'&&t.dataset.accountUse){const remote=accountRemote;if(t.dataset.accountUse==='account'){adoptRemote(remote);return;}syncOff=false;game.state.raidSeq=remote.state.raidSeq||0;pushVillage(remote.updatedAt).then(ok=>{if(ok){closeModal();toast('Your village is saved to your account.');}});return;}
  if(modalType!=='auth')return;
  if(t.dataset.authBack!==undefined){leaveAuthScreen();render();return;}
  if(t.dataset.authProvider){if(authProviders[t.dataset.authProvider]===false){const n=$('#modal-root .auth-notice');if(n)n.textContent=AUTH_NOTICE;return;}signInWith(t.dataset.authProvider);return;}
  if(t.dataset.authGuest!==undefined){game.state.accountChoice='guest';if(authMode==='gate')game.state.gateGuest=true;game.save();leaveAuthScreen();if(!game.state.guide)showGuidePicker();else if(!game.state.villageNamed)showVillageNaming();return;}
});
// Terminal: pressing Enter on a $sudo line runs it; any other text stays plain notes.
$('#modal-root').addEventListener('keydown',e=>{if(e.key!=='Enter'||e.shiftKey||e.target.id!=='terminal-input')return;const el=e.target,r=game.command(el.value.slice(0,el.selectionStart).split('\n').pop());if(!r)return;e.preventDefault();el.value=`${el.value.replace(/\n$/,'')}\n${r.message}\n`;el.selectionStart=el.selectionEnd=el.value.length;el.scrollTop=el.scrollHeight;audio.play(r.ok?'click':'error');selectedId=null;world.selected=null;renderDock();render();});
setInterval(()=>{if(bootReady&&authGateDue())showAuth('gate');},1500);
setInterval(()=>{if(authUser&&!syncOff&&bootReady&&!game.battle&&game.state.accountId===authUser.id)pushVillage();},45000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&authUser&&!syncOff&&bootReady&&!game.battle&&game.state.accountId===authUser.id)pushVillage();});
refreshAccount();
// Chains and lock frames (assets/raid-lock.png, 4 x 2). Until the file exists the button has no overlay.
const raidLockArt=new Image();raidLockArt.onload=()=>{raidLockArtReady=true;};raidLockArt.src='assets/raid-lock.png';
setInterval(renderRaidButton,250);
pvpUI=createPvp({game,modal,closeModal,toast,icon,fmt,
  user:()=>authUser,linked:()=>!!authUser&&!syncOff&&game.state.accountId===authUser.id,modalType:()=>modalType,
  push:async()=>!!authUser&&!syncOff&&game.state.accountId===authUser.id&&await pushVillage(),
  version:()=>syncVersion,
  setVersion:v=>{syncVersion=v;game.state.syncedAt=v;},
  adopt:async()=>{const r=await fetch('/api/village');if(r.ok)adoptRemote(await r.json());},
  alarm:()=>audio.play('horn'),stars,
  forward:(type,data)=>game.event(type,data),
  enterWatch:()=>{audio.tick(true,false,true);$('#toasts').replaceChildren();selectedId=null;world.placing=null;world.selected=null;combatFeed.length=0;document.body.classList.remove('build-menu-open');world.enterBattle?.();render();},
  enterBattle:()=>{audio.tick(true,false,false);$('#toasts').replaceChildren();closeModal(true);selectedId=null;world.placing=null;world.selected=null;world.deployType='warrior';lastResult=null;combatFeed.length=0;document.body.classList.remove('build-menu-open');beginJourney('battle',game.battle.enemy,()=>{world.enterBattle?.();render();});render();},
  leaveBattle:()=>{closeModal(true);lastResult=null;combatFeed.length=0;world.returnVillage?.();render();}
});
createPlayLock({onTaken:()=>stopPlaying('tab')});
let errorTold=false;world.onError=()=>{if(errorTold)return;errorTold=true;toast('Something went wrong. Reload the page if the game acts strangely.',false);};
if(typeof BroadcastChannel==='function')new BroadcastChannel('cos-signin').onmessage=e=>{if(e.data?.error)popupSignInFailed(e.data.error);else checkPopupSignIn();};
window.addEventListener('focus',()=>checkPopupSignIn());
const avatarArt=Array.from({length:AVATAR_COUNT},(_,i)=>{const img=new Image();img.onload=()=>{renderBadge();if(modalType==='profile')showProfile();};img.src=avatarSrc(i+1);return img;});

const compactVillage=matchMedia('(max-width:760px)');
$('.left-rail').classList.add('collapsed');
compactVillage.addEventListener('change',ev=>$('.left-rail').classList.toggle('collapsed',ev.matches));

// Keep right-click and right-drag inside the game; browser image menus are not game UI.
document.addEventListener('contextmenu',e=>{if(e.target.closest('#app,#modal-root'))e.preventDefault();});

showVillageLoading(world).then(ready=>{bootReady=ready;previous=performance.now();if(game.unreadable){showUnreadable();return;}
  const won=game.recovered;if(ready&&won){game.recovered=null;toast(`Your victory at ${CAMPAIGN[won.index].name} was kept: ${fmt(won.gold)} gold and ${fmt(won.elixir)} elixir.`);}});
