// Screens for raiding other players: the village list, the 30 second warning on both sides, watching an attack on
// your own village, shield and wait timers, and the results.
import {TROOPS,CAMPAIGN,GIANT_WALL_BOOST} from './game.js';
import {troopIcon} from './icons.js';
import {PVP,startRaid,raidUnlocked,applyToDefender,returnSurvivors,applyActions,watchRaid} from './pvp.js';

const escape=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const WHY={busy:'That village is already being raided.',under_attack:'Your village is being raided. You can raid again when it is over.',shielded:'That village is protected by a shield right now.',cooldown:'You raided them recently. Try another village.',unavailable:'That village is not available right now.',locked:'Win all five practice raids first.',army:'Check the troops you chose.',signed_out:'Log in again to raid players.',offline:'The raid server could not be reached. Try again.'};
const REASON={busy:'Being raided right now',shielded:'Shielded',cooldown:'You raided them. Again in',level:'Town Hall too far from yours',learning:'Still in the tutorial'};
const pad=n=>String(n).padStart(2,'0');
export const clockText=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return `${pad(Math.floor(s/3600))}:${pad(Math.floor(s/60)%60)}:${pad(s%60)}`;};
// During a player raid this badge takes the place of the big battle card.
export const raidBadge=name=>`<div class="village-badge raid-badge"><span class="live-dot"></span> <span class="raid-name">${escape(name)}</span> <span class="badge">Raid active</span></div>`;

export function createPvp(deps){
  const {game,modal,closeModal,toast,icon,fmt}=deps;
  let list=[],canAttack=true,target=null,taking={},raid=null,timer=null,warned=null,banner=null,polling=false,log=[],report=[],shieldUntil=0,watch=null,dismissed=null,reloading=false,starting=false,halted=false;

  async function api(path,body){
    try{const r=await fetch('/api/pvp/'+path,body===undefined?undefined:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
      const data=await r.json().catch(()=>({}));return{ok:r.ok,...data};}catch{return{ok:false,error:'offline'};}
  }
  const why=r=>r.message||WHY[r.error]||WHY.offline;
  const count=n=>fmt(Math.floor(n));
  const face=n=>`assets/avatars/avatar-${pad(Number(n)||1)}.png`;
  const timeLeft=until=>`<b data-until="${Math.round(until)}">${clockText(until-Date.now())}</b>`;
  const historyMarkup=()=>log.length?`<div class="pvp-log">${log.map(e=>`<div class="pvp-log-row"><strong>${e.attack?'You raided':'Raided by'} ${escape(e.other)}</strong><span>${e.win?'Town Hall broken':'Held'} · ${e.destruction}% · ${e.attack?'+':'−'}${count(e.gold)} gold, ${e.attack?'+':'−'}${count(e.elixir)} elixir</span></div>`).join('')}</div>`:'<p class="help-text">No raids yet.</p>';
  const renderLogs=()=>modal('Raid logs','PLAYER RAIDS',historyMarkup(),'<button class="secondary full" data-pvp="back">Back to villages</button>','pvp-logs');
  const plain=(title,text,footer='')=>modal(title,'PLAYER RAIDS',`<p class="help-text">${text}</p>`,footer,'pvp');

  function autoFill(){taking={warrior:0,archer:0,giant:0};let room=game.expeditionCapacity();for(const k of['giant','warrior','archer']){const n=Math.min(game.state.army[k]||0,Math.floor(room/TROOPS[k].space));taking[k]=n;room-=n*TROOPS[k].space;}}

  async function open(){
    if(game.battle)return;
    const won=CAMPAIGN.filter((_,i)=>game.state.completed?.[i]).length;
    if(won<CAMPAIGN.length)return plain('Complete the practice raids first',`Win all five practice raids to unlock raids on other players. You have won ${won} of ${CAMPAIGN.length}. Open Campaign to continue.`,'<button class="primary full" id="close-help">Got it</button>');
    if(!deps.user())return plain('Sign in to raid players','Sign in or sign up to raid other players. Your village comes with you.','<button class="primary full" data-account-login>Sign in / Sign up</button>');
    plain('Raid other players','Looking for other villages...');
    await loadList();
  }
  async function loadList(){
    await deps.push();
    const [r,status]=await Promise.all([api('list',{}),api('status')]);
    if(!['pvp','pvp-list','pvp-pick'].includes(deps.modalType()))return;
    if(!r.ok)return plain('Raid other players',why(r),'<button class="primary full" data-pvp="refresh">Try again</button>');
    if(status.ok)log=status.log||[];
    list=r.villages.map(v=>({...v,until:v.seconds?Date.now()+v.seconds*1000:0}));canAttack=r.ready&&raidUnlocked(game.state);shieldUntil=r.shield?Date.now()+r.shield*1000:0;
    renderList();
  }
  const villageRow=v=>`<div class="pvp-village${v.status==='ready'?'':' unavailable'}" data-ui-key="village-${v.id}"><img src="${face(v.avatar)}" alt=""><div><h3>${escape(v.name)}</h3><p>Town Hall ${Number(v.townHall)||1} · ${icon('gold')} ${count(v.loot.gold)} · ${icon('elixir')} ${count(v.loot.elixir)}</p>${v.status==='ready'?'':`<small>${REASON[v.status]||'Unavailable'} ${v.until?timeLeft(v.until):''}</small>`}</div>${v.status==='ready'?`<button class="primary" data-pvp="pick" data-id="${v.id}" ${canAttack?'':'disabled'}>${icon('swords')} Raid</button>`:''}</div>`;
  function renderList(){
    const ready=list.filter(v=>v.status==='ready'),other=list.filter(v=>v.status!=='ready');
    modal('Raid other players','PLAYER RAIDS',`${shieldUntil>Date.now()?`<p class="pvp-shield-line">${icon('shield')} Your village is shielded for ${timeLeft(shieldUntil)}</p>`:''}${canAttack?'':'<p class="help-text">Rebuild your ruined starter buildings before you can raid.</p>'}<h3 class="pvp-heading">Ready to raid (${ready.length})</h3><div class="pvp-scroll">${ready.map(villageRow).join('')||'<p class="help-text">No village is open to you right now.</p>'}</div><h3 class="pvp-heading">Unavailable (${other.length})</h3><div class="pvp-scroll">${other.map(villageRow).join('')||'<p class="help-text">Nobody is waiting.</p>'}</div>`,'<div class="pvp-actions"><button class="primary full" data-pvp="logs">Raid logs</button><button class="secondary full" data-pvp="refresh">Refresh list</button></div>','pvp-list');
  }
  function renderTarget(){
    if(!target)return;
    const plan=game.planExpedition(taking);
    const rows=Object.entries(TROOPS).map(([k,t])=>`<div class="pvp-troop" data-ui-key="pvp-${k}"><span>${troopIcon(k)}${t.name}</span><button class="secondary" data-pvp="less" data-troop="${k}" aria-label="Take one fewer ${t.name}">−</button><strong>${taking[k]} / ${game.state.army[k]||0}</strong><button class="secondary" data-pvp="more" data-troop="${k}" aria-label="Take one more ${t.name}">+</button></div>`).join('');
    modal(escape(target.name),'PLAYER RAID',`<div class="pvp-target"><img class="profile-avatar" src="${face(target.avatar)}" alt=""><div><h3>Town Hall level ${Number(target.townHall)||1}</h3><p>${icon('gold')} ${count(target.loot.gold)} gold · ${icon('elixir')} ${count(target.loot.elixir)} elixir in their wallet</p></div></div><p class="help-text">Break their Town Hall, then take 75% or keep destroying. Gold and elixir inside a mine or well you destroy is yours too. Their banked gold is safe. They get a ${PVP.countdown} second warning. Soldiers who fall are gone. <b>Bring Giants: they hit walls ${GIANT_WALL_BOOST} times harder.</b></p><div class="pvp-army">${rows}</div><p class="help-text">${plan.ok?`${plan.takingSpace} / ${game.expeditionCapacity()} troop spaces marching.`:plan.errors[0]}</p>`,
      `<button class="secondary" data-pvp="refresh">Back to villages</button><button class="primary" data-pvp="start" ${plan.ok?'':'disabled'}>${icon('swords')} Raid them</button>`,'pvp-pick');
  }
  async function start(){
    if(!target||raid||starting)return;
    if(warned)return toast(WHY.under_attack,false);
    starting=true;
    try{await march();}finally{starting=false;}
  }
  async function march(){
    if(!await deps.push())return toast(WHY.offline,false);
    const r=await api('start',{defenderId:target.id,taking});
    if(!r.ok){toast(why(r),false);if(r.error!=='army')loadList();return;}
    raid={id:r.raidId,name:r.defenderName,until:Date.now()+r.beginsIn*1000,live:false};
    waiting();timer=setInterval(waiting,250);
  }
  async function waiting(){
    // "Call it off" can be pressed while any of these requests is on its way, so each answer is only used
    // if this is still the raid that asked for it.
    const current=raid;if(!current||current.live)return;
    const left=Math.max(0,Math.ceil((raid.until-Date.now())/1000));
    modal('Marching on '+escape(raid.name),'PLAYER RAID',`<div class="pvp-count" aria-live="polite">${left}</div><p class="help-text">${escape(raid.name)} has been warned. The battle opens when the countdown ends.</p>`,'<button class="secondary full" data-pvp="cancel">Call it off</button>','pvp-wait');
    if(left>0||raid.starting)return;
    current.starting=true;
    await deps.push();
    if(raid!==current)return;
    const r=await api('begin',{raidId:current.id});
    if(raid!==current)return;
    if(!r.ok){if(r.error==='early'){current.until=Date.now()+(r.beginsIn||1)*1000;current.starting=false;return;}toast(why(r),false);return abandon();}
    clearInterval(timer);
    let started;try{started=startRaid(game,r.defender,r.taking,r.seed);}catch{started={ok:false,message:'That village could not be opened.'};}
    if(!started.ok){toast(started.message,false);return abandon();}
    current.live=true;deps.enterBattle();
  }
  // Leave before any troop was placed: nothing is lost on either side.
  async function abandon(){
    clearInterval(timer);const id=raid?.id,live=raid?.live;raid=null;
    if(live&&game.battle?.pvp){game.battle=null;game.notify();deps.leaveBattle();}else closeModal(true);
    if(id)await api('cancel',{raidId:id});
  }
  // While attacking, keep the server (and so the watching defender) up to date with what was placed and when.
  let beating=false,again=false;
  async function actions(){
    if(!raid?.live||!game.battle?.pvp)return;
    if(beating){again=true;return;}
    beating=true;
    try{await api('actions',{raidId:raid.id,actions:game.battle.log,step:game.battle.step});}finally{beating=false;}
    if(again){again=false;actions();}
  }

  function resultMarkup(r){return `<div class="result" data-outcome="${r.win?'victory':'defeat'}"><h3>${r.win?'Their Town Hall broke.':'Their village held.'}</h3><div class="stats-grid"><div class="stat"><span>Destruction</span><strong>${r.destruction}%</strong></div><div class="stat"><span>Gold taken</span><strong>${icon('gold')} ${count(r.gold)}</strong></div><div class="stat"><span>Elixir taken</span><strong>${icon('elixir')} ${count(r.elixir)}</strong></div><div class="stat"><span>Soldiers lost</span><strong>${Object.values(r.lost).reduce((a,b)=>a+b,0)}</strong></div></div></div>`;}
  async function finished(){
    const battle=game.battle;if(!raid||!battle?.pvp)return;
    const id=raid.id,actionLog=battle.log.slice();raid=null;
    modal('Raid over','PLAYER RAID','<p class="help-text">Counting the loot...</p>','','result');
    let r;for(let attempt=0;attempt<4;attempt++){r=await api('finish',{raidId:id,actions:actionLog});if(r.ok||r.error!=='offline')break;await new Promise(done=>setTimeout(done,2000*(attempt+1)));}
    if(!r.ok||r.cancelled){modal('Raid over','PLAYER RAID',`<p class="help-text">${r.cancelled?'No troops were placed, so nothing changed.':'The result could not be fetched. It will be applied to your village when the connection returns.'}</p>`,'<button class="primary full" id="return-home">Return to village</button>','result');return;}
    // The result is only added to the very copy the server settled. If anything else changed the village in
    // between (another raid, another device), the account's copy is loaded instead.
    if(r.previous!==deps.version())return deps.adopt();
    returnSurvivors(game.state,r.result);game.state.raidSeq=r.raidSeq;deps.setVersion(r.updatedAt);game.save();game.notify();await deps.push();
    if(game.battle?.pvp)modal(r.result.win?'Raid won':'Raid over','PLAYER RAID',resultMarkup(r.result),'<button class="primary full" id="return-home">Return to village</button>','result');
    else toast(`Raid over: ${count(r.result.gold)} gold and ${count(r.result.elixir)} elixir taken.`);
  }

  // ---- watching an attack on your own village
  async function startWatch(id){
    if(watch||game.battle||raid)return;
    watch={id,loading:true};
    const r=await api('watch',{raidId:id});
    if(!r.ok||!r.defender||game.battle||raid){watch=null;return;}
    const view=watchRaid(r.defender,r.taking,r.seed,deps.forward);
    watch={id,view,attacker:r.attackerName,actions:r.actions,next:0,step:r.step,done:false,endAt:0};
    closeModal(true);game.battle=view.battle;deps.enterWatch();
    watch.timer=setInterval(advance,50);watch.fetcher=setInterval(follow,700);
  }
  // Play only as far as the attacker has reported, a little faster when we have fallen behind.
  function advance(){
    if(!watch?.view)return;
    const view=watch.view,b=view.battle;
    for(let budget=watch.done||watch.step-b.step>30?4:1;budget>0;budget--){
      watch.next=applyActions(view,watch.actions,watch.next);
      if(watch.done&&b.status==='active'&&b.paused)view.chooseObjective('leave');
      if(b.status!=='active'||b.phase!=='combat'||b.paused||(!watch.done&&b.step>=watch.step))break;
      view.stepPvp();
    }
    if(!watch.endAt&&(b.status!=='active'||watch.done&&b.phase!=='combat'))watch.endAt=Date.now()+3500;
    if(watch.endAt&&Date.now()>=watch.endAt)stopWatch(false);
  }
  async function follow(){
    const current=watch;if(!current?.view)return;
    const r=await api('watch',{raidId:current.id,have:true});
    if(watch!==current||!r.ok)return;
    if(r.status==='cancelled')return stopWatch(false);
    if(r.actions.length>=current.actions.length)current.actions=r.actions;
    current.step=Math.max(current.step,r.step);
    if(r.status==='done')current.done=true;
  }
  function stopWatch(){
    const current=watch;if(!current)return;
    clearInterval(current.timer);clearInterval(current.fetcher);watch=null;
    dismissed=current.id;
    if(current.view&&game.battle===current.view.battle){game.battle=null;game.notify();deps.leaveBattle();}
    poll();
  }
  function underAttack(){return !!warned;}
  function watchMarkup(b){
    const name=escape(watch?.attacker||b.enemy.name),waitingTroops=Object.values(b.available).reduce((a,n)=>a+n,0);
    return `<div class="battle-hud"><button class="secondary" data-pvp="leave-watch">${icon('castle')} Back to village</button>${raidBadge('Your village')}<div class="battle-stats"><span>${icon('clock')} ${b.phase==='combat'?`${Math.ceil(b.timeLeft)}s`:'Clock paused'}</span><strong>${b.destruction}%</strong><span class="stars">${deps.stars(b.stars)}</span></div></div><div class="pvp-watch-note">Watching live · ${name} has ${waitingTroops} troops still to place</div>`;
  }

  // ---- warning banner, timers and polling
  function showBanner(text,watchButton){
    if(!banner){banner=document.createElement('div');banner.id='raid-warning';banner.setAttribute('role','alert');banner.innerHTML='<span></span><button class="secondary" data-pvp="watch" hidden>Watch</button>';document.body.append(banner);}
    const label=banner.querySelector('span');if(label.textContent!==text)label.textContent=text;
    banner.querySelector('button').hidden=!watchButton;banner.hidden=!text;
  }
  function tick(){
    if(halted)return;
    const now=Date.now();
    if(!warned||watch?.view)showBanner('');
    else if(warned.status==='countdown'){const left=Math.ceil((warned.until-now)/1000);showBanner(left>0?`You are about to be raided by ${warned.attacker}. Prepare! ${left}s`:`${warned.attacker} is arriving...`,false);}
    else showBanner(`${warned.attacker} is raiding your village right now.`,!game.battle&&!raid);
    // The village's own badge turns red for as long as someone is attacking, from the warning to the end.
    const home=document.querySelector('.world-top .village-badge');
    if(home){home.classList.toggle('under-raid',!!warned);const state=home.querySelector('.badge'),word=warned?'Raid active':'Peaceful';if(state.textContent!==word)state.textContent=word;}
    const chip=document.querySelector('#shield-chip');
    if(chip){chip.hidden=!(shieldUntil>now&&deps.user());const label=chip.querySelector('b'),text=clockText(shieldUntil-now);if(!chip.hidden&&label.textContent!==text)label.textContent=text;}
    let expired=false;
    for(const el of document.querySelectorAll('#modal-root [data-until]')){const until=Number(el.dataset.until),text=clockText(until-now);if(el.textContent!==text)el.textContent=text;if(until<=now)expired=true;}
    if(expired&&!reloading&&deps.modalType()==='pvp-list'){reloading=true;loadList().finally(()=>setTimeout(()=>{reloading=false;},3000));}
  }
  function showReport(){
    if(!report.length||game.battle||deps.modalType())return;
    const lines=report.map(n=>{const r=n.result,soldiers=Object.values(r.defenders).reduce((a,b)=>a+b,0);return `<div class="pvp-log-row"><strong>${escape(n.attacker)}</strong><span>${r.win?'broke your Town Hall':'did not break your Town Hall'} · ${r.destruction}% destroyed · took ${count(r.gold)} gold and ${count(r.elixir)} elixir · ${r.destroyed.length} buildings in ruins · ${soldiers} defenders lost</span></div>`;}).join('');
    report=[];
    modal('Your village was raided','DEFENCE REPORT',`<div class="pvp-log">${lines}</div><p class="help-text">Ruins are marked in red until you rebuild them. Your shield timer is at the top of your village.</p>`,'<button class="primary full" id="close-help">Back to the village</button>','pvp');
  }
  // Ask the server whether anyone is attacking us, and pick up anything that happened.
  async function poll(){
    if(halted||polling||!deps.user()||!deps.linked())return;
    polling=true;
    try{
      const s=await api('status');if(!s.ok)return;
      log=s.log||[];shieldUntil=s.shield?Date.now()+s.shield*1000:0;
      const inc=s.incoming;
      if(inc){
        if(warned?.id!==inc.id){warned={id:inc.id};deps.alarm();}
        Object.assign(warned,{attacker:inc.attacker,status:inc.status,until:Date.now()+inc.beginsIn*1000});
        // Keep the account copy current for as long as the raid lasts: only what is really still here can be taken.
        await deps.push();
        if(inc.status==='active'&&dismissed!==inc.id&&!game.battle&&!raid)startWatch(inc.id);
      }else warned=null;
      if(game.battle||raid)return;
      if(s.news?.length){
        let changed=false,version=deps.version();
        for(const n of s.news){
          if(!(n.raidSeq>(game.state.raidSeq||0)))continue;
          // Out of step with the account (another device, or another raid in between): load its copy instead.
          // The report is left unread so it is still shown afterwards.
          if(n.previous!==version)return deps.adopt();
          applyToDefender(game.state,n.result);game.state.raidSeq=n.raidSeq;version=n.updatedAt;changed=true;
        }
        report.push(...s.news);
        await api('seen',{ids:s.news.map(n=>n.id)});
        if(changed){deps.setVersion(version);game.save();game.notify();await deps.push();}
      }
      if(s.village&&s.village.raidSeq>(game.state.raidSeq||0))await deps.adopt();
      showReport();
    }finally{polling=false;}
  }

  function click(button){
    const what=button.dataset.pvp;
    if(what==='open')return open();
    if(what==='refresh')return loadList();
    if(what==='logs')return renderLogs();
    if(what==='back')return renderList();
    if(what==='pick'){target=list.find(v=>v.id===button.dataset.id);autoFill();return renderTarget();}
    if(what==='start')return start();
    if(what==='cancel')return abandon();
    if(what==='watch'){dismissed=null;if(warned)startWatch(warned.id);return;}
    if(what==='leave-watch')return stopWatch();
    const k=button.dataset.troop;
    if(what==='more'&&taking[k]<(game.state.army[k]||0))taking[k]++;
    if(what==='less'&&taking[k]>0)taking[k]--;
    renderTarget();
  }
  // Another tab or device has taken over: stop every raid timer here.
  function halt(){halted=true;clearInterval(timer);raid=null;if(watch){clearInterval(watch.timer);clearInterval(watch.fetcher);watch=null;}showBanner('');}
  setInterval(poll,2000);
  setInterval(tick,250);
  setInterval(actions,700);
  return{open,click,actions,finished,abandon,poll,watchMarkup,underAttack,halt};
}
