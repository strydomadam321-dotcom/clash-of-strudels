import {collapsePose,rubbleOpacity,rubbleMaterial} from './destruction.js';
import {BUILDINGS} from './game.js';
export function buildingVisualLayers(world,b,battle=false){
 const p=world.buildingPoint(b,battle),size=BUILDINGS[b.type]?.size||2,m=world.spriteMetrics(b.type,p.x,p.y,b.level),extra=['cottage','builderhut'].includes(b.type),image=world.structureArt?.asset(b)?.image||(extra?(world.settlementGround||world.settlementAtlas):(world.groundTexture||world.atlas)),layers=[];
 const healthy=(alpha=1,dx=0,dy=0,clipTop)=>{if(alpha>.001)layers.push({...m,image,alpha,x:m.x+dx,y:m.y+dy,clipTop});};
 const art=(image,f,alpha=1,dx=0,dy=0)=>{if(!f||alpha<=.001)return;const scale=2*size*world.base*world.zoom*.94/f.groundWidth;layers.push({image,frame:f,scale,x:p.x-f.anchorX*scale+dx,y:p.y-f.anchorY*scale*(f.heightScale||1)+dy,width:f.w*scale,height:f.h*scale*(f.heightScale||1),alpha});};
 const ruin=b.ruined||battle&&b.hp<=0,r=world.destruction?.records.get(b),pose=collapsePose(r?.age??10),damaged=world.halfDamage?.asset(b),now=Date.now(),working=b.constructingUntil>now||b.upgradingUntil>now;
 if(ruin){if(r&&pose.oldAlpha>0){if(damaged)art(damaged.image,damaged.frame,pose.oldAlpha,pose.shake*world.zoom,pose.sink*world.zoom);else healthy(pose.oldAlpha,pose.shake*world.zoom,pose.sink*world.zoom);}art(world.destruction?.rubble,world.destruction?.rubbleFrames?.[rubbleMaterial(b)],pose.newAlpha*rubbleOpacity(r?.age??10));return layers;}
 const broken=b.type==='townhall'&&!working&&(battle?b.broken:world.game.health?.(b)<=100);
 if(broken&&world.destruction?.hallFrame){if(pose.oldAlpha>0){if(damaged)art(damaged.image,damaged.frame,pose.oldAlpha,pose.shake*world.zoom,pose.sink*world.zoom);else healthy(pose.oldAlpha,pose.shake*world.zoom,pose.sink*world.zoom);}const brokenArt=world.structureArt?.townHall?.brokenAsset();art(brokenArt?.image||world.destruction.hall,brokenArt?.frame||world.destruction.hallFrame,pose.newAlpha);return layers;}
 if(b.constructingUntil>now){const end=b.constructingUntil,start=b.constructingStartedAt||end-8000,progress=Math.max(0,Math.min(1,(now-start)/(end-start)));healthy(.14);healthy(1,0,0,m.y+m.height*(1-(.13+progress*.87)));return layers;}
 const ratio=battle?b.hp/b.maxHp:(world.game.health?.(b)??1)/(world.game.maxHealth?.(b)??1),record=world.halfDamage?.records.get(b),a=record?.value??(ratio>0&&ratio<=.5?1:0),opacity=world.movingId===b.id?.3:1,shake=record?.target&&record.age<.6?Math.sin(record.age*62)*(1-record.age/.6)*2.4*world.zoom:0;
 if(damaged&&a>0){healthy((1-a)*opacity,shake);art(damaged.image,damaged.frame,a*opacity,shake);}else healthy(opacity);return layers;
}
