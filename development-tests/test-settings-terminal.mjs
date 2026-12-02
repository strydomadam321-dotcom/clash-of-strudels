import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const source=fs.readFileSync(new URL('../js/main.js',import.meta.url),'utf8');
const section=(start,end)=>{const a=source.indexOf(start),b=source.indexOf(end,a);assert(a>=0&&b>a);return source.slice(a,b);};
const nodes=new Map(),writes=new Map(),listeners=new Map();let saved=0,focused=0;
function node(s){if(!nodes.has(s))nodes.set(s,{innerHTML:'',value:'',classList:{add(){},toggle(){}},focus(){focused++;},querySelectorAll(){return[];}});return nodes.get(s);}
const game={state:{level:1,trophies:0,gold:500,elixir:50,gems:0,settings:{sound:false,volume:0},guide:'rowan'},capacity:()=>1000,save(){saved++;}};
const ctx=vm.createContext({game,modalType:null,world:{},journey:null,guides:{rowan:{name:'Elder Rowan'}},villageName:()=> 'QA village',authUser:null,escapeText:String,fmt:String,icon:n=>`[${n}]`,$:node,html:(s,v)=>{writes.set(s,v);node(s).innerHTML=v;},renderTutorial(){},tutorial:()=>({action:'build'}),audio:{play(){}},document:{querySelectorAll:()=>[],addEventListener:(type,fn)=>listeners.set(type,fn)},Object,Math});
vm.runInContext(section('function renderResources(){','\nfunction renderQuests(){'),ctx);
function gemFill(value){game.state.gems=value;vm.runInContext('renderResources()',ctx);return Number(writes.get('#resources').match(/resource gems[\s\S]*?width:([\d.]+)%/)[1]);}
assert.equal(gemFill(0),0);assert(gemFill(1)>0);assert(gemFill(25)>gemFill(1));assert.equal(gemFill(10000),100);assert.equal(gemFill(-1),0);
vm.runInContext(section('function modal(title,subtitle,body,footer=', '\nfunction closeModal('),ctx);
// Load actual close and settings/terminal renderers, then their real dispatchers.
vm.runInContext(section('function closeModal(){','\nfunction '),ctx);vm.runInContext("function closeRoot(){html('#modal-root','');}",ctx);
vm.runInContext(section('function settings(){','\nfunction help(){'),ctx);
vm.runInContext(section("document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;", "\n$('#modal-root').addEventListener"),ctx);
const click=id=>listeners.get('click')({target:{closest:()=>({id,dataset:{}})}});
click('settings');assert.match(writes.get('#modal-root'),/id="open-terminal"/);assert.doesNotMatch(writes.get('#modal-root'),/Export|JSON|export-save/);
assert.match(writes.get('#modal-root'),/id="account-login"/);assert.doesNotMatch(writes.get('#modal-root'),/account-logout|Reset progress|reset-game/);
ctx.authUser={name:'Tester'};click('settings');assert.match(writes.get('#modal-root'),/id="account-logout"/);assert.doesNotMatch(writes.get('#modal-root'),/account-login/);ctx.authUser=null;click('settings');
assert.match(writes.get('#modal-root'),/id="open-neon">Go to Neon AI/);ctx.window={open:(...args)=>{ctx.opened=args;}};click('open-neon');assert.deepEqual([...ctx.opened],['https://freestudyresources.org/','_blank','noopener']);
click('open-terminal');assert.equal(ctx.modalType,'terminal');assert.match(writes.get('#modal-root'),/textarea id="terminal-input" aria-label="Terminal input"/);assert(focused>0);
const input=node('#terminal-input');input.value='process.exit()\n<script>alert(1)</script>\nrm -rf /';const before=saved;
vm.runInContext(section("document.addEventListener('input',e=>{if(e.target.id==='master-volume'",'\n'),ctx);
listeners.get('input')({target:{id:'terminal-input',value:input.value}});listeners.get('keydown')({key:'Enter',target:input,preventDefault(){throw Error('Terminal consumed Enter');}});assert.equal(saved,before);assert.equal(input.value,'process.exit()\n<script>alert(1)</script>\nrm -rf /');
let prevented=false;listeners.get('keydown')({key:'Escape',preventDefault(){prevented=true;}});assert(prevented);assert.equal(ctx.modalType,null);assert.equal(writes.get('#modal-root'),'');
click('open-terminal');click('close-modal');assert.equal(ctx.modalType,null);assert.equal(writes.get('#modal-root'),'');
assert.doesNotMatch(source,/export-save|createObjectURL/);
console.log('Passed actual HUD gem fills, settings terminal replacement, real click/keyboard close dispatch, tutorial Escape, and inert typed input without save side effects.');
