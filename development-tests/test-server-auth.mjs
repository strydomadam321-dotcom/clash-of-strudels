// End-to-end test of the account server against a fake OpenID provider (no network, memory storage).
import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {OidcProvider}=require('../server/oidc.cjs'),{memoryStore}=require('../server/store.cjs'),{createApi,validateVillage}=require('../server/api.cjs');

// ---- fake provider
const {publicKey,privateKey}=crypto.generateKeyPairSync('rsa',{modulusLength:2048});
const jwk={...publicKey.export({format:'jwk'}),kid:'k1',use:'sig',alg:'RS256'};
const other=crypto.generateKeyPairSync('rsa',{modulusLength:2048});
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
const sign=(claims,key=privateKey,kid='k1')=>{const h=b64({alg:'RS256',typ:'JWT',kid}),p=b64(claims),s=crypto.sign('sha256',Buffer.from(h+'.'+p),key).toString('base64url');return h+'.'+p+'.'+s;};
let issuerUrl,codes=new Map(),tweak={},userinfoStatus=200;
const idp=http.createServer((req,res)=>{const u=new URL(req.url,issuerUrl);const send=(s,b)=>{res.writeHead(s,{'Content-Type':'application/json'});res.end(JSON.stringify(b));};
  if(u.pathname==='/.well-known/openid-configuration')return send(200,{issuer:issuerUrl,authorization_endpoint:issuerUrl+'/oauth/authorize',token_endpoint:issuerUrl+'/oauth/token',jwks_uri:issuerUrl+'/.well-known/jwks.json',userinfo_endpoint:issuerUrl+'/oauth/userinfo'});
  if(u.pathname==='/.well-known/jwks.json')return send(200,{keys:[jwk]});
  if(u.pathname==='/oauth/userinfo')return send(userinfoStatus,{sub:'x'});
  if(u.pathname==='/oauth/token'&&req.method==='POST'){let b='';req.on('data',c=>b+=c);req.on('end',()=>{const f=new URLSearchParams(b),c=codes.get(f.get('code'));
    if(!c||f.get('client_secret')!=='shh'||f.get('client_id')!=='clash-of-strudels'||!f.get('code_verifier')||crypto.createHash('sha256').update(f.get('code_verifier')).digest('base64url')!==c.challenge||f.get('redirect_uri')!==c.redirect)return send(400,{error:'invalid_grant'});
    codes.delete(f.get('code'));const now=Math.floor(Date.now()/1000);
    const claims={iss:issuerUrl,sub:'user-42',aud:'clash-of-strudels',iat:now,exp:now+600,nonce:c.nonce,preferred_username:'Strudel<script>Fan',picture:'https://example.com/a.png',...tweak};
    send(200,{id_token:sign(claims,tweak.__key||privateKey,tweak.__kid||'k1'),access_token:'at',token_type:'Bearer',expires_in:600});});return;}
  send(404,{});});
await new Promise(r=>idp.listen(0,'127.0.0.1',r));issuerUrl='http://127.0.0.1:'+idp.address().port;

// ---- game server under test
const store=memoryStore();
let publicUrl;
const provider=()=>new OidcProvider({name:'neon',issuer:issuerUrl,clientId:'clash-of-strudels',clientSecret:'shh',redirectUri:publicUrl+'/auth/neon/callback'});
const api=createApi({store,providers:{neon:provider()},publicUrl:'http://127.0.0.1:1'});
const srv=http.createServer(async(req,res)=>{if(!await api.handle(req,res,new URL(req.url,'http://x'))){res.writeHead(404);res.end();}});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));publicUrl='http://127.0.0.1:'+srv.address().port;
// rebuild with the real port
const mk=()=>createApi({store,providers:{neon:provider()},publicUrl});
let app=mk();srv.removeAllListeners('request');srv.on('request',async(req,res)=>{if(!await app.handle(req,res,new URL(req.url,'http://x'))){res.writeHead(404);res.end();}});

// jar.c is the session cookie; every cookie is kept and sent back, as a browser does.
const jar={all:{},get c(){return this.all.cos_sid?'cos_sid='+this.all.cos_sid:'';}};const cookies=()=>Object.entries(jar.all).map(([k,v])=>k+'='+v).join('; ');
const call=async(path,init={})=>{const r=await fetch(publicUrl+path,{redirect:'manual',...init,headers:{...(cookies()?{cookie:cookies()}:{}),...(init.headers||{})}});for(const sc of r.headers.getSetCookie()){const [k,...v]=sc.split(';')[0].split('=');if(v.join('='))jar.all[k]=v.join('=');else delete jar.all[k];}return r;};
// Simulates the browser trip through the provider: start -> authorize (auto-approve) -> callback.
async function login(){
  const s=await call('/auth/neon/start');assert.equal(s.status,302);const a=new URL(s.headers.get('location'));
  assert.equal(a.origin,issuerUrl);assert.equal(a.searchParams.get('code_challenge_method'),'S256');assert(a.searchParams.get('state')&&a.searchParams.get('nonce')&&a.searchParams.get('code_challenge'));
  assert.equal(a.searchParams.get('redirect_uri'),publicUrl+'/auth/neon/callback');assert.equal(a.searchParams.get('scope'),'openid profile');
  const code='c'+crypto.randomUUID();codes.set(code,{challenge:a.searchParams.get('code_challenge'),nonce:a.searchParams.get('nonce'),redirect:a.searchParams.get('redirect_uri')});
  return{state:a.searchParams.get('state'),code};
}
const callback=(state,code)=>call(`/auth/neon/callback?code=${code}&state=${state}`);
const village={version:3,gold:500,elixir:20,gems:1,buildings:[{id:'a',type:'townhall',x:1,y:1,level:1}],citizens:[],account:{x:1}};
const put=(state,base)=>call('/api/village',{method:'PUT',headers:{'Content-Type':'application/json',Origin:publicUrl},body:JSON.stringify({state,baseUpdatedAt:base})});
try{
  // Signed out
  assert.deepEqual(await(await call('/api/me')).json(),{user:null});assert.equal((await call('/api/village')).status,401);
  assert.deepEqual(await(await call('/api/config')).json(),{providers:{google:false,neon:true}});
  assert.equal((await call('/auth/google/start')).headers.get('location'),'/?auth_error=unavailable');
  // Pop-up flow: the same sign-in, ending on a page that closes itself
  {const plain=(path,cookie)=>fetch(publicUrl+path,{redirect:'manual',headers:cookie?{cookie}:{}});
   const s=await plain('/auth/neon/start?popup=1');const [flag,bound]=s.headers.getSetCookie();assert(bound.startsWith('cos_state_neon=')&&bound.includes('HttpOnly')&&bound.includes('Path=/auth'));assert(flag.startsWith('cos_popup=1;')&&flag.includes('HttpOnly')&&flag.includes('Path=/auth'));
   const a=new URL(s.headers.get('location')),code='p'+crypto.randomUUID();codes.set(code,{challenge:a.searchParams.get('code_challenge'),nonce:a.searchParams.get('nonce'),redirect:a.searchParams.get('redirect_uri')});
   const r=await plain(`/auth/neon/callback?code=${code}&state=${a.searchParams.get('state')}`,'cos_popup=1; '+bound.split(';')[0]);assert.equal(r.headers.get('location'),'/auth-done.html');assert(r.headers.get('set-cookie').includes('cos_sid='));
   assert.equal((await plain('/auth/neon/callback?error=access_denied','cos_popup=1')).headers.get('location'),'/auth-done.html?error=cancelled');
   assert.equal((await plain('/auth/google/start?popup=1')).headers.get('location'),'/auth-done.html?error=unavailable');
   const cleared=(await plain('/auth/neon/start','cos_popup=1')).headers.getSetCookie()[0];assert(cleared.startsWith('cos_popup=;')&&cleared.includes('Max-Age=0'),'A normal redirect clears an old pop-up flag');}
  // A sign-in link started in one browser cannot be finished in another
  {const stolen=await login();const elsewhere=await fetch(publicUrl+`/auth/neon/callback?code=${stolen.code}&state=${stolen.state}`,{redirect:'manual'});
   assert.equal(elsewhere.headers.get('location'),'/?auth_error=expired');assert.equal(elsewhere.headers.getSetCookie().length,0,'no session is created');
   jar.all={};}
  // Happy path
  let {state,code}=await login();let r=await callback(state,code);assert.equal(r.status,302);assert.equal(r.headers.get('location'),'/');
  assert(jar.c&&jar.c.startsWith('cos_sid='));assert(/HttpOnly/i.test(r.headers.get('set-cookie'))&&/SameSite=Lax/i.test(r.headers.get('set-cookie')));
  const me=(await(await call('/api/me')).json()).user;assert.equal(me.provider,'neon');assert.equal(me.name,'StrudelscriptFan','Markup characters are stripped from usernames');assert.equal(me.avatar,'https://example.com/a.png');
  const uid=me.id;
  // State is single use
  assert.equal((await callback(state,code)).headers.get('location'),'/?auth_error=expired');
  // Villages: first upload, then optimistic concurrency
  assert.equal((await call('/api/village')).status,404);
  let up=await put(village);assert.equal(up.status,200);const t1=(await up.json()).updatedAt;
  const got=await(await call('/api/village')).json();assert.equal(got.updatedAt,t1);assert.equal(got.state.gold,500);assert.equal(got.state.account,undefined,'client-only fields are stripped');
  assert.equal((await put({...village,gold:600})).status,409,'Overwrite without the current version must conflict');
  assert.equal((await put({...village,gold:600},t1-1)).status,409);
  up=await put({...village,gold:600},t1);assert.equal(up.status,200);
  // Validation and CSRF
  assert.equal((await put({...village,gold:-5},(await(await call('/api/village')).json()).updatedAt)).status,422);
  assert.equal((await put({version:2,buildings:[]},1)).status,422);
  assert.equal((await call('/api/village',{method:'PUT',headers:{'Content-Type':'application/json',Origin:'https://evil.example'},body:'{}'})).status,403);
  assert.equal((await call('/api/village',{method:'PUT',headers:{'Content-Type':'application/json'},body:'{}'})).status,403,'Missing Origin is refused');
  assert.equal((await call('/api/logout',{method:'POST',headers:{Origin:'https://evil.example'}})).status,403);
  // Disabled accounts lose access immediately
  await store.setDisabled(uid,true);assert.deepEqual(await(await call('/api/me')).json(),{user:null});await store.setDisabled(uid,false);
  // Logout
  ({state,code}=await login());await callback(state,code);assert((await(await call('/api/me')).json()).user);
  assert.equal((await call('/api/logout',{method:'POST',headers:{Origin:publicUrl}})).status,200);assert.deepEqual(await(await call('/api/me')).json(),{user:null});
  // Token attacks: each must fail closed with a generic error
  for(const [label,t] of [['wrong nonce',{nonce:'nope'}],['wrong audience',{aud:'other-game'}],['wrong issuer',{iss:'https://evil.example'}],['expired',{exp:Math.floor(Date.now()/1000)-3600}],['no subject',{sub:''}],['signed by another key',{__key:other.privateKey}],['unknown kid',{__kid:'zzz'}]]){
    tweak=t;({state,code}=await login());r=await callback(state,code);assert.equal(r.headers.get('location'),'/?auth_error=failed',label);assert.equal(jar.c,'',label+' must not create a session');}
  tweak={};
  // Wrong PKCE verifier / replayed or forged callback
  assert.equal((await callback('forged-state','x')).headers.get('location'),'/?auth_error=expired');
  assert.equal((await call('/auth/neon/callback?error=access_denied&state=x')).headers.get('location'),'/?auth_error=cancelled');
  // Deleted or disabled Neon AI account (userinfo says gone)
  userinfoStatus=404;({state,code}=await login());assert.equal((await callback(state,code)).headers.get('location'),'/?auth_error=disabled');userinfoStatus=200;
  // Provider down
  // unknown route
  assert.equal((await call('/api/nothing')).status,404);
  // rate limit
  app=mk();let last;for(let i=0;i<45;i++)last=await call('/auth/neon/start');assert.equal(last.headers.get('location'),'/?auth_error=busy');
  // Request limits: ordinary play fits, a flood is refused
  {app=mk();const ask=()=>fetch(publicUrl+'/api/me').then(r=>r.status);const first=await Promise.all(Array.from({length:200},ask));assert(first.every(s=>s===200));
   let blocked=0;for(let i=0;i<14&&!blocked;i++)blocked=(await Promise.all(Array.from({length:100},ask))).filter(s=>s===429).length;assert(blocked>0,'a flood is eventually refused');}
  // validateVillage unit checks
  assert.equal(validateVillage(null),null);assert.equal(validateVillage({version:3,buildings:new Array(401).fill({})}),null);assert(validateVillage({version:3,buildings:[]}));
  console.log('Passed OIDC login (PKCE, state, nonce), token attack rejection, sessions, disabled accounts, village save with conflict detection, CSRF and rate limiting.');
}finally{srv.close();idp.close();}
