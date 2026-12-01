import {BUILDINGS,WALL_TURRETS,wallCornerPositions} from './game.js';

// Combat positions use a 0..1 battlefield; the renderer uses sixteen tiles.
export function defenseRange(type,level=1){
 if(type==='wall'&&level>=5)return{outer:WALL_TURRETS.range*16,inner:0,corners:true};
 const d=BUILDINGS[type];
 return d?.damage&&d.range?{outer:d.range*16,inner:(d.minRange||0)*16}:null;
}
export function defenseRangeOrigins(world,b,battle=false){
 if(b.type==='wall'){
  if(battle&&b.rect)return wallCornerPositions(b).map(p=>({x:p.x*16,y:p.y*16}));
  if(b.perimeter){const n=world.villageSize();return[{x:0,y:0},{x:n,y:0},{x:n,y:n},{x:0,y:n}];}
  return[];
 }
 const size=BUILDINGS[b.type].size;return[{x:battle?b.x*16:b.x+size/2,y:battle?b.y*16:b.y+size/2}];
}
export function defenseRangePoints(world,b,battle=false,radius,origin){
 const {x:cx,y:cy}=origin||defenseRangeOrigins(world,b,battle)[0];
 return Array.from({length:96},(_,i)=>{const a=i*Math.PI*2/96;return world.point(cx+Math.cos(a)*radius,cy+Math.sin(a)*radius);});
}
export function drawDefenseRange(world,b,battle=false){
 const range=b&&defenseRange(b.type,b.level);if(!range||b.dead||b.ruined||b.demolishing||b.constructingUntil>Date.now())return false;
 const c=world.ctx,s=world.zoom;c.save();
 for(const origin of defenseRangeOrigins(world,b,battle)){
  world.poly(defenseRangePoints(world,b,battle,range.outer,origin),'rgba(130,197,217,.075)','rgba(170,223,235,.72)',1.6*s);
  if(range.inner>0){c.setLineDash([4*s,4*s]);world.poly(defenseRangePoints(world,b,battle,range.inner,origin),'rgba(32,55,66,.08)','rgba(214,182,131,.65)',1.2*s);}
 }
 c.restore();return true;
}
