const http=require('node:http');
const {spawn,execFile}=require('node:child_process');
const url='http://localhost:5173/';
function probe(){return new Promise(resolve=>{const req=http.get(url,res=>{let body='';res.on('data',d=>body+=d);res.on('end',()=>resolve(body.includes('Clash of Strudels')));});req.on('error',()=>resolve(false));req.setTimeout(1000,()=>{req.destroy();resolve(false);});});}
(async()=>{
  if(!await probe()){
    const child=spawn(process.execPath,['server.cjs'],{cwd:__dirname,detached:true,windowsHide:true,stdio:'ignore'});child.unref();
    let ready=false;for(let i=0;i<20;i++){await new Promise(r=>setTimeout(r,250));if(await probe()){ready=true;break;}}
    if(!ready){console.error('Could not start Emberfall. Check that Node.js is installed and port 5173 is available.');process.exitCode=1;return;}
  }
  execFile('cmd.exe',['/c','start','',url],{windowsHide:true},err=>{if(err){console.log('Open '+url+' in your browser.');}});
})();
