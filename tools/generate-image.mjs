// Generate an image with Cloudflare Workers AI (FLUX).
// Usage: node tools/generate-image.mjs "prompt text" output-name [steps] [model]
// Credentials come from CF_ACCOUNT_ID / CF_API_TOKEN (environment) or tools/.env.local. The token is never printed.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here=path.dirname(fileURLToPath(import.meta.url));
const envFile=path.join(here,'.env.local');
if(fs.existsSync(envFile)){
  for(const line of fs.readFileSync(envFile,'utf8').split(/\r?\n/)){
    const m=/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line);
    if(m&&!process.env[m[1]])process.env[m[1]]=m[2].replace(/^["']|["']$/g,'');
  }
}
const account=process.env.CF_ACCOUNT_ID,token=process.env.CF_API_TOKEN;
if(!account||!token){console.error('Missing CF_ACCOUNT_ID or CF_API_TOKEN (set them or fill tools/.env.local).');process.exit(2);}

const [prompt,name='image',stepsArg='4',model='@cf/black-forest-labs/flux-1-schnell']=process.argv.slice(2);
if(!prompt){console.error('Usage: node tools/generate-image.mjs "prompt" output-name [steps] [model]');process.exit(2);}
const steps=Math.max(1,Math.min(8,Number(stepsArg)||4));

const url=`https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/${model}`;
const res=await fetch(url,{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify({prompt,steps})});
const type=res.headers.get('content-type')||'';
let bytes;
if(type.includes('application/json')){
  const body=await res.json();
  if(!res.ok||body.success===false){console.error('Cloudflare error',res.status,JSON.stringify(body.errors??body).slice(0,400));process.exit(1);}
  const b64=body.result?.image;
  if(!b64){console.error('No image in response:',JSON.stringify(Object.keys(body.result??body)));process.exit(1);}
  bytes=Buffer.from(b64,'base64');
}else if(type.startsWith('image/')){
  bytes=Buffer.from(await res.arrayBuffer());
}else{
  console.error('Unexpected response',res.status,type,(await res.text()).slice(0,300));process.exit(1);
}
const ext=bytes[0]===0x89&&bytes[1]===0x50?'png':bytes[0]===0xff&&bytes[1]===0xd8?'jpg':'bin';
const outDir=path.join(here,'output');fs.mkdirSync(outDir,{recursive:true});
const file=path.join(outDir,`${name.replace(/[^\w.-]+/g,'-')}.${ext}`);
fs.writeFileSync(file,bytes);
console.log(`saved ${file} (${bytes.length} bytes, ${ext}, steps ${steps})`);
