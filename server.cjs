const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const { buildFromEnv } = require('./server/config.cjs');
const production = process.env.NODE_ENV === 'production';
const port = Number(process.env.PORT) || 5173;
const app = buildFromEnv(process.env, port);
// In production only the game itself is public: never notes, tests, backups, tools or dotfiles.
const publicFile = rel => /^\/(index\.html|auth-done\.html|[a-z-]+\.css|js\/[\w.-]+\.m?js|assets\/(?!source-archive\/)[\w\/. -]+)$/i.test(rel) && !rel.includes('..');
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.md':'text/plain; charset=utf-8','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav'};
const server = http.createServer(async (req,res)=>{
  const url=new URL(req.url,'http://localhost');let file;
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options','DENY');res.setHeader('Referrer-Policy','same-origin');
  if(await app.api.handle(req,res,url))return;
  if(production){const rel=url.pathname==='/'?'/index.html':url.pathname;if(!publicFile(rel)){res.writeHead(404);return res.end('Not found');}}
  if(req.socket.localPort===5180&&url.pathname==='/README.md'&&url.searchParams.get('qa')==='muted'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});return res.end(fs.readFileSync(path.join(root,'development-tests/muted-seed.html')));}
  try{file=path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));}catch{res.writeHead(400);return res.end('Bad request');}
  if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end('Forbidden');}
  fs.readFile(file,(err,data)=>{
    if(err){res.writeHead(404);return res.end('Not found');}
    const headers={'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache','Accept-Ranges':'bytes'};
    let start=0,end=data.length-1,status=200;
    if(req.headers.range){
      const match=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
      if(!match||(!match[1]&&!match[2])){res.writeHead(416,{'Content-Range':`bytes */${data.length}`});return res.end();}
      if(!match[1])start=Math.max(0,data.length-Number(match[2]));else start=Number(match[1]);
      if(match[1]&&match[2])end=Math.min(end,Number(match[2]));
      if(start>end||start>=data.length){res.writeHead(416,{'Content-Range':`bytes */${data.length}`});return res.end();}
      status=206;headers['Content-Range']=`bytes ${start}-${end}/${data.length}`;
    }
    headers['Content-Length']=Math.max(0,end-start+1);res.writeHead(status,headers);
    res.end(req.method==='HEAD'?undefined:data.subarray(start,end+1));
  });
});
const boot = async () => {
  await app.store.init();
  setInterval(() => app.store.cleanup().catch(() => {}), 600000).unref();
  setInterval(() => app.api.sweepRaids().catch(e => console.error('raid sweep', e.message)), 30000).unref();
  server.listen(port, process.env.HOST || (production ? '0.0.0.0' : '127.0.0.1'), function () { console.log('Clash of Strudels is running at http://localhost:' + this.address().port + ' (' + app.store.kind + ' storage; sign-in: ' + (Object.keys(app.providers).join(', ') || 'none configured') + ')'); });
};
boot().catch(e => { console.error('Startup failed:', e.message); process.exit(1); });
