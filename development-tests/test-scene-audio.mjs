import assert from 'node:assert/strict';
import {Soundscape} from '../js/audio.js';
let voices=0,parameters=0;
const check=n=>{assert(Number.isFinite(n));parameters++;};
const param=()=>({value:0,setValueAtTime(v,t){check(v);check(t);},exponentialRampToValueAtTime(v,t){assert(v>0);check(v);check(t);},setTargetAtTime(v,t,c){check(v);check(t);check(c);}});
const node=()=>({connect(){},start(t=0){check(t);voices++;},stop(t=0){check(t);},frequency:param(),gain:param()});
class Context{currentTime=1;sampleRate=8000;state='running';destination={};createGain(){return node();}createOscillator(){return node();}createConvolver(){return node();}createBufferSource(){return node();}createBiquadFilter(){return node();}createBuffer(ch,length){assert(length>0);return{getChannelData(){return new Float32Array(Math.ceil(length));}};}resume(){}}
globalThis.window={AudioContext:Context};
globalThis.Audio=class{constructor(src){this.src=src;this.paused=true;this.volume=0;this.currentTime=0;}setAttribute(){}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}};
globalThis.document={body:{append(){}}};
const settings={sound:true,music:true,volume:.7},audio=new Soundscape(()=>settings);
const settle=()=>new Promise(r=>setImmediate(r));
audio.tick(false);assert(audio.villageTrack.paused&&audio.battleTrack.paused);
audio.unlock();await settle();assert(!audio.villageTrack.paused&&audio.battleTrack.paused);
audio.tick(true,false,false);assert(audio.villageTrack.paused&&audio.battleTrack.paused,'scouting stays quiet');
audio.tick(true,false,true);await settle();assert(audio.villageTrack.paused&&!audio.battleTrack.paused);assert.match(audio.battleTrack.src,/final-battle-game.mp3$/);assert(audio.battleTrack.loop);
settings.volume=.5;audio.tick();assert(!audio.battleTrack.paused&&audio.villageTrack.paused,'volume preserves combat scene');
for(const kind of ['click','error','collect','build','hammer','complete','trained','deploy','attack','cannon','destroy','victory','guide','panel','close','trainStart','upgradeStart','arrow','melee','stone','horn','fall','home','defeat']){audio.ctx.currentTime+=4;const previous=voices;audio.play(kind);assert(voices>previous,`${kind} produced no sound`);}
audio.ctx.currentTime+=4;audio.play('arrow');const previous=voices;audio.play('arrow');assert.equal(voices,previous,'combat effect cooldown missing');
audio.battleTrack.currentTime=25;audio.tick(true,false,false);assert(audio.villageTrack.paused&&audio.battleTrack.paused);assert.equal(audio.battleTrack.currentTime,0,'next raid restarts selected battle track');
audio.tick(false,false,false);await settle();assert(!audio.villageTrack.paused&&audio.battleTrack.paused);
settings.sound=false;audio.tick();assert(audio.villageTrack.paused&&audio.battleTrack.paused);const muted=voices;audio.play('cannon');assert.equal(voices,muted);
settings.sound=true;settings.music=false;audio.tick(true,false,true);assert(audio.villageTrack.paused&&audio.battleTrack.paused);
console.log(`Passed mutually exclusive village/scout/combat/result/home music, mute/volume, battle restart, 24 effect types and cooldowns (${parameters} finite synthesis parameters).`);
