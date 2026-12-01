export class Soundscape {
  constructor(settings){this.settings=settings;this.last={};this.nextBird=0;this.inBattle=false;this.inCombat=false;this.unlocked=false;this.starting=new Set();this.duckUntil=0;const track=(src,id,label)=>{const audio=new Audio(src);audio.id=id;audio.setAttribute('aria-label',label);audio.preload='auto';audio.loop=true;audio.volume=0;audio.hidden=true;document.body.append(audio);return audio;};this.villageTrack=track('./music-options/03-town-theme-rpg.mp3','village-soundtrack','Village soundtrack: Town Theme RPG');this.battleTrack=track('./assets/audio/final-battle-game.mp3','battle-soundtrack','Combat soundtrack: The Final Battle');
    // Music belongs to the tab you are looking at: a second game tab left on the village must never play over the battle.
    if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('visibilitychange',()=>this.syncVillageMusic());}
  unlock(){if(!this.ctx){this.ctx=new (window.AudioContext||window.webkitAudioContext)();this.master=this.ctx.createGain();this.master.gain.value=.32;this.master.connect(this.ctx.destination);this.reverb=this.ctx.createConvolver();const len=this.ctx.sampleRate*1.1,b=this.ctx.createBuffer(2,len,this.ctx.sampleRate);for(let c=0;c<2;c++){let d=b.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)*.18;}this.reverb.buffer=b;this.wet=this.ctx.createGain();this.wet.gain.value=.23;this.reverb.connect(this.wet);this.wet.connect(this.master);}if(this.ctx.state==='suspended')this.ctx.resume();this.unlocked=true;this.syncVillageMusic();}
  syncVillageMusic(){const settings=this.settings(),visible=typeof document==='undefined'||document.visibilityState!=='hidden',enabled=this.unlocked&&visible&&settings.sound!==false&&settings.music!==false,active=enabled?(this.inBattle?(this.inCombat?this.battleTrack:null):this.villageTrack):null;
    // Stop the inactive scene before starting the next: the tracks never overlap.
    for(const track of [this.villageTrack,this.battleTrack])if(track!==active){track.pause();track.volume=0;}
    if(!active)return;
    const duck=Date.now()<this.duckUntil ? (this.inCombat ? .8 : .6) : 1,target=(settings.volume??.65)*(this.inCombat ? .46 : .38)*duck;
    active.volume=Math.min(target,active.volume+.045);
    if(active.paused&&!this.starting.has(active)){this.starting.add(active);Promise.resolve(active.play()).catch(()=>{}).finally(()=>this.starting.delete(active));}
  }
  tone(freq,duration=.2,type='sine',volume=.12,delay=0,end){if(!this.ctx)return;let t=this.ctx.currentTime+delay,o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);if(end)o.frequency.exponentialRampToValueAtTime(end,t+duration);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.001,volume),t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g);g.connect(this.master);g.connect(this.reverb);o.start(t);o.stop(t+duration+.04);}
  noise(duration=.12,volume=.12,frequency=1200,delay=0){if(!this.ctx)return;const n=this.ctx.sampleRate*duration,b=this.ctx.createBuffer(1,n,this.ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);const s=this.ctx.createBufferSource(),f=this.ctx.createBiquadFilter(),g=this.ctx.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=frequency;g.gain.value=volume;s.connect(f);f.connect(g);g.connect(this.master);s.start(this.ctx.currentTime+delay);}
  play(kind){if(!this.settings().sound||this.settings().volume===0||!this.ctx)return;const t=this.ctx.currentTime;if(t-(this.last[kind]??-100)<({attack:.18,melee:.18,arrow:.22,stone:.3,cannon:.45,destroy:.3,hammer:.6,hover:.08,panel:.15,trainStart:.35,horn:3,defeat:2,fall:.35}[kind]||.08))return;this.last[kind]=t;if(['cannon','destroy','victory','defeat','horn'].includes(kind)){this.duckUntil=Date.now()+650;this.syncVillageMusic();}
    if(kind==='click'){this.tone(680,.075,'sine',.10,0,430);this.noise(.035,.025,2200);}
    else if(kind==='error'){this.tone(185,.12,'triangle',.10);this.tone(155,.14,'triangle',.08,.1);}
    else if(kind==='collect'){[880,1108,1320,1760].forEach((n,i)=>this.tone(n,.24,'sine',.11,i*.065));this.noise(.11,.025,5500);}
    else if(kind==='build'){this.noise(.25,.25,750);this.tone(120,.22,'triangle',.17,0,48);[.08,.19,.3].forEach(d=>this.noise(.06,.10,1800,d));}
    else if(kind==='hammer'){this.tone(420,.045,'triangle',.08,0,220);this.noise(.05,.07,2600);}
    else if(kind==='complete'||kind==='trained'){[392,493.88,587.33,783.99].forEach((n,i)=>this.tone(n,.55,'triangle',.1,i*.10));}
    else if(kind==='deploy'){this.noise(.12,.12,2300);this.tone(280,.13,'triangle',.1,0,440);}
    else if(kind==='attack'){this.noise(.07,.07,1800);this.tone(135,.08,'triangle',.06,0,70);}
    else if(kind==='cannon'){this.noise(.4,.28,800);this.tone(90,.3,'sine',.22,0,28);}
    else if(kind==='destroy'){this.noise(.65,.24,1400);this.tone(80,.45,'triangle',.15,0,30);}
    else if(kind==='victory'){[392,493.88,587.33,783.99,587.33,783.99].forEach((n,i)=>this.tone(n,.7,'triangle',.14,i*.15));}
    else if(kind==='guide'){[293.66,392,493.88].forEach((n,i)=>this.tone(n,.8,'sine',.09,i*.12));}
    else if(kind==='panel'){this.noise(.09,.035,1800);this.tone(410,.09,'sine',.045,0,560);}
    else if(kind==='close'){this.noise(.06,.025,950);this.tone(480,.07,'sine',.035,0,330);}
    else if(kind==='trainStart'){this.noise(.13,.045,900);this.tone(330,.11,'triangle',.05);this.tone(440,.12,'triangle',.04,.08);}
    else if(kind==='upgradeStart'){this.noise(.16,.11,650);this.tone(220,.12,'triangle',.075,0,130);this.tone(550,.09,'triangle',.04,.12);}
    else if(kind==='arrow'){this.noise(.065,.04,4200);this.tone(1350,.075,'sine',.025,0,600);}
    else if(kind==='melee'){this.noise(.065,.06,2100);this.tone(640,.055,'triangle',.04,0,340);this.tone(970,.06,'sine',.022,.02);}
    else if(kind==='stone'){this.noise(.12,.065,450);this.tone(105,.09,'triangle',.05,0,65);}
    else if(kind==='horn'){[196,293.66].forEach((n,i)=>{this.tone(n,.65,'triangle',.065,i*.12);this.tone(n*2,.55,'sine',.025,i*.12);});}
    else if(kind==='fall'){this.noise(.13,.045,280);this.tone(80,.10,'triangle',.035,0,45);}
    else if(kind==='home'){[293.66,392,493.88].forEach((n,i)=>this.tone(n,.45,'sine',.055,i*.11));}
    else if(kind==='defeat'){[220,196,146.83].forEach((n,i)=>this.tone(n,.6,'triangle',.08,i*.18));this.noise(.32,.045,450,.2);}
  }
  tick(battle=this.inBattle,building=false,combat=this.inCombat){const wasCombat=this.inCombat;this.inBattle=battle;this.inCombat=!!battle&&!!combat;if(wasCombat&&!this.inCombat)this.battleTrack.currentTime=0;this.syncVillageMusic();if(!this.ctx)return;this.master.gain.setTargetAtTime(this.settings().sound?(this.settings().volume??.65)*.5:0,this.ctx.currentTime,.08);if(!this.settings().sound)return;const t=this.ctx.currentTime;if(this.settings().ambience!==false&&t>this.nextBird&&!battle){this.nextBird=t+4+Math.random()*7;this.tone(1700+Math.random()*900,.13,'sine',.018,0,3200);this.tone(2300,.18,'sine',.014,.16,1600);}
    if(building&&t-(this.last.hammer||0)>1.8)this.play('hammer');
  }
}
