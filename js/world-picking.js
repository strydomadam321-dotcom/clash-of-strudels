import {BUILDINGS} from './game.js';
import {buildingVisualLayers} from './building-visuals.js';
import {ImageAlphaCache} from './image-alpha.js';
const contains=(r,x,y)=>r&&x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h;
export function pickWorld(world,x,y){
 const battle=world.game.battle?.status==='active'?world.game.battle:null,buildings=battle?battle.buildings:world.game.state.buildings;
 if(!battle){const badges=[...world.badgeLayout().values()];for(let i=badges.length-1;i>=0;i--)if(contains(badges[i].alert,x,y)||contains(badges[i].resource,x,y))return badges[i].building;}
 world.imageAlpha??=new ImageAlphaCache();const entries=[];let order=0;
 for(const b of buildings){if(b.perimeter||b.demolishing||battle&&b.hp<=0)continue;entries.push({b,depth:battle?(b.x+b.y)*16:b.x+b.y+(BUILDINGS[b.type]?.size||2),order:order++,person:false});}
 if(battle)for(const list of [battle.defenders,battle.units,battle.civilians])for(const b of list||[])if(!b.dead&&b.hp>0&&b.state!=='sheltered')entries.push({b,depth:(b.x+b.y)*16,order:order++,person:true});
 entries.sort((a,b)=>a.depth-b.depth||a.order-b.order);
 // A real painted pixel beats empty ground. Rectangles alone never take input.
 for(let i=entries.length-1;i>=0;i--){const e=entries[i],layers=e.person?[world.personLayer?.(e.b)].filter(Boolean):e.b.type==='wall'?[]:buildingVisualLayers(world,e.b,!!battle);for(const layer of layers)if(world.imageAlpha.hit(layer,x,y)===true)return e.b;}
 const q=world.unpoint(x,y);
 for(let i=entries.length-1;i>=0;i--){const e=entries[i],b=e.b;if(e.person){const p=world.point(b.x*16,b.y*16),s=world.zoom*(world.base/35);if(((x-p.x)/(11*s))**2+((y-p.y)/(5*s))**2<=1)return b;continue;}const size=BUILDINGS[b.type]?.size||2,bx=battle?b.x*16-size/2:b.x,by=battle?b.y*16-size/2:b.y;if(q.x>=bx&&q.x<bx+size&&q.y>=by&&q.y<by+size)return b;}
 if(!battle){const ring=buildings.find(b=>b.perimeter&&!b.demolishing),n=world.game.villageSize?.()||16;if(ring&&((Math.abs(q.y)<.6||Math.abs(q.y-n)<.6)&&q.x>-.6&&q.x<n+.6||(Math.abs(q.x)<.6||Math.abs(q.x-n)<.6)&&q.y>-.6&&q.y<n+.6))return ring;}
 else if(battle.wall&&!battle.wall.dead){const w=battle.wall,{x0,x1,y0,y1}=w.rect,t=.6/16;if((Math.abs(q.y/16-y0)<t||Math.abs(q.y/16-y1)<t)&&q.x/16>x0-t&&q.x/16<x1+t||(Math.abs(q.x/16-x0)<t||Math.abs(q.x/16-x1)<t)&&q.y/16>y0-t&&q.y/16<y1+t)return w;}
 return null;
}
