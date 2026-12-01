import {BUILDINGS,borderGate,BORDER_WALL_COSTS,BORDER_WALL_SECONDS} from './game.js';

const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const lerp=(a,b,t)=>a+(b-a)*t;

/** Draw a tile-accurate, grounded preview without interpolating its position. */
export function drawPlacementPreview(world){
  if(world.placing==='wall'&&!world.movingId){drawBorderPreview(world);return;}
  if(!world.placing||world.pointer.x<0||world.pointer.y<0)return;
  const definition=BUILDINGS[world.placing];
  if(!definition)return;
  const cursor=world.unpoint(world.pointer.x,world.pointer.y);
  const size=definition.size,x=Math.floor(cursor.x-(size-1)/2),y=Math.floor(cursor.y-(size-1)/2);
  const valid=world.game.canPlace(world.placing,x,y,world.movingId);
  const bounds=world.game.villageSize?.()||16;
  const outside=x<0||y<0||x+size>bounds||y+size>bounds;
  const accent=valid?'#a9e4dc':'#f3b19e';
  const outline=valid?'#79bcb9':'#cc7f6b';
  const c=world.ctx,s=world.zoom;
  const center=world.point(x+size/2,y+size/2);
  world.ghost={x,y,type:world.placing};
  const occupied=(tx,ty)=>tx<0||ty<0||tx>=bounds||ty>=bounds||world.game.state.buildings.some(b=>b.id!==world.movingId&&tx>=b.x&&ty>=b.y&&tx<b.x+BUILDINGS[b.type].size&&ty<b.y+BUILDINGS[b.type].size);

  c.save();
  // Each cell describes its real collision state, including partially blocked lots.
  for(let dy=0;dy<size;dy++)for(let dx=0;dx<size;dx++){
    const blocked=occupied(x+dx,y+dy);
    world.footprint(x+dx+.035,y+dy+.035,.93,blocked?'rgba(157,62,49,.35)':'rgba(65,139,129,.21)',blocked?'rgba(245,164,143,.75)':'rgba(169,226,216,.52)',.8*s);
    if(blocked){
      const p=world.point(x+dx+.5,y+dy+.5),r=4*s;
      world.line(p.x-r,p.y-r*.5,p.x+r,p.y+r*.5,'#f5c4b5',1.5*s);
      world.line(p.x+r,p.y-r*.5,p.x-r,p.y+r*.5,'#f5c4b5',1.5*s);
    }
  }
  world.footprint(x+.07,y+.07,size-.14,'rgba(21,43,38,.10)');
  // Use exactly the placed building's ground anchor, full dimensions, and lighting.
  if(world.placing==='wall'&&world.drawWallSegment){c.save();c.globalAlpha=valid?.8:.42;world.drawWallSegment({id:'ghost',type:'wall',x,y,level:1},center);c.restore();}else world.sprite(world.placing,center.x,center.y,valid?.91:.47);
  const corners=[world.point(x,y),world.point(x+size,y),world.point(x+size,y+size),world.point(x,y+size)];
  c.lineJoin='round';c.lineCap='round';
  // Dark under-stroke keeps the precision brackets readable on bright foundations.
  for(const [width,color] of [[6,'rgba(13,37,43,.72)'],[2.7,accent]]){
    c.strokeStyle=color;c.lineWidth=width*s;
    for(let i=0;i<4;i++){
      const a=corners[i],prev=corners[(i+3)%4],next=corners[(i+1)%4];
      c.beginPath();c.moveTo(lerp(a.x,prev.x,.16),lerp(a.y,prev.y,.16));c.lineTo(a.x,a.y);c.lineTo(lerp(a.x,next.x,.16),lerp(a.y,next.y,.16));c.stroke();
    }
  }
  // A small dimension tab lives on the actual front edge of the plot.
  const front=corners[2],dimension=`${size} × ${size}`;
  world.rounded(front.x-24*s,front.y+6*s,48*s,18*s,4*s,'#213d48',outline);
  world.text(dimension,front.x,front.y+15*s,10*s,'#e3f1ef');

  const metrics=world.spriteMetrics(world.placing,center.x,center.y);
  const title=valid?`${world.movingId?'Move':'Place'} ${definition.name}`:outside?'Outside the village':'This lot is occupied';
  const detail=valid?(world.movingId?'Click to confirm this location':`${definition.time}s construction · Click to lay foundation`):'Choose a clear, highlighted patch of ground';
  const uiScale=clamp(s,.8,1.15),font=11*uiScale,small=9*uiScale;
  c.font=`800 ${font}px "Nunito Sans",system-ui,sans-serif`;
  const titleWidth=c.measureText(title).width;
  c.font=`700 ${small}px "Nunito Sans",system-ui,sans-serif`;
  const width=Math.min(world.w-24,Math.max(titleWidth+44*uiScale,c.measureText(detail).width+24*uiScale));
  const height=48*uiScale,left=clamp(center.x-width/2,12,world.w-width-12);
  let top=metrics.y-height-13*uiScale;
  if(top<98)top=front.y+31*s;
  top=clamp(top,12,world.h-height-115);
  world.rounded(left,top+3*uiScale,width,height,7*uiScale,'rgba(8,24,32,.45)');
  const gradient=c.createLinearGradient(0,top,0,top+height);gradient.addColorStop(0,'#456271');gradient.addColorStop(1,'#263f4e');
  world.rounded(left,top,width,height,7*uiScale,gradient,'#172e3d');
  world.line(left+9*uiScale,top+1.5*uiScale,left+width-9*uiScale,top+1.5*uiScale,'rgba(186,223,233,.42)',1);
  const titleY=top+15*uiScale;
  world.ellipse(left+14*uiScale,titleY,3.2*uiScale,3.2*uiScale,accent);
  world.text(title,left+25*uiScale,titleY,font,'#f0f7f7','left','800');
  world.text(detail,left+12*uiScale,top+33*uiScale,small,'#c4dbdf','left','700');
  c.restore();
}

// Hovering any village tile previews the whole border wall (and where its decorative gate would sit); click builds it.
function drawBorderPreview(world){
  if(world.pointer.x<0||world.pointer.y<0)return;
  const g=world.game,n=g.villageSize(),q=world.unpoint(world.pointer.x,world.pointer.y);
  if(q.x<0||q.y<0||q.x>=n||q.y>=n)return;
  const tx=Math.floor(q.x),ty=Math.floor(q.y),gate=borderGate(n,tx+.5,ty+.5),cost=BORDER_WALL_COSTS[0],s=world.zoom;
  const problem=g.state.buildings.some(b=>b.perimeter&&!b.demolishing)?'Your village is already walled':g.state.gold<cost?`You need ${cost} gold`:g.builderBusy()?'No free builder':null;
  const ghost={id:'ghost',type:'wall',level:1,perimeter:{gate}};
  world.drawBorderAll(ghost,true,!problem);
  world.footprint(tx+.04,ty+.04,.92,problem?'rgba(157,62,49,.3)':'rgba(65,139,129,.28)',problem?'rgba(245,164,143,.8)':'rgba(169,226,216,.7)',1*s);
  world.label(problem||`Border wall · ${cost} gold · ${BORDER_WALL_SECONDS}s`,world.pointer.x,world.pointer.y-34*s);
}
