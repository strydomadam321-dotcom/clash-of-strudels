// Pure settlement-road planner. Coordinates use the same tile grid as building lots.
// Construction sites reserve their full lot immediately, so moving/placing a building
// reroutes roads before its artwork has finished rising.
const DEFAULT_SIZES={townhall:3,goldmine:2,elixir:2,barracks:2,cannon:2,archertower:2,storage:2,wall:1};
const stepDirections=[[0,1],[1,0],[0,-1],[-1,0]];

export function roadLayoutSignature(buildings){
  return buildings.map(b=>`${b.id}:${b.type}:${b.x}:${b.y}`).sort().join('|');
}

export function buildRoadNetwork(buildings,sizes=DEFAULT_SIZES,gridSize=16){
  const signature=roadLayoutSignature(buildings),blocked=new Set(),segments=[],connections=[],seen=new Set();
  const valid=buildings.filter(b=>Number.isFinite(b.x)&&Number.isFinite(b.y));
  const key=(x,y)=>y*gridSize+x,clear=(x,y)=>x>=0&&y>=0&&x<gridSize&&y<gridSize&&!blocked.has(key(x,y));
  for(const b of valid){const size=sizes[b.type]||2;for(let y=Math.floor(b.y);y<b.y+size;y++)for(let x=Math.floor(b.x);x<b.x+size;x++)if(x>=0&&y>=0&&x<gridSize&&y<gridSize)blocked.add(key(x,y));}
  const add=(a,b)=>{if(a[0]===b[0]&&a[1]===b[1])return;const k=[a.join(','),b.join(',')].sort().join(':');if(!seen.has(k)){seen.add(k);segments.push([a,b]);}};
  const center=n=>[n%gridSize+.5,Math.floor(n/gridSize)+.5];
  function entrances(b){
    const size=sizes[b.type]||2,result=[],left=Math.floor(b.x),top=Math.floor(b.y),right=Math.ceil(b.x+size),bottom=Math.ceil(b.y+size);
    // Visible front edges are south/east. Side entrances are useful when a player
    // deliberately closes the front with walls; never draw through that wall.
    const push=p=>{if(clear(p.x,p.y))result.push({...p,n:key(p.x,p.y)});};
    // Integer villages use exact adjacent half-tile door stubs. Fractional battle
    // centers reserve every touched tile and still join at their real lot edge.
    for(let x=left;x<right;x++){
      const entryX=Math.max(b.x,Math.min(b.x+size,x+.5)),offset=Math.abs(entryX-b.x-size/2)*.24;
      push({x,y:bottom,door:[entryX,b.y+size],bias:offset});
      push({x,y:top-1,door:[entryX,b.y],bias:2.8+offset});
    }
    for(let y=top;y<bottom;y++){
      const entryY=Math.max(b.y,Math.min(b.y+size,y+.5)),offset=Math.abs(entryY-b.y-size/2)*.24;
      push({x:right,y,door:[b.x+size,entryY],bias:.6+offset});
      push({x:left-1,y,door:[b.x,entryY],bias:2.2+offset});
    }
    return result.sort((a,b)=>a.bias-b.bias||a.n-b.n);
  }
  const places=valid.filter(b=>b.type!=='wall').sort((a,b)=>String(a.id).localeCompare(String(b.id)));
  if(!places.length)return{segments,connections,blocked,signature};
  const root=places.find(b=>b.type==='townhall')||places[0],rootCenter=[root.x+(sizes[root.type]||2)/2,root.y+(sizes[root.type]||2)/2];
  const ordered=[root,...places.filter(b=>b!==root).sort((a,b)=>{
    const dist=p=>Math.abs(p.x-rootCenter[0])+Math.abs(p.y-rootCenter[1]);
    return dist(a)-dist(b)||String(a.id).localeCompare(String(b.id));
  })];
  const entranceCache=new Map(places.map(b=>[b,entrances(b)]));
  // A front door may open into a fenced pocket while another side reaches town.
  // Choose the hall exit in the component that can actually serve most buildings.
  const components=new Map(),componentSizes=[];
  for(let y=0;y<gridSize;y++)for(let x=0;x<gridSize;x++){
    const start=key(x,y);if(!clear(x,y)||components.has(start))continue;
    const index=componentSizes.length,queue=[start];components.set(start,index);
    for(let i=0;i<queue.length;i++){const n=queue[i],xx=n%gridSize,yy=Math.floor(n/gridSize);for(const [dx,dy]of stepDirections){const nx=xx+dx,ny=yy+dy,next=key(nx,ny);if(clear(nx,ny)&&!components.has(next)){components.set(next,index);queue.push(next);}}}
    componentSizes.push(queue.length);
  }
  const served=componentSizes.map((_,i)=>places.filter(b=>entranceCache.get(b).some(p=>components.get(p.n)===i)).length);
  entranceCache.get(root).sort((a,b)=>{
    const ca=components.get(a.n),cb=components.get(b.n);
    return served[cb]-served[ca]||componentSizes[cb]-componentSizes[ca]||a.bias-b.bias||a.n-b.n;
  });
  const network=new Set();let networkRooted=false;
  for(const b of ordered){
    const exits=entranceCache.get(b);
    if(!exits.length){connections.push({id:b.id,doorway:null,cell:null,connected:false});continue;}
    if(!network.size){const entrance=exits[0];network.add(entrance.n);networkRooted=b===root;add(entrance.door,center(entrance.n));connections.push({id:b.id,doorway:entrance.door,cell:center(entrance.n),connected:networkRooted});continue;}
    // Multi-source Dijkstra chooses a reachable entrance and connects to the nearest
    // existing trunk. Reusing trunk cells instead of routing every door to the hall
    // keeps the network compact and avoids overlapping parallel tracks.
    const open=[],cost=new Map(),previous=new Map(),origin=new Map();
    for(const p of exits){if(!cost.has(p.n)||p.bias<cost.get(p.n)){cost.set(p.n,p.bias);origin.set(p.n,p);open.push(p.n);}}
    let reached=null;
    while(open.length){
      open.sort((a,c)=>cost.get(a)-cost.get(c)||a-c);
      const current=open.shift();if(network.has(current)){reached=current;break;}
      const x=current%gridSize,y=Math.floor(current/gridSize);
      for(const [dx,dy]of stepDirections){const xx=x+dx,yy=y+dy;if(!clear(xx,yy))continue;const next=key(xx,yy),parent=previous.get(current);let turn=0;
        if(parent!==undefined){const px=parent%gridSize,py=Math.floor(parent/gridSize);if(x-px!==dx||y-py!==dy)turn=.12;}
        const candidate=cost.get(current)+1+turn;
        if(!cost.has(next)||candidate<cost.get(next)-1e-8){cost.set(next,candidate);previous.set(next,current);origin.set(next,origin.get(current));if(!open.includes(next))open.push(next);}
      }
    }
    if(reached===null){
      // A completely walled-off yard remains visibly attached to its own doorstep,
      // rather than cheating a road through buildings or hiding an inaccessible door.
      const p=exits[0];add(p.door,center(p.n));connections.push({id:b.id,doorway:p.door,cell:center(p.n),connected:false});continue;
    }
    const entrance=origin.get(reached),route=[reached];
    while(previous.has(route.at(-1)))route.push(previous.get(route.at(-1)));
    route.reverse();add(entrance.door,center(route[0]));
    for(let i=1;i<route.length;i++)add(center(route[i-1]),center(route[i]));
    for(const n of route)network.add(n);
    connections.push({id:b.id,doorway:entrance.door,cell:center(entrance.n),connected:networkRooted});
  }
  return{segments,connections,blocked,signature};
}
