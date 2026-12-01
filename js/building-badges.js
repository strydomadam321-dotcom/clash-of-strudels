import {BUILDINGS} from './game.js';
import {buildingVisualLayers} from './building-visuals.js';
export function layoutBuildingBadges(world){
 const s=world.zoom,entries=[];
 for(const b of world.game.state.buildings){if(b.perimeter||b.demolishing)continue;const alert=world.buildingAlert(b),capacity=(BUILDINGS[b.type]?.capacity||0)*Math.max(1,b.level||1),resource=!alert&&!b.ruined&&!b.queued&&!b.constructingUntil&&!b.upgradingUntil&&capacity>0&&(b.stored||0)>=capacity-1e-6;if(!alert&&!resource)continue;
  const p=world.buildingPoint(b),layers=buildingVisualLayers(world,b),tops=layers.filter(l=>l.alpha>.02).map(l=>{const bounds=world.imageAlpha?.bounds(l.image,l.frame);return l.y+(bounds?.y||0)*(l.frame?.h?l.height/l.frame.h:(l.scale||1));});
  const roof=b.ruined?p.y-18*s:tops.length?Math.min(...tops):world.spriteMetrics(b.type,p.x,p.y).y,bob=Math.sin((world.time||0)*1.8)*1.5*s,gap=8*s;
  const bottom=roof-gap-bob,ah=alert?26*s:0,rh=resource?34*s:0,w=Math.max(alert?23*s:0,resource?38*s:0),height=ah+rh+(alert&&resource?5*s:0);
  entries.push({b,alert,resource,x:p.x-w/2,y:bottom-height,w,h:height,ah,rh});
 }
 entries.sort((a,b)=>a.y-b.y||String(a.b.id).localeCompare(String(b.b.id)));
 const placed=[];for(const e of entries){let moved=true;while(moved){moved=false;for(const q of placed)if(e.x<q.x+q.w+5*s&&e.x+e.w+5*s>q.x&&e.y<q.y+q.h+5*s&&e.y+e.h+5*s>q.y){e.y=q.y-e.h-5*s;moved=true;}}placed.push(e);}
 return new Map(placed.map(e=>[e.b.id,{building:e.b,top:e.y,alert:e.alert?{x:world.buildingPoint(e.b).x-11.5*s,y:e.y+e.h-e.ah,w:23*s,h:26*s}:null,resource:e.resource?{x:world.buildingPoint(e.b).x-19*s,y:e.y,w:38*s,h:32*s}:null}]));
}
