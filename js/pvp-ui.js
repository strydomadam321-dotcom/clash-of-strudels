// Screens for raiding other players: finding an opponent, the 30 second warning on both sides, and the results.
import {TROOPS,CAMPAIGN} from './game.js';
import {PVP,startRaid,raidUnlocked,applyToDefender,returnSurvivors,lootPreview} from './pvp.js';

const escape=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const WHY={busy:'That village is already being raided.',shielded:'That village is protected by a shield right now.',cooldown:'You raided them recently. Try another village.',unavailable:'That village is not available right now.',locked:'Win all five practice raids first.',army:'Check the troops you chose.',signed_out:'Log in again to raid players.',offline:'The raid server could not be reached. Try again.'};

export function createPvp(deps){
  const {game,modal,closeModal,toast,icon,fmt}=deps;
  let target=null,taking={},skip=[],raid=null,timer=null,warned={id:null,pushed:false},banner=null,polling=false,log=[],report=[];

  async function api(path,body){
    try{const r=await fetch('/api/pvp/'+path,body===undefined?undefined:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
      const data=await r.json().catch(()=>({}));return{ok:r.ok,...data};}catch{return{ok:false,error:'offline'};}
  }
  const why=r=>r.message||WHY[r.error]||WHY.offline;
  const count=n=>fmt(Math.floor(n));
  const historyMarkup=()=>log.length?`<h3 class="pvp-heading">Raid log</h3><div class="pvp-log">${log.map(e=>`<div class="pvp-log-row"><strong>${e.attack?'You raided':'Raided by'} ${escape(e.other)}</strong><span>${e.win?'Town Hall broken':'Held'} · ${e.destruction}% · ${e.attack?'+':'−'}${count(e.gold)} gold, ${e.attack?'+':'−'}${count(e.elixir)} elixir</span></div>`).join('')}</div>`:'';
  const plain=(title,text,footer='')=>modal(title,'PLAYER RAIDS',`<p class="help-text">${text}</p>${historyMarkup()}`,footer,'pvp');

  function autoFill(){taking={warrior:0,archer:0,giant:0};let room=game.expeditionCapacity();for(const k of['giant','warrior','archer']){const n=Math.min(game.state.army[k]||0,Math.floor(room/TROOPS[k].space));taking[k]=n;room-=n*TROOPS[k].space;}}

  async function open(){
    if(game.battle)return;
    const won=CAMPAIGN.filter((_,i)=>game.state.completed?.[i]).length;
    if(won<CAMPAIGN.length)return plain('Complete the practice raids first',`Win all five practice raids to unlock raids on other players. You have won ${won} of ${CAMPAIGN.length}. Open Campaign to continue.`,'<button class="primary full" id="close-help">Got it</button>');
    if(!deps.user())return plain('Raid other players','Log in to an account to raid other players. Your village comes with you.','<button class="primary full" data-account-login>Log in</button>');
    if(!raidUnlocked(game.state))return plain('Raid other players','Rebuild your missing starter buildings to raid other players.');
    plain('Raid other players','Looking for a village with a Town Hall like yours...');
    const status=await api('status');if(status.ok)log=status.log||[];
    await find();
  }
  async function find(){
    if(!await deps.push())return plain('Raid other players',WHY.offline);
    const r=await api('find',{skip});
    if(!r.ok)return plain('Raid other players',why(r));
    target=r.target;if(!target){skip=[];return plain('No village to raid',`Nobody close to your Town Hall level can be raided right now. Players are protected for six hours after a raid. Try again later.`,'<button class="primary full" data-pvp="again">Search again</button>');}
    autoFill();render();
  }
  function render(){
    if(!target)return;
    const plan=game.planExpedition(taking);
    const rows=Object.entries(TROOPS).map(([k,t])=>`<div class="pvp-troop" data-ui-key="pvp-${k}"><span>${t.name}</span><button class="secondary" data-pvp="less" data-troop="${k}" aria-label="Take one fewer ${t.name}">−</button><strong>${taking[k]} / ${game.state.army[k]||0}</strong><button class="secondary" data-pvp="more" data-troop="${k}" aria-label="Take one more ${t.name}">+</button></div>`).join('');
    modal(escape(target.name),'PLAYER RAID',`<div class="pvp-target"><img class="profile-avatar" src="assets/avatars/avatar-${String(target.avatar).padStart(2,'0')}.png" alt=""><div><h3>Town Hall level ${target.townHall}</h3><p>${icon('gold')} ${count(target.loot.gold)} gold · ${icon('elixir')} ${count(target.loot.elixir)} elixir in their wallet</p></div></div><p class="help-text">Break their Town Hall, then take 75% or keep destroying. Gold and elixir inside a mine or well you destroy is yours too. Their banked gold is safe. They get a ${PVP.countdown} second warning. Soldiers who fall are gone.</p><div class="pvp-army">${rows}</div><p class="help-text">${plan.ok?`${plan.takingSpace} / ${game.expeditionCapacity()} troop spaces marching.`:plan.errors[0]}</p>${historyMarkup()}`,
      `<button class="secondary" data-pvp="next">Find another</button><button class="primary" data-pvp="start" ${plan.ok?'':'disabled'}>${icon('swords')} Raid them</button>`,'pvp');
  }
  async function start(){
    if(!target||raid)return;
    if(!await deps.push())return toast(WHY.offline,false);
    const r=await api('start',{defenderId:target.id,taking});
    if(!r.ok){toast(why(r),false);if(r.error!=='army'){skip.push(target.id);find();}return;}
    raid={id:r.raidId,name:r.defenderName,until:Date.now()+r.beginsIn*1000,live:false};
    waiting();timer=setInterval(waiting,500);
  }
  async function waiting(){
    if(!raid||raid.live)return;
    const left=Math.max(0,Math.ceil((raid.until-Date.now())/1000));
    modal('Marching on '+escape(raid.name),'PLAYER RAID',`<div class="pvp-count" aria-live="polite">${left}</div><p class="help-text">${escape(raid.name)} has been warned. The battle opens when the countdown ends.</p>`,'<button class="secondary full" data-pvp="cancel">Call it off</button>','pvp-wait');
    if(left>0||raid.starting)return;
    raid.starting=true;
    await deps.push();
    const r=await api('begin',{raidId:raid.id});
    if(!r.ok){if(r.error==='early'){raid.until=Date.now()+(r.beginsIn||1)*1000;raid.starting=false;return;}toast(why(r),false);return abandon();}
    clearInterval(timer);
    const started=startRaid(game,r.defender,r.taking,r.seed);
    if(!started.ok){toast(started.message,false);return abandon();}
    raid.live=true;deps.enterBattle();
  }
  // Leave before any troop was placed: nothing is lost on either side.
  async function abandon(){
    clearInterval(timer);const id=raid?.id,live=raid?.live;raid=null;
    if(live&&game.battle?.pvp){game.battle=null;game.notify();deps.leaveBattle();}else closeModal(true);
    if(id)await api('cancel',{raidId:id});
  }
  let sending=null;
  function actions(){if(!raid?.live||sending)return;sending=setTimeout(()=>{sending=null;if(raid&&game.battle?.pvp)api('actions',{raidId:raid.id,actions:game.battle.log});},400);}

  function resultMarkup(r){return `<div class="result"><h3>${r.win?'Their Town Hall broke.':'Their village held.'}</h3><div class="stats-grid"><div class="stat"><span>Destruction</span><strong>${r.destruction}%</strong></div><div class="stat"><span>Gold taken</span><strong>${icon('gold')} ${count(r.gold)}</strong></div><div class="stat"><span>Elixir taken</span><strong>${icon('elixir')} ${count(r.elixir)}</strong></div><div class="stat"><span>Soldiers lost</span><strong>${Object.values(r.lost).reduce((a,b)=>a+b,0)}</strong></div></div></div>`;}
  async function finished(){
    const battle=game.battle;if(!raid||!battle?.pvp)return;
    const id=raid.id,actionLog=battle.log.slice();raid=null;
    modal('Raid over','PLAYER RAID','<p class="help-text">Counting the loot...</p>','','result');
    let r;for(let attempt=0;attempt<4;attempt++){r=await api('finish',{raidId:id,actions:actionLog});if(r.ok||r.error!=='offline')break;await new Promise(done=>setTimeout(done,2000*(attempt+1)));}
    if(!r.ok||r.cancelled){modal('Raid over','PLAYER RAID',`<p class="help-text">${r.cancelled?'No troops were placed, so nothing changed.':'The result could not be fetched. It will be applied to your village when the connection returns.'}</p>`,'<button class="primary full" id="return-home">Return to village</button>','result');return;}
    returnSurvivors(game.state,r.result);game.state.raidSeq=r.raidSeq;deps.setVersion(r.updatedAt);game.save();game.notify();await deps.push();
    if(game.battle?.pvp)modal(r.result.win?'Raid won':'Raid over','PLAYER RAID',resultMarkup(r.result),'<button class="primary full" id="return-home">Return to village</button>','result');
    else toast(`Raid over: ${count(r.result.gold)} gold and ${count(r.result.elixir)} elixir taken.`);
  }

  function showBanner(text){
    if(!banner){banner=document.createElement('div');banner.id='raid-warning';banner.setAttribute('role','alert');document.body.append(banner);}
    if(banner.textContent!==text)banner.textContent=text;banner.hidden=!text;
  }
  function showReport(){
    if(!report.length||game.battle||deps.modalType())return;
    const lines=report.map(n=>{const r=n.result,soldiers=Object.values(r.defenders).reduce((a,b)=>a+b,0);return `<div class="pvp-log-row"><strong>${escape(n.attacker)}</strong><span>${r.win?'broke your Town Hall':'did not break your Town Hall'} · ${r.destruction}% destroyed · took ${count(r.gold)} gold and ${count(r.elixir)} elixir · ${r.destroyed.length} buildings in ruins · ${soldiers} defenders lost</span></div>`;}).join('');
    report=[];
    modal('Your village was raided','DEFENCE REPORT',`<div class="pvp-log">${lines}</div><p class="help-text">Rebuild ruins and repair damage from each building. You are shielded for six hours.</p>`,'<button class="primary full" id="close-help">Back to the village</button>','pvp');
  }
  // Ask the server whether anyone is attacking us, and pick up anything that happened.
  async function poll(){
    if(polling||!deps.user()||!deps.linked())return;
    polling=true;
    try{
      const s=await api('status');if(!s.ok)return;
      log=s.log||[];
      const inc=s.incoming;
      if(inc){
        if(warned.id!==inc.id){warned={id:inc.id,pushed:false,until:Date.now()+inc.beginsIn*1000};deps.alarm();deps.push();}
        warned.until=Date.now()+inc.beginsIn*1000;
        if(inc.status==='countdown'&&inc.beginsIn<=8&&!warned.pushed){warned.pushed=true;deps.push();}
        showBanner(inc.status==='countdown'?`You are about to be raided by ${inc.attacker}. Prepare! ${inc.beginsIn}s`:`${inc.attacker} is raiding your village right now.`);
      }else showBanner('');
      if(game.battle||raid)return;
      if(s.news?.length){
        let changed=false;
        for(const n of s.news){report.push(n);if(n.raidSeq>(game.state.raidSeq||0)){applyToDefender(game.state,n.result);game.state.raidSeq=n.raidSeq;changed=true;}}
        await api('seen',{ids:s.news.map(n=>n.id)});
        if(changed){deps.setVersion(s.village.updatedAt);game.save();game.notify();await deps.push();}
      }
      if(s.village&&s.village.raidSeq>(game.state.raidSeq||0))await deps.adopt();
      showReport();
    }finally{polling=false;}
  }

  function click(button){
    const what=button.dataset.pvp;
    if(what==='open'||what==='again')return open();
    if(what==='next'){if(target)skip.push(target.id);return find();}
    if(what==='start')return start();
    if(what==='cancel')return abandon();
    const k=button.dataset.troop;
    if(what==='more'&&taking[k]<(game.state.army[k]||0))taking[k]++;
    if(what==='less'&&taking[k]>0)taking[k]--;
    render();
  }
  setInterval(poll,4000);
  return{open,click,actions,finished,abandon,poll};
}
