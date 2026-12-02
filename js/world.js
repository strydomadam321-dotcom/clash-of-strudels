import {WallCornerArt} from './wall-corner-art.js';
import {StructureArt} from './structure-art.js';
import {pickWorld} from './world-picking.js';
import {ImageAlphaCache} from './image-alpha.js';
import {layoutBuildingBadges} from './building-badges.js';
import {buildingVisualLayers} from './building-visuals.js';
import {drawDefenseRange} from './defense-range.js';
import {WallArt} from './wall-art.js';
import {HalfDamageVisuals} from './half-damage.js';
import {DestructionVisuals,collapsePose} from './destruction.js';
import {buildRoadNetwork,roadLayoutSignature} from './roads.js';
import {prepareGroundTexture,drawGroundApron} from './ground-blend.js';
import {CombatSprites} from './combat-sprites.js';
import {CharacterSprites} from './characters.js';
import {drawPlacementPreview} from './placement-preview.js';
import {gateIndex,WALL_TIERS,wallCornerPositions} from './game.js';
const TYPES = ['townhall','goldmine','elixir','barracks','cannon','archertower','storage','wall'];

const SIZES = {townhall:3,goldmine:2,elixir:2,barracks:2,cannon:2,archertower:2,storage:2,wall:1,cottage:2,builderhut:2,archerlodge:2,gianthall:2};
// Phase 2 placeholder art: role homes reuse the Barracks frame; Archer Lodge keeps its natural materials, Giant Lodge retains a darker tint.
const ART_ALIAS={archerlodge:'barracks',gianthall:'barracks'},ROLE_FILTER={gianthall:'hue-rotate(-18deg) saturate(.9) brightness(.9)'};

const NAMES = {townhall:'Town Hall',goldmine:'Gold Mine',elixir:'Elixir Well',barracks:'Warrior Barracks',cannon:'Cannon',archertower:'Archer Tower',storage:'Treasury',wall:'Stone Wall',cottage:'Cottage',builderhut:'Builders’ Hut',archerlodge:'Archer Lodge',gianthall:'Giant Lodge'};

const hash=(x,y=1)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n);};

const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));

const mix=(a,b,t)=>a+(b-a)*t;

const TAU=Math.PI*2;



export class World {

  constructor(canvas,game,callbacks={}) {

    this.canvas=canvas;this.ctx=canvas.getContext('2d');this.game=game;this.callbacks=callbacks;

    this.zoom=1;this.targetZoom=1;this.pan={x:0,y:0};this.selected=null;this.placing=null;this.movingId=null;this.deployType='warrior';this.hover=null;

    this.pointer={x:-100,y:-100};this.time=0;this.dt=.016;this.particles=[];this.bursts=new Map();this.previousHP=new Map();this.unitMotion=new Map();this.ghost=null;this.targetFlashes=[];

    this.destruction=new DestructionVisuals();this.halfDamage=new HalfDamageVisuals();this.structureArt=new StructureArt();this.halfDamage.structureArt=this.structureArt;this.wallArt=new WallArt();this.wallCornerArt=new WallCornerArt();this.wallCornerShots=new WeakMap();this.imageAlpha=new ImageAlphaCache();this.personPaint=new Map();
    this.atlas=new Image();this.atlas.onload=()=>{this.prepareSpriteFrames();try{this.groundTexture=prepareGroundTexture(this.atlas,this.spriteFrames);}catch{}this.atlasReady=true;};this.atlas.src='./assets/buildings.png';

    this.settlementAtlas=new Image();this.settlementAtlas.onload=()=>{this.prepareSettlementFrames();this.settlementAtlasReady=true;};this.settlementAtlas.src='./assets/settlement-buildings.png';
    this.pathTexture=new Image();this.pathTexture.onload=()=>{this.pathPattern=this.ctx.createPattern(this.pathTexture,'repeat');this.pathPattern?.setTransform(new DOMMatrix().scale(1/400));};this.pathTexture.src='./assets/village-path.png';
    this.resourceIcons=new Image();this.resourceIcons.onload=()=>this.prepareResourceIcons();this.resourceIcons.src='./assets/resource-icons.png';
    this.environment=new Image();this.environment.onload=()=>{this.environmentReady=true;this.prepareEnvironment();};this.environment.src='./assets/environment.png';

    this.trees=Array.from({length:200},(_,i)=>({x:-10+hash(i,2)*36,y:-10+hash(i,9)*36,size:.75+hash(i,7)*.65})).filter(t=>t.x<-.8||t.y<-.8||t.x>16.8||t.y>16.8);

    this.boulders=Array.from({length:17},(_,i)=>({x:-2.3+hash(i,118)*20.6,y:-2.3+hash(i,119)*20.6,size:.65+hash(i,120)*.55})).filter(t=>t.x<.1||t.y<.1||t.x>15.8||t.y>15.8);

    this.combatSprites=new CombatSprites();this.characters=new CharacterSprites();this.walkers=[];this.gridSignature=null;this.rebuildGrid();this.seedWalkers();

    this.unsubscribe=game.onEvent?.(e=>this.onEvent(e));

    this.resizeObserver=new ResizeObserver(()=>this.resize());this.resizeObserver.observe(canvas);

    this.bind();this.bindKeyboard();this.resize();this.loop=this.loop.bind(this);requestAnimationFrame(this.loop);

  }

  resize(){const r=this.canvas.getBoundingClientRect();this.w=r.width;this.h=r.height;this.dpr=Math.min(window.devicePixelRatio||1,2);this.canvas.width=this.w*this.dpr;this.canvas.height=this.h*this.dpr;this.base=Math.min(46,Math.max(21,(this.w-280)/23),Math.max(28,(this.h-140)/10));}

  center(){this.pan={x:0,y:0};this.targetZoom=this.zoom=1;}

  enterBattle(){this.destruction?.reset();this.halfDamage?.reset();this.wallArt?.reset();this.personPaint?.clear();this.combatSprites.motion.clear();this.pan={x:0,y:0};this.zoom=.75;this.targetZoom=this.game.battle?.field>1?Math.max(.6,1/this.game.battle.field):1;this.sceneTransition='enter';this.sceneProgress=0;this.sceneStartedAt=this.time;this.hover=null;this.previousHP.clear();this.unitMotion.clear();this.targetFlashes=[];}

  returnVillage(){this.personPaint?.clear();this.destruction?.reset();this.halfDamage?.reset();this.wallArt?.reset();this.pan={x:0,y:0};this.zoom=.85;this.targetZoom=1;this.sceneTransition='return';this.sceneProgress=0;this.sceneStartedAt=this.time;this.hover=null;this.targetFlashes=[];}

  zoomBy(delta){this.targetZoom=clamp(this.targetZoom+delta,.60,1.8);}

  villageSize(){return this.game.villageSize?.()||16;}
  sceneSize(){const b=this.game.battle;return b?.status==='active'?16*(b.field||1):this.villageSize();}

  point(x,y){const tw=this.base*this.zoom;return{x:this.w*.5+(x-y)*tw+this.pan.x,y:this.h*.43+(x+y-this.sceneSize())*tw*.5+this.pan.y};}

  unpoint(x,y){const tw=this.base*this.zoom,xx=(x-this.w*.5-this.pan.x)/tw,yy=(y-this.h*.43-this.pan.y)/(tw*.5)+this.sceneSize();return{x:(xx+yy)/2,y:(yy-xx)/2};}

  buildingPoint(b,battle=false){const half=(SIZES[b.type]||2)/2;return this.point(battle?b.x*16:b.x+half,battle?b.y*16:b.y+half);}

  screenPointForBuilding(id){const b=this.game.state.buildings.find(b=>b.id===id);if(!b)return null;const p=this.buildingPoint(b),m=this.spriteMetrics(b.type,p.x,p.y,b.level);return{x:m.x+m.width/2,y:m.y+m.height/2,width:m.width,height:m.height};}

  allowed(data){return this.inputGuard?.(data)!==false&&this.callbacks.inputGuard?.(data)!==false;}

  bind(){const c=this.canvas;

    c.addEventListener('contextmenu',e=>e.preventDefault());
    c.addEventListener('pointerdown',e=>{if(e.button>0){e.preventDefault();return;}const r=c.getBoundingClientRect();this.down={x:e.clientX-r.left,y:e.clientY-r.top,pan:{...this.pan}};this.pointer={x:this.down.x,y:this.down.y};c.setPointerCapture(e.pointerId);
});

    c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();this.pointer={x:e.clientX-r.left,y:e.clientY-r.top};if(this.painting){const cell=this.wallCellAt(this.pointer.x,this.pointer.y);this.painting.end=cell;this.painting.cells=this.wallLine(this.painting.start,cell);}else if(this.down&&!this.painting&&Math.hypot(this.pointer.x-this.down.x,this.pointer.y-this.down.y)>5){this.dragging=true;this.pan.x=this.down.pan.x+this.pointer.x-this.down.x;this.pan.y=this.down.pan.y+this.pointer.y-this.down.y;}this.hover=this.hit(this.pointer.x,this.pointer.y);c.style.cursor=this.dragging?'grabbing':this.placing?'crosshair':this.hover?'pointer':'grab';});

    c.addEventListener('pointerup',e=>{if(e.button>0){e.preventDefault();this.down=null;this.dragging=false;return;}if(this.cancelPaint){this.cancelPaint=false;this.down=null;this.dragging=false;return;}if(this.painting){const p=this.painting;this.painting=null;this.down=null;this.dragging=false;this.ghostCells=null;this.callbacks.onPaintWalls?.(p.cells.filter(cell=>this.allowed({action:'place',type:'wall',x:cell.x,y:cell.y})));return;}if(!this.dragging){const r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,p=this.unpoint(x,y);this.pointer={x,y};if(this.game.battle?.status==='active'){const b=this.hit(x,y);this.hover=b;if(b&&this.allowed({action:'inspect',building:b})){this.selected=b.id;this.callbacks.onSelect?.(b);}else if(!b){this.selected=null;const data={action:'deploy',type:this.deployType,x:p.x/16,y:p.y/16};if(this.allowed(data))this.callbacks.onDeploy?.(data.type,data.x,data.y);}}else if(this.placing){const size=SIZES[this.placing]||2,data={action:'place',type:this.placing,x:Math.floor(p.x-(size-1)/2),y:Math.floor(p.y-(size-1)/2)};if(this.allowed(data))this.callbacks.onPlace?.(data.type,data.x,data.y);}else{const b=this.hit(x,y);this.hover=b;if(this.allowed({action:'select',building:b})){this.selected=b?.id||null;this.callbacks.onSelect?.(b||null);}}}this.down=null;this.dragging=false;});

    c.addEventListener('pointercancel',()=>{this.painting=null;this.ghostCells=null;this.down=null;this.dragging=false;});c.addEventListener('wheel',e=>{e.preventDefault();this.zoomBy(e.deltaY<0?.07:-.07);},{passive:false});c.addEventListener('pointerleave',()=>{this.hover=null;this.pointer={x:-100,y:-100};});

  }

  keyboardBlocked(){return document.body?.classList?.contains('booting')||document.hidden||!!document.querySelector('#modal-root [role="dialog"],#modal-root .guide-backdrop')||!!document.activeElement?.closest('input,textarea,select,[contenteditable="true"],[role="textbox"]');}
  bindKeyboard(){this.cameraKeys=new Set();
    window.addEventListener('keydown',e=>{const key=e.key.toLowerCase();if(!['w','a','s','d'].includes(key)||e.ctrlKey||e.metaKey||e.altKey||this.keyboardBlocked())return;e.preventDefault();this.cameraKeys.add(key);});
    window.addEventListener('keyup',e=>this.cameraKeys.delete(e.key.toLowerCase()));
    window.addEventListener('blur',()=>this.cameraKeys.clear());
    document.addEventListener('visibilitychange',()=>this.cameraKeys.clear());
  }
  moveCamera(dt){const keys=this.cameraKeys;if(!keys?.size)return;if(this.keyboardBlocked()){keys.clear();return;}if(this.down||this.painting)return;
    const x=Number(keys.has('a'))-Number(keys.has('d')),y=Number(keys.has('w'))-Number(keys.has('s')),length=Math.hypot(x,y);if(!length)return;
    const speed=420*dt/length;this.pan.x+=x*speed;this.pan.y+=y*speed;this.hover=null;
  }

  wallStyle(tier){return [{top:'#c9a56b',r:'#9a7243',l:'#74532f',h:.62,t:.11},{top:'#d8d3c2',r:'#aca795',l:'#8a8573',h:.8,t:.14},{top:'#aeb8c0',r:'#76828d',l:'#58636d',h:1,t:.17,band:'#2c353d'},{top:'#939ca4',r:'#586470',l:'#3f4953',h:1,t:.17,band:'#2c353d',spikes:true}][Math.max(1,Math.min(4,tier||1))-1];}
  // The border wall is one building drawn as many short pieces (a rail plus its end post) that each sort by depth with trees and buildings,
  // so the wall passes behind things in front of it and in front of things behind it. Every piece gets a contact shadow, a footing and grass at its base.
  borderContext(b,ghost=false,valid=true){
    const g=this.game,tw=this.base*this.zoom,n=g.villageSize(),tier=Math.max(1,Math.min(WALL_TIERS.length,b.level||1)),style=this.wallStyle(tier),now=Date.now();
    const constructing=b.constructingUntil>now,upgrading=b.upgradingUntil>now,ruined=!!b.ruined;
    let progress=1;if(constructing||upgrading){const end=constructing?b.constructingUntil:b.upgradingUntil,start=(constructing?b.constructingStartedAt:b.upgradingStartedAt)||end-12000;progress=clamp((now-start)/(end-start),0,1);}
    const gate=b.perimeter.gate,col=ruined?{top:'#8d867a',r:'#6d675c',l:'#57524a'}:style;
    return{g,tw,n,tier,style,constructing,upgrading,ruined,progress,gate,col,at:gateIndex(n,gate),side:gate.side,t:style.t*.85,
      h:tw*style.h*(ruined?.16:constructing?.15+.85*progress:1),brass:{top:'#d3a748',r:'#9d7a2e',l:'#7a5c22'},footing:{top:'#a39d8c',r:'#7d7869',l:'#5f5b50'},
      spiked:style.spikes&&!ruined&&!constructing,health:ghost?1:g.health(b)/g.maxHealth(b),alpha:ghost?(valid?.58:.28):constructing?.88:ruined?.72:1,ghost};
  }
  borderPieces(b){const n=this.game.villageSize(),out=[];for(let i=0;i<n;i++)out.push({sd:'north',i,depth:i+1},{sd:'west',i,depth:i+1},{sd:'south',i,depth:i+1+n},{sd:'east',i,depth:i+1+n});return out.sort((a,b)=>a.depth-b.depth);}
  drawBorderPiece(b,pc,cx=this.borderContext(b)){
    if(this.wallArt?.village(this,b,pc,cx))return;
    const {n,t,h,col,side,at,style,spiked,alpha,tw,gate,footing,brass}=cx,s=this.zoom,c=this.ctx,{sd,i}=pc,horizontal=sd==='north'||sd==='south',fixed=sd==='north'||sd==='west'?0:n;
    const pt=(k,o=0)=>horizontal?this.point(k,fixed+o):this.point(fixed+o,k);
    c.save();c.globalAlpha=alpha;
    const gateRail=sd===side&&(i===at-1||i===at);
    const shadow=(k0,k1,o0,o1,a=.3)=>{const P=(k,o)=>horizontal?this.point(k,fixed+o):this.point(fixed+o,k);this.poly([P(k0,o0),P(k1,o0),P(k1,o1),P(k0,o1)],`rgba(26,34,20,${a})`);};
    const post=(k,gatePost)=>{const x=horizontal?k:fixed,y=horizontal?fixed:k,w=gatePost?2:1.5,ph=h*(gatePost?1.5:1.15);
      this.ellipse(this.point(x,y).x+3*s,this.point(x,y).y+2*s,t*tw*(gatePost?4.2:3.4),t*tw*(gatePost?2.1:1.7),'rgba(26,34,20,.32)');
      this.prism(x-t*(w+.5),y-t*(w+.5),x+t*(w+.5),y+t*(w+.5),Math.max(2,tw*.06),footing);
      this.prism(x-t*w,y-t*w,x+t*w,y+t*w,ph,col,tw*.06,col.band);
      if(spiked&&!gatePost){const q=this.point(x,y),top=q.y-ph-tw*.06;this.poly([{x:q.x-2.4*s,y:top+1*s},{x:q.x+2.4*s,y:top+1*s},{x:q.x,y:top-7*s}],'#cdd3d8','#2b241a',.8);}};
    if(i===0&&horizontal)post(0,false);
    if(!gateRail){
      shadow(i,i+1,-t-.04,t+.3);
      const key=hash(i*3+sd.length*17,n),broken=!cx.ruined&&!cx.ghost&&cx.health<.6&&key<(.6-cx.health)*1.6,rh=broken?h*.38:h;
      this.prism(horizontal?i:fixed-t,horizontal?fixed-t:i,horizontal?i+1:fixed+t,horizontal?fixed+t:i+1,rh,col,0,col.band);
      if(broken){const q=pt(i+.5,0);for(let k=0;k<5;k++)this.rounded(q.x+(hash(k,i)-.5)*tw*.8-2*s,q.y+(hash(i,k)-.5)*tw*.18,(4+hash(k,3)*4)*s,3*s,1,'#8d867a','#4a4434');}
      // plank seams (timber) or stone courses (the rest) on the long visible face, and grass tufts at the base
      const face=t,lines=tier=>tier===1?[.25,.5,.75]:[.2,.4,.6,.8];
      c.strokeStyle=cx.tier===1?'rgba(48,30,14,.38)':'rgba(30,34,38,.28)';c.lineWidth=Math.max(.7,s*.9);
      for(const f of lines(cx.tier)){const q=pt(i+f,face);c.beginPath();c.moveTo(q.x,q.y);c.lineTo(q.x,q.y-rh);c.stroke();}
      if(cx.tier>1){for(const f of [.5]){const a=pt(i,face),b2=pt(i+1,face);c.beginPath();c.moveTo(a.x,a.y-rh*f);c.lineTo(b2.x,b2.y-rh*f);c.stroke();}}
      if(!broken&&!cx.ruined&&!cx.ghost&&cx.health<.85&&hash(i,n+7)<(.85-cx.health)*1.3){c.strokeStyle='rgba(20,14,10,.72)';c.lineWidth=Math.max(1,1.4*s);const q=pt(i+.2+hash(i,5)*.5,face);c.beginPath();c.moveTo(q.x,q.y-rh*.95);c.lineTo(q.x+3*s,q.y-rh*.65);c.lineTo(q.x-2*s,q.y-rh*.4);c.lineTo(q.x+2*s,q.y-rh*.1);c.stroke();}
      c.strokeStyle='#6f9648';c.lineWidth=Math.max(1,s*1.2);c.lineCap='round';
      for(let k=0;k<4;k++){const f=.1+hash(i*7+k,sd.length*13+n)*.8,o=face+.02+hash(k,i+3)*.12,q=pt(i+f,o),ht=(3+hash(i,k)*4)*s;c.beginPath();c.moveTo(q.x,q.y+1*s);c.lineTo(q.x-1.5*s,q.y-ht);c.moveTo(q.x,q.y+1*s);c.lineTo(q.x+1.5*s,q.y-ht*.8);c.stroke();}
    }
    const endK=i+1,gateMid=sd===side&&endK===at;
    if(!gateMid&&(horizontal||endK<n))post(endK,sd===side&&(endK===at-1||endK===at+1));
    if(sd===side&&i===at){const lo=at-1,hi=at+1;shadow(lo,hi,-.12,.4,.22);
      if(!cx.ruined){if(horizontal)this.prism(lo,fixed-.06,hi,fixed+.06,h*1.4,col,0,style.band);else this.prism(fixed-.06,lo,fixed+.06,hi,h*1.4,col,0,style.band);}if(horizontal)this.prism(lo,fixed-.11,hi,fixed+.11,h*.28,brass,h*1.5);else this.prism(fixed-.11,lo,fixed+.11,hi,h*.28,brass,h*1.5);}
    c.restore();
  }
  drawBorderHud(b){
    const cx=this.borderContext(b),{n,side,at,h,constructing,upgrading,progress,ruined,health}=cx,g=this.game,s=this.zoom,gx=side==='west'?0:side==='east'?n:at,gy=side==='north'?0:side==='south'?n:at,q=this.point(gx,gy);
    if(constructing||upgrading){const w=44*s,y=(this.wallArt?.gateTop(this,cx.tier,q)??q.y-h*1.6)-16*s;this.rounded(q.x-w/2,y,w,6*s,2*s,'#2a2420','#6b5a48');this.rounded(q.x-w/2+1,y+1,(w-2)*progress,4*s,1*s,'#e0b45a');}
    else if(!ruined&&(health<1||this.hover?.id===b.id||this.selected===b.id))this.drawHealthBar(q.x,(this.wallArt?.gateTop(this,cx.tier,q)??q.y-h*1.6)-16*s,health);
    if(this.hover?.id===b.id&&!this.placing)this.label(`${this.buildingName(b)} · ${Math.round(g.health(b)).toLocaleString()} / ${g.maxHealth(b).toLocaleString()} HP`,q.x,q.y+26*s);
  }
  drawBorderAll(b,ghost=false,valid=true){const cx=this.borderContext(b,ghost,valid);for(const pc of this.borderPieces(b))this.drawBorderPiece(b,pc,cx);}
  // Enemy camp wall (battle only): one object around the camp core, drawn as depth-sorted rail pieces like the player's border, with a decorative closed gate.
  campWallPieces(w){const X0=w.rect.x0*16,X1=w.rect.x1*16,Y0=w.rect.y0*16,Y1=w.rect.y1*16,out=[],gx=(X0+X1)/2;
    const seg=(sd,a,b,fixed)=>{for(let k=a;k<b-1e-6;k+=1){const e=Math.min(b,k+1);out.push({sd,k0:k,k1:e,fixed,depth:e+fixed,first:k===a,last:e>=b-1e-6,a,b});}};
    seg('north',X0,X1,Y0);seg('south',X0,gx-1,Y1);seg('south',gx+1,X1,Y1);seg('west',Y0,Y1,X0);seg('east',Y0,Y1,X1);
    out.push({sd:'gate',k0:gx-1,k1:gx+1,fixed:Y1,depth:gx+1+Y1});return out.sort((a,b)=>a.depth-b.depth);}
  drawCampWallPiece(w,pc){
    if(this.wallArt?.camp(this,w,pc))return;
    const s=this.zoom,tw=this.base*this.zoom,c=this.ctx,dead=!!w.dead,style=this.wallStyle(w.level),t=style.t*.85,ratio=w.hp/w.maxHp,col=dead?{top:'#8d867a',r:'#6d675c',l:'#57524a'}:style,brass={top:'#d3a748',r:'#9d7a2e',l:'#7a5c22'},footing={top:'#a39d8c',r:'#7d7869',l:'#5f5b50'};
    const gx=(w.rect.x0+w.rect.x1)*8,h=tw*style.h*(dead?.16:1),horizontal=pc.sd==='north'||pc.sd==='south'||pc.sd==='gate';
    const post=(x,y,gatePost)=>{const ph=h*(gatePost?1.5:1.15),wide=gatePost?2:1.5;const q=this.point(x,y);this.ellipse(q.x+3*s,q.y+2*s,t*tw*(gatePost?4.2:3.4),t*tw*(gatePost?2.1:1.7),'rgba(26,34,20,.32)');this.prism(x-t*(wide+.5),y-t*(wide+.5),x+t*(wide+.5),y+t*(wide+.5),Math.max(2,tw*.06),footing);this.prism(x-t*wide,y-t*wide,x+t*wide,y+t*wide,ph,col,tw*.06,col.band);};
    c.save();c.globalAlpha=dead?.75:1;
    if(pc.sd==='gate'){if(!dead){this.poly([this.point(pc.k0,pc.fixed-.1),this.point(pc.k1,pc.fixed-.1),this.point(pc.k1,pc.fixed+.4),this.point(pc.k0,pc.fixed+.4)],'rgba(26,34,20,.22)');post(pc.k0,pc.fixed,true);post(pc.k1,pc.fixed,true);this.prism(pc.k0,pc.fixed-.06,pc.k1,pc.fixed+.06,h*1.4,col,0,col.band);this.prism(pc.k0,pc.fixed-.11,pc.k1,pc.fixed+.11,h*.28,brass,h*1.5);}c.restore();return;}
    const gateSkip=pc.sd==='south'&&pc.k0>=gx-1-1e-6&&pc.k1<=gx+1+1e-6;
    const P=(k,o=0)=>horizontal?this.point(k,pc.fixed+o):this.point(pc.fixed+o,k);
    if(!gateSkip){
      const key=hash(Math.round(pc.k0*7)+pc.sd.length*13,Math.round(pc.fixed*5)),broken=!dead&&ratio<.6&&key<(.6-ratio)*1.6,rh=broken?h*.38:h;
      this.poly([P(pc.k0,-t-.04),P(pc.k1,-t-.04),P(pc.k1,t+.3),P(pc.k0,t+.3)],'rgba(26,34,20,.3)');
      this.prism(horizontal?pc.k0:pc.fixed-t,horizontal?pc.fixed-t:pc.k0,horizontal?pc.k1:pc.fixed+t,horizontal?pc.fixed+t:pc.k1,rh,col,0,col.band);
      if(broken){const q=P((pc.k0+pc.k1)/2,0);for(let k=0;k<5;k++)this.rounded(q.x+(hash(k,pc.k0)-.5)*tw*.8-2*s,q.y+(hash(pc.k0,k)-.5)*tw*.18,(4+hash(k,3)*4)*s,3*s,1,'#8d867a','#4a4434');}
      else if(!dead&&ratio<.85&&hash(Math.round(pc.k0*3),7)<(.85-ratio)*1.3){c.strokeStyle='rgba(20,14,10,.72)';c.lineWidth=Math.max(1,1.4*s);const q=P(pc.k0+.3,t);c.beginPath();c.moveTo(q.x,q.y-rh*.95);c.lineTo(q.x+3*s,q.y-rh*.65);c.lineTo(q.x-2*s,q.y-rh*.4);c.stroke();}
    }
    const ex=horizontal?pc.k1:pc.fixed,ey=horizontal?pc.fixed:pc.k1;
    if(pc.first&&horizontal)post(pc.k0,pc.fixed,false);
    const nearGate=pc.sd==='south'&&Math.abs(pc.k1-(gx-1))<1e-6||pc.sd==='south'&&Math.abs(pc.k1-(gx+1))<1e-6;
    if(!(pc.sd==='south'&&Math.abs(pc.k1-gx)<1e-6)&&(horizontal||!pc.last)&&!(pc.sd==='south'&&pc.k1>gx-1+1e-6&&pc.k1<gx+1-1e-6))post(ex,ey,nearGate);
    c.restore();
  }
  wallCorners(w,battle=false){if((w.level||1)<5)return[];const n=this.villageSize(),points=battle?wallCornerPositions(w).map(p=>({x:p.x*16,y:p.y*16})):[{x:0,y:0},{x:n,y:0},{x:n,y:n},{x:0,y:n}];return points.map((p,index)=>({...p,index,depth:p.x+p.y+.01}));}
  drawWallCorner(w,corner,battle=false){const p=this.point(corner.x,corner.y),layers=this.wallArt?.layers(this,w,corner.index*(battle?16:this.villageSize()))||[],total=layers.reduce((n,v)=>n+v[1],0);if(!total)return;let sink=0,opacity=0,half=0;for(const[row,a]of layers){const fade=row>=6?.2:row===5?.55:row===4?.85:1;opacity+=a*fade;if(row>=2)half+=a*fade;if(row>=4)sink+=a*(row>=6?26:row===5?14:4);}
    const shot=this.wallCornerShots?.get(w)?.[corner.index],defaultHeading=[-Math.PI*3/4,-Math.PI/4,Math.PI/4,Math.PI*3/4][corner.index],now=Date.now(),end=w.constructingUntil||0,start=w.constructingStartedAt||end-12000,progress=end>now?.15+.85*clamp((now-start)/(end-start),0,1):1;
    this.wallCornerArt?.paint(this,w,p,{tile:corner,ratio:this.wallArt.ratio(this,w),halfAlpha:opacity?half/opacity:0,alpha:opacity,sink,height:progress,firing:shot?this.time-shot.at:Infinity,heading:shot?.heading??defaultHeading});}
  drawCampWallHud(w){if(w.dead||w.hp>=w.maxHp)return;const s=this.zoom,q=this.point((w.rect.x0+w.rect.x1)*8,w.rect.y1*16);this.drawHealthBar(q.x,(this.wallArt?.gateTop(this,w.level,q)??q.y-this.base*this.zoom*1.9)-10*s,w.hp/w.maxHp);}
  wallCellAt(x,y){const p=this.unpoint(x,y);return{x:Math.floor(p.x),y:Math.floor(p.y)};}
  // One straight line of cells from a toward b along the dominant axis (inclusive). Dragging back shortens it; it never bends.
  wallLine(a,b){const dx=b.x-a.x,dy=b.y-a.y,out=[];if(Math.abs(dx)>=Math.abs(dy)){const n=Math.min(Math.abs(dx),59),s=Math.sign(dx)||1;for(let i=0;i<=n;i++)out.push({x:a.x+i*s,y:a.y});}else{const n=Math.min(Math.abs(dy),59),s=Math.sign(dy);for(let i=0;i<=n;i++)out.push({x:a.x,y:a.y+i*s});}return out;}
  hit(x,y){return pickWorld(this,x,y);}

  rememberPerson(u,image,frame,x,y,scaleX,scaleY,face=1){this.personPaint??=new Map();this.personPaint.set(u.pickId??u.id,{image,frame,x:x+(face<0?frame.anchor-frame.x-frame.w:frame.x-frame.anchor)*scaleX,y:y+(frame.y-frame.ground)*scaleY,width:frame.w*scaleX,height:frame.h*scaleY,alpha:1,flip:face<0,ground:{x,y},worldScale:this.zoom*this.base/35});}
  personLayer(u){const r=this.personPaint?.get(u.id);if(!r)return null;const p=this.point(u.x*16,u.y*16),k=(this.zoom*this.base/35)/r.worldScale;return{...r,x:p.x+(r.x-r.ground.x)*k,y:p.y+(r.y-r.ground.y)*k,width:r.width*k,height:r.height*k};}


  loop(t){this.raf=requestAnimationFrame(this.loop);this.dt=clamp((t-(this.lastTime||t))/1000,0,.05);this.lastTime=t;this.time=t/1000;this.zoom=mix(this.zoom,this.targetZoom,1-Math.exp(-this.dt*12));
    // A frame that fails is dropped: the next one is already asked for. A half-finished drawing state is cleared.
    try{this.update();this.draw();this.onFrame?.();}catch(error){this.ctx.reset?.();this.reportError(error);}}
  reportError(error){const text=String(error?.message||error);if(this.lastError===text)return;this.lastError=text;console.error(error);this.onError?.(error);}

  destroy(){cancelAnimationFrame(this.raf);this.resizeObserver.disconnect();this.unsubscribe?.();}

  onEvent(e){this.wallArt?.event(this,e);if(e.type==='attack'&&Number.isInteger(e.source?.cornerIndex)&&this.game.battle?.wall){const w=this.game.battle.wall;let shots=this.wallCornerShots.get(w);if(!shots)this.wallCornerShots.set(w,shots=[]);shots[e.source.cornerIndex]={at:this.time,heading:Math.atan2(e.target.y-e.source.y,e.target.x-e.source.x)};}const b=e.building;const target=b||e.target;if(target&&this.halfDamage&&(b||this.game.battle?.buildings.includes(target))){const battle=!!this.game.battle?.buildings.includes(target),ratio=battle?target.hp/target.maxHp:(this.game.health?.(target)||0)/(this.game.maxHealth?.(target)||1),state=this.halfDamage.observe(target,ratio,['attack','damaged','repaired'].includes(e.type));if(state.entered&&!target.ruined){const size=SIZES[target.type]||2;this.emit(battle?target.x*16:target.x+size/2,battle?target.y*16:target.y+size/2,7,'dust');}}if(b){const battle=!!this.game.battle?.buildings.includes(b);if(['destroy','destroyed','objective'].includes(e.type)||e.type==='damaged'&&e.objective)this.destruction?.start(b,battle,e.type==='objective'||!!e.objective);if(['repaired','rebuilt','constructed'].includes(e.type))this.destruction?.clear(b);}if(b&&['build','constructed','constructionComplete','upgrade','move','gate','destroyed','demolished','rebuilt','rebuildStart','repaired'].includes(e.type)){this.rebuildGrid(true);const half=(SIZES[b.type]||2)/2;this.emit(b.x+half,b.y+half,e.type==='build'?18:35,e.type==='build'?'dust':'celebrate');this.bursts.set(b.id,this.time); }if(e.type==='attack'&&e.source){if(e.target)this.targetFlashes.push({x:e.source.x,y:e.source.y,tx:e.target.x,ty:e.target.y,life:.20,max:.20,enemy:e.faction==='enemy'||e.source.faction==='enemy'||!!this.game.battle?.buildings.some(b=>b.id===e.source.id)||!!this.game.battle?.defenders?.some(d=>d.id===e.source.id)});this.emit(e.source.x*16,e.source.y*16,e.kind==='cannon'?6:2,e.kind==='cannon'?'spark':'dust');}if(e.type==='defenderKilled'&&e.defender)this.emit(e.defender.x*16,e.defender.y*16,12,'dust');if(e.type==='collect'&&b)this.emit(b.x+1,b.y+1,12,b.type==='goldmine'?'gold':'elixir');}

  emit(x,y,count,kind='dust'){for(let i=0;i<count;i++){const a=hash(i+this.time,2)*TAU,v=(12+hash(i,this.time)*32);this.particles.push({x,y,ox:0,oy:0,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,life:.55+hash(i,18)*.7,max:1.25,size:2+hash(i,55)*4,kind});}}

  update(){this.moveCamera(this.dt);this.destruction?.update(this.dt);this.halfDamage?.update(this.dt);if(this.sceneTransition){this.sceneProgress=clamp((this.time-this.sceneStartedAt)/1.1,0,1);if(this.sceneProgress===1)this.sceneTransition=null;}this.targetFlashes=this.targetFlashes.filter(f=>(f.life-=this.dt)>0);this.rebuildGrid();if(!this.game.battle)this.updateWalkers(this.dt);for(const p of this.particles){p.life-=this.dt;p.ox+=p.vx*this.dt;p.oy+=p.vy*this.dt;p.vy+=p.kind==='celebrate'?35:15;}this.particles=this.particles.filter(p=>p.life>0);if(this.game.battle?.status==='active'){for(const b of [...this.game.battle.buildings,...(this.game.battle.defenders||[])]){const prev=this.previousHP.get(b.id);if(prev!==undefined&&b.hp<prev){if(b.hp>0)this.emit(b.x*16,b.y*16,4,'spark');this.bursts.set(b.id,this.time);}this.previousHP.set(b.id,b.hp);}}else this.previousHP.clear();}

  rebuildGrid(force=false){
    const n=this.villageSize(),sig=n+';'+this.game.state.buildings.map(b=>`${b.id},${b.x},${b.y}`).join('|');
    if(!force&&sig===this.gridSignature)return;this.gridSignature=sig;this.blocked=new Set();
    for(const b of this.game.state.buildings){if(b.perimeter||b.type==='wall'&&(b.gate||b.ruined))continue;const z=SIZES[b.type]||2;for(let y=b.y;y<b.y+z;y++)for(let x=b.x;x<b.x+z;x++)this.blocked.add(y*n+x);}
    this.free=[];for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++)if(!this.blocked.has(y*n+x))this.free.push({x:x+.5,y:y+.5});
    for(const w of this.walkers||[])w.path=[];
  }
  cellFree(x,y,radius=.22){const n=this.villageSize();if(x-radius<.08||y-radius<.08||x+radius>n-.08||y+radius>n-.08)return false;const minX=Math.floor(x-radius),maxX=Math.floor(x+radius),minY=Math.floor(y-radius),maxY=Math.floor(y+radius);for(let yy=minY;yy<=maxY;yy++)for(let xx=minX;xx<=maxX;xx++){if(!this.blocked.has(yy*n+xx))continue;const cx=clamp(x,xx,xx+1),cy=clamp(y,yy,yy+1);if(Math.hypot(x-cx,y-cy)<radius+.00001)return false;}return true;}
  seedWalkers(){this.syncCitizens();}
  syncCitizens(){
    const model=this.game.state.citizens;
    if(!Array.isArray(model)&&this.walkers.length)return;
    const people=Array.isArray(model)?model:Array.from({length:6},(_,i)=>({id:'arrival-'+i,job:null}));
    const byId=new Map(this.walkers.map(w=>[w.citizenId,w]));const next=[];
    for(let i=0;i<people.length;i++){
      const citizen=people[i];let w=byId.get(citizen.id);
      if(!w){const choices=this.free.filter(p=>this.cellFree(p.x,p.y)&&!next.some(o=>Math.hypot(o.x-p.x,o.y-p.y)<.85));const p=choices[Math.floor(hash(i,38)*choices.length)];if(!p)continue;w={id:i,citizenId:citizen.id,x:p.x,y:p.y,vx:0,vy:0,phase:i*1.8,travel:0,wait:.4+hash(i,31)*3,path:[],role:i%3,spriteVariant:i%6,face:1,facing:'front',idle:'look',pace:.62+hash(i,143)*.16,turnTimer:0,stuck:0};}
      if(w.job!==citizen.job){w.job=citizen.job;w.path=[];w.wait=.1;}
      next.push(w);
    }
    this.walkers=next;
  }
  workerDestination(w,citizens){
    let b=this.game.state.buildings.find(b=>b.id===w.job);if(!b||b.constructingUntil)return null;
    if(b.type==='builderhut'){const jobs=this.game.state.buildings.filter(j=>j.constructingUntil||j.upgradingUntil);if(jobs.length)b=jobs[w.id%jobs.length];}
    const z=SIZES[b.type]||2,near=this.free.filter(p=>p.x>=b.x-.6&&p.x<=b.x+z+.6&&p.y>=b.y-.6&&p.y<=b.y+z+.6&&this.cellFree(p.x,p.y)&&citizens.every(o=>o===w||Math.hypot(o.x-p.x,o.y-p.y)>.6));
    near.sort((a,c)=>Math.hypot(a.x-(b.x+z*.5),a.y-(b.y+z+.5))-Math.hypot(c.x-(b.x+z*.5),c.y-(b.y+z+.5)));
    return near.length?near[w.id%Math.min(near.length,3)]:null;
  }
  findPath(from,to){const n=this.villageSize(),sx=clamp(Math.floor(from.x),0,n-1),sy=clamp(Math.floor(from.y),0,n-1),tx=Math.floor(to.x),ty=Math.floor(to.y),start=sy*n+sx,end=ty*n+tx;const open=[start],came=new Map(),cost=new Map([[start,0]]);let limit=n*n*2;while(open.length&&limit--){open.sort((a,b)=>(cost.get(a)+Math.abs(a%n-tx)+Math.abs(Math.floor(a/n)-ty))-(cost.get(b)+Math.abs(b%n-tx)+Math.abs(Math.floor(b/n)-ty)));const cur=open.shift();if(cur===end){const path=[];let node=end;while(node!==start){path.unshift({x:node%n+.5,y:Math.floor(node/n)+.5});node=came.get(node);if(node===undefined)break;}return path;}const x=cur%n,y=Math.floor(cur/n);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy,node=yy*n+xx;if(xx<0||yy<0||xx>=n||yy>=n||this.blocked.has(node))continue;const nc=cost.get(cur)+1;if(!cost.has(node)||nc<cost.get(node)){cost.set(node,nc);came.set(node,cur);if(!open.includes(node))open.push(node);}}}return[];}

  updateWalkers(dt){
    if(this.game?.state?.citizens)this.syncCitizens();
    const radius=.22,diameter=radius*2,safe=diameter+.002;
    const citizens=this.walkers;
    // Recover from a newly placed building only into an unoccupied open lot.
    for(const w of citizens){if(!this.cellFree(w.x,w.y,0)){const p=this.free.filter(p=>this.cellFree(p.x,p.y)&&citizens.every(o=>o===w||Math.hypot(o.x-p.x,o.y-p.y)>=safe)).sort((a,b)=>Math.hypot(a.x-w.x,a.y-w.y)-Math.hypot(b.x-w.x,b.y-w.y))[0];if(p){w.x=p.x;w.y=p.y;w.vx=w.vy=0;w.path=[];w.wait=.5;}}}
    // Repair legacy overlapping positions before integration. Normal motion never enters this branch.
    for(let pass=0;pass<64;pass++){let corrected=false;for(let i=0;i<citizens.length;i++)for(let j=i+1;j<citizens.length;j++){const a=citizens[i],b=citizens[j];let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>=safe-.00001)continue;if(d<.00001){const angle=hash(a.id,b.id)*TAU;dx=Math.cos(angle);dy=Math.sin(angle);d=1;}else{dx/=d;dy/=d;}const distance=Math.hypot(b.x-a.x,b.y-a.y),push=(safe-distance)/2+.00001;const af=this.cellFree(a.x-dx*push,a.y-dy*push),bf=this.cellFree(b.x+dx*push,b.y+dy*push);if(af){a.x-=dx*push;a.y-=dy*push;}if(bf){b.x+=dx*push;b.y+=dy*push;}if(!af&&this.cellFree(b.x+dx*push,b.y+dy*push)){b.x+=dx*push;b.y+=dy*push;}if(!bf&&this.cellFree(a.x-dx*push,a.y-dy*push)){a.x-=dx*push;a.y-=dy*push;}corrected=af||bf||corrected;}if(!corrected)break;}
    const snapshot=citizens.map(w=>({id:w.id,x:w.x,y:w.y,vx:w.vx||0,vy:w.vy||0}));
    for(const w of citizens){
      w.travel??=0;w.pace??=.7;w.facing??='front';w.turnTimer=Math.max(0,(w.turnTimer||0)-dt);
      if(w.wait>0)w.wait=Math.max(0,w.wait-dt);
      if(w.wait<=0&&!w.path.length&&w.job){const target=this.workerDestination(w,citizens);if(target&&Math.hypot(target.x-w.x,target.y-w.y)>.65)w.path=this.findPath(w,target);if(!w.path.length){w.wait=5+hash(w.id,this.time)*3;w.idle='inspect';}}
      if(w.wait<=0&&!w.path.length&&!w.job){const near=this.free.filter(p=>{const d=Math.hypot(p.x-w.x,p.y-w.y);return d>1.8&&d<(w.id%3===0?6:11)&&citizens.every(o=>o===w||Math.hypot(o.x-p.x,o.y-p.y)>.7);});const pool=near.length?near:this.free;for(let attempt=0;attempt<4&&!w.path.length;attempt++){const target=pool[Math.floor(hash(w.id+attempt*17,Math.floor(this.time*2)+51)*pool.length)];if(target)w.path=this.findPath(w,target);}if(!w.path.length)w.wait=1+hash(w.id,this.time)*2;}
      let desiredX=0,desiredY=0;
      if(w.wait<=0&&w.path.length){let target=w.path[0],dx=target.x-w.x,dy=target.y-w.y,d=Math.hypot(dx,dy);if(d<.12){w.path.shift();if(!w.path.length){w.wait=1.8+hash(w.id,this.time)*4;w.idle=['look','rest','inspect'][w.id%3];}else{target=w.path[0];dx=target.x-w.x;dy=target.y-w.y;d=Math.hypot(dx,dy);}}if(w.path.length&&d>.001){const speed=w.pace*(w.path.length===1?Math.min(1,d/.45):1),hx=dx/d,hy=dy/d;desiredX=hx*speed;desiredY=hy*speed;let danger=0,yielding=false;
        for(const o of snapshot){if(o.id===w.id)continue;const ox=o.x-w.x,oy=o.y-w.y,dist=Math.hypot(ox,oy);if(dist>1.65)continue;const rvx=desiredX-o.vx,rvy=desiredY-o.vy,rv2=rvx*rvx+rvy*rvy,t=rv2>.0001?clamp((ox*rvx+oy*rvy)/rv2,0,1.25):0,closest=Math.hypot(ox-rvx*t,oy-rvy*t),ahead=ox*hx+oy*hy;if(ahead>-.1&&closest<.7){danger=Math.max(danger,(1-closest/.7)*(1-dist/2));if(o.id<w.id)yielding=true;}}
        if(danger>.025){if(!(w.avoidUntil>this.time)){w.avoidX=hy;w.avoidY=-hx;w.avoidUntil=this.time+.8;}const side=.35+danger*.7;desiredX+=w.avoidX*side;desiredY+=w.avoidY*side;if(yielding){desiredX-=hx*speed*.35;desiredY-=hy*speed*.35;}w.avoiding=true;}else w.avoiding=false;
        const magnitude=Math.hypot(desiredX,desiredY);if(magnitude>w.pace){desiredX*=w.pace/magnitude;desiredY*=w.pace/magnitude;}
      }}
      const response=1-Math.exp(-dt*(w.path.length&&w.wait<=0?7:10));w.vx=mix(w.vx||0,desiredX,response);w.vy=mix(w.vy||0,desiredY,response);if(Math.hypot(w.vx,w.vy)<.012&&desiredX===0&&desiredY===0)w.vx=w.vy=0;
      const oldX=w.x,oldY=w.y;let mx=w.vx*dt,my=w.vy*dt;
      // Swept circle vs every citizen: clip BEFORE contact, so two bodies cannot swap sides or tunnel.
      const clipMotion=(dx,dy)=>{let fraction=1;const length2=dx*dx+dy*dy;if(length2<1e-12)return 1;for(const o of citizens){if(o===w)continue;const rx=w.x-o.x,ry=w.y-o.y,c=rx*rx+ry*ry-safe*safe,b=rx*dx+ry*dy;if(b>=0)continue;const disc=b*b-length2*c;if(disc>=0){const hit=(-b-Math.sqrt(disc))/length2;if(hit>=0&&hit<fraction)fraction=Math.max(0,hit-.001);else if(c<0)fraction=0;}}return fraction;};
      let fraction=clipMotion(mx,my);mx*=fraction;my*=fraction;
      // Test the entire short swept body against lots; sliding is allowed only when still collision-free.
      const canMove=(dx,dy)=>{for(let i=1;i<=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.06));i++){const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.06));if(!this.cellFree(w.x+dx*i/n,w.y+dy*i/n))return false;}return true;};
      if(canMove(mx,my)){w.x+=mx;w.y+=my;}else if(Math.abs(mx)>Math.abs(my)){const f=clipMotion(mx,0);if(canMove(mx*f,0))w.x+=mx*f;else w.vx=0;}else{const f=clipMotion(0,my);if(canMove(0,my*f))w.y+=my*f;else w.vy=0;}
      const moved=Math.hypot(w.x-oldX,w.y-oldY);w.travel+=moved;w.phase+=moved*14;w.moving=moved/dt>.035;
      if(w.moving){const sx=(w.x-oldX)-(w.y-oldY),sy=((w.x-oldX)+(w.y-oldY))*.5;if(w.turnTimer<=0){if(Math.abs(sx)/dt>.055)w.face=sx>0?1:-1;if(Math.abs(sy)/dt>.04)w.facing=sy>0?'front':'back';w.turnTimer=.15;}w.stuck=0;}
      else if(w.path.length&&w.wait<=0){w.stuck=(w.stuck||0)+dt;if(w.stuck>1.2){w.path=[];w.wait=.25+hash(w.id,this.time)*.45;w.avoidUntil=0;w.stuck=0;}}
    }
  }
  poly(points,fill,stroke,line=1){const c=this.ctx;c.beginPath();points.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke();}}

  diamond(x,y,size,fill,stroke){const p=this.point(x,y),tw=this.base*this.zoom*size;this.poly([{x:p.x,y:p.y-tw*.5},{x:p.x+tw,y:p.y},{x:p.x,y:p.y+tw*.5},{x:p.x-tw,y:p.y}],fill,stroke);}

  footprint(x,y,size,fill,stroke,line=1){this.poly([this.point(x,y),this.point(x+size,y),this.point(x+size,y+size),this.point(x,y+size)],fill,stroke,line);}

  ellipse(x,y,rx,ry,color){const c=this.ctx;c.beginPath();c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),0,0,TAU);c.fillStyle=color;c.fill();}

  rounded(x,y,w,h,r,color,stroke){const c=this.ctx;c.beginPath();c.roundRect(x,y,Math.max(0,w),Math.max(0,h),r);if(color){c.fillStyle=color;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke();}}

  line(x,y,tx,ty,color,width=2){const c=this.ctx;c.beginPath();c.moveTo(x,y);c.lineTo(tx,ty);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.stroke();}

  text(text,x,y,size=12,color='#fff',align='center',font='700'){const c=this.ctx;c.font=`${font} ${size}px "Nunito Sans",system-ui,sans-serif`;c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(text,x,y);}

  sceneScenery(){
    const n=this.sceneSize();this.sceneryCache??=new Map();if(this.sceneryCache.has(n))return this.sceneryCache.get(n);
    // Keep the original forest identities, moving each outer edge out with the
    // unlocked land. Interior-axis coordinates spread along the longer border.
    const stretch=value=>value<0?value:value>16?value+n-16:value*n/16;
    const adapt=items=>(items||[]).map(item=>({...item,x:stretch(item.x),y:stretch(item.y)}));
    const outside=(p,margin)=>p.x< -margin||p.y< -margin||p.x>n+margin||p.y>n+margin;
    const scenery={trees:adapt(this.trees).filter(p=>outside(p,.6)),boulders:adapt(this.boulders).filter(p=>outside(p,.04))};
    this.sceneryCache.set(n,scenery);return scenery;
  }
  draw(){if(this.structureArt)this.structureArt.time=this.time;this.badgeLayoutCache=null;this.pendingLabels=[];this.wallMap=null;if(!this.painting)this.ghostCells=null;this.drawScene();const c=this.ctx;c.save();c.setTransform(this.dpr,0,0,this.dpr,0,0);for(const l of this.pendingLabels)this.drawLabelNow(...l);c.restore();}
  drawScene(){const c=this.ctx;c.setTransform(this.dpr,0,0,this.dpr,0,0);c.clearRect(0,0,this.w,this.h);const bg=c.createRadialGradient(this.w*.49,this.h*.44,10,this.w*.5,this.h*.45,this.w*.65);bg.addColorStop(0,'#8f9e66');bg.addColorStop(.55,'#6d8756');bg.addColorStop(1,'#345642');c.fillStyle=bg;c.fillRect(0,0,this.w,this.h);this.drawTerrain();const battle=this.game.battle?.status==='active'?this.game.battle:null;if(battle)this.drawBattleGround(battle);drawDefenseRange(this,(battle?.buildings||this.game.state.buildings).find(b=>b.id===this.selected),!!battle);const scenery=this.sceneScenery();const entities=[...scenery.trees.map(t=>({kind:'tree',data:t,depth:t.x+t.y})),...scenery.boulders.map(t=>({kind:'boulder',data:t,depth:t.x+t.y})),...(battle?.buildings||this.game.state.buildings).flatMap(b=>!battle&&b.perimeter?[...this.borderPieces(b).map(pc=>({kind:'borderPiece',data:b,piece:pc,depth:pc.depth})),{kind:'borderHud',data:b,depth:100000}]:[{kind:'building',data:b,depth:battle?(b.x+b.y)*16:b.x+b.y+(SIZES[b.type]||2)}])];if(!battle)entities.push(...this.walkers.map(w=>({kind:'walker',data:w,depth:w.x+w.y})));else entities.push(...(battle.defenders||[]).filter(u=>!u.dead&&u.hp>0||u.dead&&battle.elapsed-(u.diedAt??-5)<.65).map(u=>({kind:'defender',data:u,depth:(u.x+u.y)*16})),...battle.units.filter(u=>!u.dead&&u.hp>0||u.dead&&battle.elapsed-(u.diedAt??-5)<.65).map(u=>({kind:'unit',data:u,depth:(u.x+u.y)*16})),...(battle.civilians||[]).filter(u=>u.state!=='sheltered'&&(!u.dead||battle.elapsed-(u.diedAt??-5)<.8)).map(u=>({kind:'civilian',data:u,depth:(u.x+u.y)*16})));if(battle?.wall){for(const pc of this.campWallPieces(battle.wall))entities.push({kind:'campWall',data:battle.wall,piece:pc,depth:pc.depth});entities.push({kind:'campWallHud',data:battle.wall,depth:100000});}
    for(const w of battle?.wall?[battle.wall]:!battle?this.game.state.buildings.filter(b=>b.perimeter):[])for(const corner of this.wallCorners(w,!!battle))entities.push({kind:'wallCorner',data:w,corner,depth:corner.depth});
    entities.sort((a,b)=>a.depth-b.depth);for(const entity of entities){if(entity.kind==='wallCorner')this.drawWallCorner(entity.data,entity.corner,!!battle);if(entity.kind==='tree')this.tree(entity.data);if(entity.kind==='boulder')this.boulder(entity.data);if(entity.kind==='campWall')this.drawCampWallPiece(entity.data,entity.piece);if(entity.kind==='campWallHud')this.drawCampWallHud(entity.data);if(entity.kind==='borderPiece')this.drawBorderPiece(entity.data,entity.piece);if(entity.kind==='borderHud')this.drawBorderHud(entity.data);if(entity.kind==='building')this.drawBuilding(entity.data,!!battle);if(entity.kind==='walker'){const w=entity.data,p=this.point(w.x,w.y);this.drawPerson(w,p.x,p.y,this.zoom*(this.base/35),false);}if(entity.kind==='defender'){const u=entity.data,p=this.point(u.x*16,u.y*16);this.drawDefender(u,p.x,p.y);}if(entity.kind==='unit'){const u=entity.data,p=this.point(u.x*16,u.y*16);this.drawCombatUnit(u,p.x,p.y);}if(entity.kind==='civilian')this.drawEnemyCivilian(entity.data,battle);}if(!battle)this.drawAllBuildingBadges();if(battle)this.drawBattle(battle);if(this.placing&&!battle)this.drawPlacement();if(this.tutorialTarget){const t=this.tutorialTarget;this.ctx.save();this.ctx.globalAlpha=.65+Math.sin(this.time*4)*.2;this.footprint(t.x,t.y,t.size||2,'rgba(137,207,226,.12)','#afddea',2);this.ctx.restore();}this.drawParticles();this.drawFireflies();const v=c.createRadialGradient(this.w*.5,this.h*.45,this.w*.25,this.w*.5,this.h*.5,this.w*.85);v.addColorStop(0,'rgba(16,43,25,0)');v.addColorStop(1,'rgba(13,35,26,.20)');c.fillStyle=v;c.fillRect(0,0,this.w,this.h);}

  drawTerrain(){const c=this.ctx,s=this.zoom,n=this.sceneSize(); c.save();c.lineCap='round';const river=[[-10,6],[-6,4],[-4,0],[-1,-3],[4,-5],[10,-6],[20,-8]].map(a=>this.point(...a));const curve=()=>{c.beginPath();c.moveTo(river[0].x,river[0].y);for(let i=1;i<river.length-1;i++)c.quadraticCurveTo(river[i].x,river[i].y,(river[i].x+river[i+1].x)/2,(river[i].y+river[i+1].y)/2);c.lineTo(river.at(-1).x,river.at(-1).y);};curve();c.strokeStyle='#99976c';c.lineWidth=81*s;c.stroke();curve();c.strokeStyle='#4e7f79';c.lineWidth=67*s;c.stroke();curve();c.strokeStyle='#74a8a0';c.lineWidth=49*s;c.stroke();curve();c.strokeStyle='rgba(187,223,199,.3)';c.lineWidth=2*s;c.stroke();c.restore();

    const edge=[[-.8,1],[-.2,-.8],[6,-1.2],[13,-.7],[16.8,.1],[17.1,7],[16.6,15.7],[15,17],[7,16.8],[0,16.6],[-1,10]].map(([x,y])=>this.point(x*n/16,y*n/16));c.save();c.shadowColor='#29472955';c.shadowBlur=38*s;this.poly(edge,'#87975f');c.restore();

    // Low-frequency variation blends the land instead of displaying a checkerboard.

    for(let i=0;i<105;i++){const x=hash(i,33)*n,y=hash(i,71)*n,p=this.point(x,y);this.ellipse(p.x,p.y,(18+hash(i,14)*50)*s,(8+hash(i,91)*20)*s,i%3?'rgba(100,132,73,.055)':'rgba(184,180,111,.05)');}

    for(let i=0;i<650;i++){const x=hash(i,12)*(n+1)-.5,y=hash(i,83)*(n+1)-.5,p=this.point(x,y);if(i%11===0){this.ellipse(p.x,p.y,1.6*s,1*s,'#ddd8a0');this.ellipse(p.x+3*s,p.y-1*s,.9*s,.9*s,'#e8dcaa');}else{const swing=Math.sin(this.time*1.2+i)*.8*s;this.line(p.x,p.y,p.x+(-1+swing)*s,p.y-(1.5+hash(i,18)*2)*s,i%3?'rgba(69,106,54,.22)':'rgba(189,198,121,.28)',.7*s);}}

    if(this.placing){for(let y=0;y<n;y++)for(let x=0;x<n;x++)this.footprint(x,y,1,this.blocked.has(y*n+x)?'rgba(59,64,43,.06)':null,'rgba(239,241,200,.16)',.7);}

    this.drawRoads(this.game.battle?.status==='active'?this.battleRoads():this.villageRoads());
    // a wall in ruins is outlined in red around the village until it is rebuilt
    if(this.game.battle?.status!=='active')for(const w of this.game.state.buildings)if(w.perimeter&&w.ruined&&!w.demolishing)this.footprint(0,0,this.villageSize(),null,'rgba(255,92,72,.95)',3.5*this.zoom);
    for(let i=0;i<64;i++){const x=-3+hash(i,43)*(n+6),y=-3+hash(i,63)*(n+6);if(x>0&&y>0&&x<n&&y<n)continue;const p=this.point(x,y);if(i%4===0){this.ellipse(p.x,p.y,7*s,4*s,'#607050');this.poly([{x:p.x-6*s,y:p.y},{x:p.x-4*s,y:p.y-7*s},{x:p.x+3*s,y:p.y-9*s},{x:p.x+7*s,y:p.y-2*s}],'#969f81');}else this.ellipse(p.x,p.y,2*s,1.6*s,i%3?'#a7b875':'#ddd6ad');}}

  villageRoads(){
    const buildings=this.game.state.buildings,n=this.villageSize(),signature=n+roadLayoutSignature(buildings,SIZES);
    if(signature!==this.roadSignature){this.roadSignature=signature;this.roadNetwork=buildRoadNetwork(buildings,SIZES,n);this.roadSegments=this.roadNetwork.segments;}
    return this.roadSegments||[];
  }
  battleRoads(){
    const buildings=this.game.battle.buildings.filter(b=>b.hp>0).map(b=>({...b,x:b.x*16-(SIZES[b.type]||2)/2,y:b.y*16-(SIZES[b.type]||2)/2}));
    const signature=roadLayoutSignature(buildings,SIZES);
    if(signature!==this.battleRoadSignature){this.battleRoadSignature=signature;this.battleRoadSegments=buildRoadNetwork(buildings,SIZES).segments;}
    return this.battleRoadSegments||[];
  }
  drawRoads(segments){
    if(!segments.length)return;
    const c=this.ctx,tw=this.base*this.zoom,origin=this.point(0,0);
    c.save();c.transform(tw,tw*.5,-tw,tw*.5,origin.x,origin.y);
    c.lineCap='round';c.lineJoin='round';c.beginPath();
    for(const [a,b] of segments){c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);}
    // One combined stroke per layer prevents dark seams at junctions. Texture
    // lives in world coordinates so it stays anchored during camera movement.
    c.strokeStyle='rgba(77,88,48,.20)';c.lineWidth=.43;c.stroke();
    c.strokeStyle='#a8a37a';c.lineWidth=.35;c.stroke();
    c.strokeStyle='#c5b48a';c.lineWidth=.285;c.stroke();
    if(this.pathPattern){c.globalAlpha=.78;c.strokeStyle=this.pathPattern;c.lineWidth=.285;c.stroke();}
    c.restore();
  }

  tree(t){const n=this.sceneSize();if(t.x>-.6&&t.y>-.6&&t.x<n+.6&&t.y<n+.6)return;const p=this.point(t.x,t.y),s=t.size*this.zoom*1.05,c=this.ctx;if(p.x< -140||p.x>this.w+140||p.y< -30||p.y>this.h+210)return;if(this.environmentReady){const variant=hash(t.x,t.y)>.7?1:0,height=(variant?128:148)*s*(this.base/35);this.ellipse(p.x+6*s,p.y+4*s,25*s,10*s,'rgba(25,43,30,.18)');c.save();c.translate(p.x,p.y);c.rotate(Math.sin(this.time*.8+t.x)*.012);this.environmentSprite(variant,0,0,height);c.restore();return;}this.ellipse(p.x+7*s,p.y+4*s,20*s,9*s,'rgba(26,56,30,.18)');c.fillStyle='#65523b';c.fillRect(p.x-3*s,p.y-26*s,6*s,28*s);const sway=Math.sin(this.time*.8+t.x)*1.8*s;for(let i=0;i<3;i++){const yy=p.y-i*16*s,width=(27-i*5)*s;this.poly([{x:p.x-width,y:yy-7*s},{x:p.x+sway,y:yy-48*s},{x:p.x+width,y:yy-7*s},{x:p.x+5*s,y:yy+2*s}],i===0?'#31583e':i===1?'#3e6945':'#4d7a50');this.poly([{x:p.x-width,y:yy-7*s},{x:p.x+sway,y:yy-48*s},{x:p.x-3*s,y:yy-7*s}],'rgba(153,180,104,.13)');}}

  prepareEnvironment(){const image=this.environment,sw=image.naturalWidth/3,sh=image.naturalHeight;this.environmentFrames=Array.from({length:3},(_,i)=>({x:i*sw,y:0,w:sw,h:sh}));

    if(typeof document==='undefined')return;try{const tile=document.createElement('canvas');tile.width=Math.ceil(sw);tile.height=sh;const c=tile.getContext('2d',{willReadFrequently:true});for(let i=0;i<3;i++){c.clearRect(0,0,tile.width,tile.height);c.drawImage(image,i*sw,0,sw,sh,0,0,sw,sh);const data=c.getImageData(0,0,tile.width,tile.height).data;let left=tile.width,top=sh,right=0,bottom=0;for(let y=0;y<sh;y+=3)for(let x=0;x<tile.width;x+=3)if(data[(y*tile.width+x)*4+3]>24){left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y);}if(right>left&&bottom>top){left=Math.max(0,left-3);top=Math.max(0,top-3);right=Math.min(sw,right+4);bottom=Math.min(sh,bottom+4);this.environmentFrames[i]={x:i*sw+left,y:top,w:right-left,h:bottom-top};}}}catch{}}

  environmentSprite(index,x,y,height){const frame=this.environmentFrames?.[index]||{x:index*this.environment.naturalWidth/3,y:0,w:this.environment.naturalWidth/3,h:this.environment.naturalHeight};const width=height*frame.w/frame.h;this.ctx.drawImage(this.environment,frame.x,frame.y,frame.w,frame.h,x-width/2,y-height+height*.035,width,height);}

  boulder(t){const n=this.sceneSize();if(t.x>=0&&t.y>=0&&t.x<=n&&t.y<=n)return;if(!this.environmentReady)return;const p=this.point(t.x,t.y),s=t.size*this.zoom*(this.base/35);if(p.x< -90||p.x>this.w+90||p.y< -30||p.y>this.h+80)return;this.ellipse(p.x+3*s,p.y+2*s,23*s,8*s,'rgba(30,46,29,.17)');this.environmentSprite(2,p.x,p.y,45*s);}

  prepareSpriteFrames(){const image=this.atlas,sw=image.naturalWidth/4,sh=image.naturalHeight/2;this.spriteFrames=TYPES.map((_,i)=>({x:i%4*sw,y:Math.floor(i/4)*sh,w:sw,h:sh,anchorX:sw*.5,anchorY:sh*.73,groundWidth:sw*.94,bottom:sh}));if(typeof document==='undefined')return;

    try{const tile=document.createElement('canvas');tile.width=Math.ceil(sw);tile.height=Math.ceil(sh);const c=tile.getContext('2d',{willReadFrequently:true}),step=2,gw=Math.ceil(tile.width/step),gh=Math.ceil(tile.height/step);for(let i=0;i<8;i++){c.clearRect(0,0,tile.width,tile.height);c.drawImage(image,i%4*sw,Math.floor(i/4)*sh,sw,sh,0,0,tile.width,tile.height);const data=c.getImageData(0,0,tile.width,tile.height).data,mask=new Uint8Array(gw*gh),seen=new Uint8Array(gw*gh),components=[];for(let gy=0;gy<gh;gy++)for(let gx=0;gx<gw;gx++){const px=Math.min(tile.width-1,gx*step),py=Math.min(tile.height-1,gy*step);mask[gy*gw+gx]=data[(py*tile.width+px)*4+3]>40?1:0;}let largest=0;for(let n=0;n<mask.length;n++){if(!mask[n]||seen[n])continue;const stack=[n],part=[];seen[n]=1;while(stack.length){const current=stack.pop();part.push(current);const xx=current%gw,yy=Math.floor(current/gw);for(const [dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=xx+dx,y=yy+dy,next=y*gw+x;if(x<0||x>=gw||y<0||y>=gh||seen[next]||!mask[next])continue;seen[next]=1;stack.push(next);}}largest=Math.max(largest,part.length);components.push(part);}const accepted=new Uint8Array(mask.length);let left=gw,top=gh,right=0,bottom=0;for(const part of components){if(part.length<Math.max(5,largest*.004))continue;for(const n of part){accepted[n]=1;const x=n%gw,y=Math.floor(n/gw);left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y);}}if(right<=left||bottom<=top)continue;let anchorLeft=left,anchorRight=right,anchorRow=bottom,maxSpan=0;for(let y=Math.max(top,Math.floor(gh*.5));y<=bottom;y++){let first=gw,last=-1;for(let x=left;x<=right;x++)if(accepted[y*gw+x]){first=Math.min(first,x);last=Math.max(last,x);}const span=last-first;if(span>maxSpan){maxSpan=span;anchorLeft=first;anchorRight=last;anchorRow=y;}}const lx=Math.max(0,left*step-2),ty=Math.max(0,top*step-2),rx=Math.min(tile.width,(right+1)*step+2),by=Math.min(tile.height,(bottom+1)*step+2),sx=sw/tile.width,sy=sh/tile.height;this.spriteFrames[i]={x:i%4*sw+lx*sx,y:Math.floor(i/4)*sh+ty*sy,w:(rx-lx)*sx,h:(by-ty)*sy,anchorX:((anchorLeft+anchorRight)*step/2-lx)*sx,anchorY:(anchorRow*step-ty)*sy,groundWidth:Math.max(1,maxSpan*step*sx),bottom:(by-ty)*sy};}}catch{}}

  prepareSettlementFrames(){
    const image=this.settlementAtlas,sw=image.naturalWidth/2,sh=image.naturalHeight;this.settlementFrames={};
    for(let index=0;index<2;index++){
      const tile=document.createElement('canvas');tile.width=Math.ceil(sw);tile.height=sh;const c=tile.getContext('2d',{willReadFrequently:true});c.drawImage(image,index*sw,0,sw,sh,0,0,tile.width,sh);const data=c.getImageData(0,0,tile.width,sh).data;
      let left=tile.width,right=0,top=sh,bottom=0,span=0,anchorLeft=0,anchorRight=tile.width,anchorRow=sh*.75;
      for(let y=0;y<sh;y+=2){let first=tile.width,last=-1;for(let x=0;x<tile.width;x+=2)if(data[(y*tile.width+x)*4+3]>64){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);first=Math.min(first,x);last=Math.max(last,x);}if(y>sh*.45&&last-first>span){span=last-first;anchorLeft=first;anchorRight=last;anchorRow=y;}}
      if(right<=left||bottom<=top)continue;left=Math.max(0,left-2);top=Math.max(0,top-2);right=Math.min(sw,right+4);bottom=Math.min(sh,bottom+4);
      this.settlementFrames[['cottage','builderhut'][index]]={x:index*sw+left,y:top,w:right-left,h:bottom-top,anchorX:(anchorLeft+anchorRight)/2-left,anchorY:anchorRow-top,groundWidth:Math.max(1,span),bottom:bottom-top};
    }
    try{this.settlementGround=prepareGroundTexture(image,Object.values(this.settlementFrames));}catch{}
  }
  spriteFrame(type,level=1){const custom=this.structureArt?.asset({type,level});if(custom)return custom.frame;type=ART_ALIAS[type]||type;if(type==='cottage'||type==='builderhut'){const sw=(this.settlementAtlas?.naturalWidth||1024)/2,sh=this.settlementAtlas?.naturalHeight||512,index=type==='cottage'?0:1;return this.settlementFrames?.[type]||{x:index*sw,y:0,w:sw,h:sh,anchorX:sw/2,anchorY:sh*.75,groundWidth:sw*.85,bottom:sh};}const i=Math.max(0,TYPES.indexOf(type)),sw=(this.atlas.naturalWidth||1774)/4,sh=(this.atlas.naturalHeight||887)/2;return this.spriteFrames?.[i]||{x:i%4*sw,y:Math.floor(i/4)*sh,w:sw,h:sh,anchorX:sw*.5,anchorY:sh*.73,groundWidth:sw*.94,bottom:sh};}

  spriteWidth(type,level=1){const frame=this.spriteFrame(type,level),ground=2*(SIZES[type]||2)*this.base*this.zoom*.94;return ground*frame.w/frame.groundWidth;}

  spriteMetrics(type,x,y,level=1){const frame=this.spriteFrame(type,level),scale=2*(SIZES[type]||2)*this.base*this.zoom*.94/frame.groundWidth;return{x:x-frame.anchorX*scale,y:y-frame.anchorY*scale*(frame.heightScale||1),width:frame.w*scale,height:frame.h*scale*(frame.heightScale||1),scale,frame};}

  sprite(type,x,y,alpha=1,scale=1,clipProgress=1,level=1){const custom=this.structureArt?.asset({type,level}),c=this.ctx,m=this.spriteMetrics(type,x,y,level),f=m.frame,extra=type==='cottage'||type==='builderhut';if(custom||(extra?this.settlementAtlasReady:this.atlasReady)){c.save();c.globalAlpha*=alpha;if(!custom&&ROLE_FILTER[type])c.filter=ROLE_FILTER[type];if(clipProgress<1){c.beginPath();c.rect(m.x,m.y+m.height*(1-clipProgress),m.width,m.height*clipProgress);c.clip();}c.drawImage(custom?.image||(extra?(this.settlementGround||this.settlementAtlas):(this.groundTexture||this.atlas)),f.x,f.y,f.w,f.h,m.x,m.y,m.width,m.height);c.restore();}else{this.footprint(this.unpoint(x,y).x-1,this.unpoint(x,y).y-1,2,'#9a9774','#b7b48b');this.rounded(x-m.width*.25,y-m.height*.4,m.width*.5,m.height*.4,4,'#aaa386');}}

  drawBuilding(b,battle){if(b.perimeter&&!battle)return;const p=this.buildingPoint(b,battle),s=this.zoom,type=b.type||'townhall',size=SIZES[type]||2,w=this.spriteWidth(type,b.level),m=this.spriteMetrics(type,p.x,p.y,b.level),c=this.ctx;if(battle&&b.hp<=0){this.drawRuin(b,p,size);return;}

    if(battle)this.footprint(b.x*16-size/2,b.y*16-size/2,size,'rgba(149,56,45,.12)',this.hover?.id===b.id?'#edb09a':'rgba(198,97,77,.5)',1.3*s);

    if((this.selected===b.id||this.hover?.id===b.id)&&!battle)this.footprint(b.x,b.y,size,'rgba(244,225,157,.12)',this.selected===b.id?'#efcf7f':'rgba(250,238,183,.5)',1.4*s);

    if(!battle&&b.ruined){if(!b.demolishing){const pulse=.5+.5*Math.sin(this.time*3);this.footprint(b.x,b.y,size,`rgba(226,48,34,${.38+.12*pulse})`,`rgba(255,108,88,${.8+.2*pulse})`,2.4*s);}this.drawRuin(b,p,size);if(this.hover?.id===b.id&&!this.placing)this.label(`${this.buildingName(b)} · Ruins`,p.x,p.y+25*s);return;}
    if(!battle&&type==='wall'){this.drawWallSegment(b,p);return;}
    // The alpha-derived ground-center is fixed to the lot; cast shadow follows the upper-left light.

    const footX=battle?b.x*16-size/2:b.x,footY=battle?b.y*16-size/2:b.y;drawGroundApron(this,footX,footY,size);this.footprint(footX+.10,footY+.10,size-.20,'rgba(36,42,26,.045)');const cast=m.height*.12;this.poly([{x:p.x-w*.25,y:p.y-3*s},{x:p.x+w*.20,y:p.y-3*s},{x:p.x+w*.22+cast,y:p.y+cast*.4},{x:p.x-w*.14+cast,y:p.y+cast*.55}],'rgba(33,41,27,.045)');

    const now=Date.now(),constructing=b.constructingUntil>now,upgrading=b.upgradingUntil>now,working=constructing||upgrading;

    let progress=1;if(working){const end=constructing?b.constructingUntil:b.upgradingUntil,start=(constructing?b.constructingStartedAt:b.upgradingStartedAt)||end-(constructing?8:20)*1000;progress=clamp((now-start)/(end-start),0,1);}

    const scale=1,broken=type==='townhall'&&!working&&(battle?b.broken:this.game.health&&this.game.health(b)<=100);

    if(constructing){this.footprint(b.x+.08,b.y+.08,size-.16,'rgba(125,111,72,.6)','#ada782');c.save();c.globalAlpha=.14;this.sprite(type,p.x,p.y,1,1,1,b.level);c.restore();this.sprite(type,p.x,p.y,1,1,.13+progress*.87,b.level);}else if(broken&&this.destruction?.hallFrame){const pose=collapsePose(this.destruction.records.get(b)?.age??10);if(pose.oldAlpha>0){c.save();c.translate(pose.shake*this.zoom,pose.sink*this.zoom);if(!this.halfDamage?.drawSnapshot(this,b,p,pose.oldAlpha))this.sprite(type,p.x,p.y,pose.oldAlpha,1,1,b.level);c.restore();}this.destruction.drawHall(this,b,p);this.destruction.drawEffects(this,b,p);}else if(!this.halfDamage?.drawBuilding(this,b,p,battle?b.hp/b.maxHp:(this.game.health?.(b)??1)/(this.game.maxHealth?.(b)??1),alpha=>this.sprite(type,p.x,p.y,alpha,1,1,b.level),this.movingId===b.id?.3:1))this.sprite(type,p.x,p.y,this.movingId===b.id?.3:1,scale,1,b.level);if(!working&&!broken&&(battle||!this.game.buildingOperational||this.game.buildingOperational(b)))this.buildingAtmosphere(type,p,w,battle,b);

    if(type==='townhall'&&!working&&(battle?b.broken:this.game.health&&this.game.health(b)<=100))this.drawCrumbling(b,p,m);
    if(working)this.scaffolding(b,p,w,progress,constructing);

    
    
    if(battle){this.enemyPennant(p.x+w*.3,p.y-w*.12,31*s,b.id);const ratio=clamp(b.hp/(b.maxHp||b.hp),0,1);this.rounded(p.x-27*s,m.y-10*s,54*s,6*s,2*s,'#422e29','#865847');this.rounded(p.x-26*s,m.y-10*s+1*s,52*s*ratio,4*s,1*s,ratio>.35?'#d6816b':'#e5a17c');}

    if(!battle&&this.game.health){const hp=this.game.health(b),max=this.game.maxHealth(b);if(hp<max)this.drawHealthBar(p.x,m.y-4*s,hp/max);}
    if(this.hover?.id===b.id&&!this.placing)this.label(`${this.buildingName(b)} · Level ${b.level||1}`,p.x,p.y+25*s);

  }

  buildingName(b){if(b.type!=='wall'||!this.game.wallTier)return NAMES[b.type]||b.type;const name=this.game.wallTier(b).name;return b.gate?`${name.replace(' Wall','')} Gate`:name;}
  drawHealthBar(x,y,ratio){const s=this.zoom,w=38*s;ratio=clamp(ratio,0,1);this.rounded(x-w/2,y,w,6*s,2*s,'#2a2420','#6b5a48');this.rounded(x-w/2+1,y+1,Math.max(0,(w-2)*ratio),4*s,1*s,ratio>.6?'#8fbf5a':ratio>.3?'#d6a548':'#cf5a48');}
  prism(x0,y0,x1,y1,h,col,z0=0,band=null){const P=(x,y,z=0)=>{const p=this.point(x,y);return{x:p.x,y:p.y-z};};const B=P(x1,y0,z0),C=P(x1,y1,z0),D=P(x0,y1,z0),Bt=P(x1,y0,z0+h),Ct=P(x1,y1,z0+h),Dt=P(x0,y1,z0+h),At=P(x0,y0,z0+h),line='#2b241a',lw=Math.max(.6,this.zoom*.9);this.poly([B,C,Ct,Bt],col.r,line,lw);this.poly([C,D,Dt,Ct],col.l,line,lw);if(band&&h>4){const lo=h*.3,hi=h*.46,Q=(x,y,z)=>P(x,y,z0+z);this.poly([Q(x1,y0,lo),Q(x1,y1,lo),Q(x1,y1,hi),Q(x1,y0,hi)],band);this.poly([Q(x1,y1,lo),Q(x0,y1,lo),Q(x0,y1,hi),Q(x1,y1,hi)],band);}this.poly([At,Bt,Ct,Dt],col.top,line,lw);}
  // Asset loading fallback only; completed damage never loops falling bricks.
  drawCrumbling(b,p,m){if(!this.destruction?.hallFrame){const c=this.ctx;c.save();c.globalAlpha=.5;this.line(p.x-12*this.zoom,m.y+m.height*.5,p.x+8*this.zoom,p.y-15*this.zoom,'#40372c',2*this.zoom);c.restore();}}
  // Enemy villagers reuse the civilian sprites, ringed in the enemy colour; they fade as they fall.
  drawEnemyCivilian(u,battle){const c=this.ctx,s=this.zoom,p=this.point(u.x*16,u.y*16),k=s*(this.base/35)*.92,fade=u.dead?clamp(1-(battle.elapsed-(u.diedAt??0))/.8,0,1):1;c.save();c.globalAlpha=fade;this.ellipse(p.x,p.y+2*s,11*s,4.5*s,u.state==='fleeing'?'rgba(214,142,78,.38)':'rgba(190,84,66,.3)');this.drawPerson({...u,pickId:u.id,id:Number(String(u.id).replace(/\D/g,''))||0,moving:!!u.moving&&!u.dead},p.x,p.y,k,false);if(u.state==='fleeing'&&!u.dead)this.text('!',p.x,p.y-50*s,15*s,'#ffd98a','center','800');if(u.hp<u.maxHp&&!u.dead)this.drawHealthBar(p.x,p.y-44*s,u.hp/u.maxHp);c.restore();}
  drawRuin(b,p,size){
    const r=this.destruction?.records.get(b),pose=collapsePose(r?.age??10),c=this.ctx;
    if(r&&pose.oldAlpha>0){c.save();c.translate(pose.shake*this.zoom,pose.sink*this.zoom);if(b.type==='wall')this.drawWallSegment({...b,ruined:false},p);else if(!this.halfDamage?.drawSnapshot(this,b,p,pose.oldAlpha))this.sprite(b.type,p.x,p.y,pose.oldAlpha,1,1,b.level);c.restore();}
    if(!this.destruction?.drawRubble(this,b,p)){this.ellipse(p.x,p.y,size*17*this.zoom,size*7*this.zoom,'#8d826b');}
    this.destruction?.drawEffects(this,b,p);
  }

  drawWallSegment(b,p){
    const g=this.game,c=this.ctx,s=this.zoom,tw=this.base*this.zoom,tier=Math.max(1,Math.min(WALL_TIERS.length,b.level||1)),now=Date.now(),constructing=b.constructingUntil>now,upgrading=b.upgradingUntil>now;
    const style=this.wallStyle(tier);
    let progress=1;if(constructing||upgrading){const end=constructing?b.constructingUntil:b.upgradingUntil,start=(constructing?b.constructingStartedAt:b.upgradingStartedAt)||end-4000;progress=clamp((now-start)/(end-start),0,1);}
    const queuedWall=!!b.queued,h=tw*style.h*(queuedWall?.18:constructing?.2+.8*progress:1),t=style.t,cx=b.x+.5,cy=b.y+.5,map=this.wallMap||(this.wallMap=new Map(g.state.buildings.filter(w=>w.type==='wall'&&!w.ruined).map(w=>[`${w.x},${w.y}`,w]))),has=(dx,dy)=>map.has(`${b.x+dx},${b.y+dy}`)||!!this.ghostCells?.has(`${b.x+dx},${b.y+dy}`);
    const L={px:has(1,0),mx:has(-1,0),py:has(0,1),my:has(0,-1)},ratio=g.health(b)/g.maxHealth(b);
    c.save();if(this.movingId===b.id)c.globalAlpha=.4;else if(queuedWall)c.globalAlpha=.5;else if(constructing)c.globalAlpha=.85;
    this.ellipse(p.x+2*s,p.y+3*s,(18+(L.px||L.mx||L.py||L.my?10:0))*s,7*s,'rgba(33,41,27,.22)');
    if(b.gate){
      const axisX=(L.px||L.mx)||!(L.py||L.my);const a=axisX?[1,0]:[0,1],q=[a[1],a[0]];
      const post=(k)=>{const x=cx+a[0]*k*.34,y=cy+a[1]*k*.34;this.prism(x-.1,y-.1,x+.1,y+.1,h*1.4,style);};
      if(L[axisX?'mx':'my'])this.prism(axisX?cx-.5:cx-t,axisX?cy-t:cy-.5,axisX?cx-.34:cx+t,axisX?cy+t:cy-.34,h,style);
      const gateCore=()=>{post(-1);post(1);this.prism(axisX?cx-.44:cx-.1,axisX?cy-.1:cy-.44,axisX?cx+.44:cx+.1,axisX?cy+.1:cy+.44,h*.26,{top:'#d3a748',r:'#9d7a2e',l:'#7a5c22'},h*1.4);};if(!this.halfDamage?.drawWallCenter(this,b,p,ratio,h*1.66,gateCore,axisX))gateCore();
      if(L[axisX?'px':'py'])this.prism(axisX?cx+.34:cx-t,axisX?cy-t:cy+.34,axisX?cx+.5:cx+t,axisX?cy+t:cy+.5,h,style);
    }else{
      if(L.mx)this.prism(cx-.5,cy-t,cx,cy+t,h,style,0,style.band);if(L.my)this.prism(cx-t,cy-.5,cx+t,cy,h,style,0,style.band);
      const postCore=()=>this.prism(cx-t*1.35,cy-t*1.35,cx+t*1.35,cy+t*1.35,h*1.14,style,0,style.band);if(!this.halfDamage?.drawWallCenter(this,b,p,ratio,h*1.14,postCore))postCore();
      if(L.px)this.prism(cx,cy-t,cx+.5,cy+t,h,style,0,style.band);if(L.py)this.prism(cx-t,cy,cx+t,cy+.5,h,style,0,style.band);
      if(style.spikes&&!constructing){const top=p.y-h*1.14,wire=(x0,y0,x1,y1)=>{const A=this.point(x0,y0),B=this.point(x1,y1);c.beginPath();c.moveTo(A.x,A.y-h-3*s);for(let i=1;i<=6;i++){const u=i/6;c.lineTo(A.x+(B.x-A.x)*u,A.y+(B.y-A.y)*u-h-(i%2?7:2)*s);}c.strokeStyle='#d7dde2';c.lineWidth=Math.max(1,1.2*s);c.stroke();};if(L.px)wire(cx,cy,cx+.5,cy);if(L.mx)wire(cx-.5,cy,cx,cy);if(L.py)wire(cx,cy,cx,cy+.5);if(L.my)wire(cx,cy-.5,cx,cy);for(const[dx,dy]of[[-.1,0],[.1,0],[0,-.1],[0,.1]]){const q=this.point(cx+dx,cy+dy);this.poly([{x:q.x-2.4*s,y:top+1*s},{x:q.x+2.4*s,y:top+1*s},{x:q.x,y:top-7*s}],'#cdd3d8','#2b241a',.8);}}
    }
    if(ratio<1&&!constructing){const n=Math.ceil((1-ratio)*5);for(let i=0;i<n;i++){const q=this.point(cx+(hash(i,b.x*7+b.y)-.5)*.6,cy+(hash(i,b.y*5+b.x)-.5)*.6);this.line(q.x-3*s,q.y-h*.55,q.x+1*s,q.y-h*.3,'rgba(30,24,18,.75)',1.2*s);this.line(q.x+1*s,q.y-h*.3,q.x-1*s,q.y-h*.12,'rgba(30,24,18,.75)',1*s);}}
    c.restore();
    if((constructing||upgrading||queuedWall||b.upgradeQueued)){const w=34*s,y=p.y-h*1.14-14*s;this.rounded(p.x-w/2,y,w,6*s,2*s,'#2a2420','#6b5a48');if(constructing||upgrading)this.rounded(p.x-w/2+1,y+1,(w-2)*progress,4*s,1*s,'#e0b45a');else this.rounded(p.x-w/2+1,y+1,6*s,4*s,1*s,'#8e97a0');}
    if((ratio<1||this.hover?.id===b.id||this.selected===b.id)&&!constructing)this.drawHealthBar(p.x,p.y-h*1.14-12*s,ratio);
    if(this.hover?.id===b.id&&!this.placing)this.label(`${this.buildingName(b)} · ${Math.round(g.health(b)).toLocaleString()} / ${g.maxHealth(b).toLocaleString()} HP`,p.x,p.y+25*s);
  }
  buildingAlert(b){
    if(b.demolishing)return null;
    if(b.ruined)return{color:'#bd5148',label:'Destroyed · Rebuild'};
    if(b.constructingUntil||b.upgradingUntil)return null;
    if(b.type!=='wall'&&this.game.health&&this.game.health(b)<this.game.maxHealth(b))return{color:this.game.health(b)/this.game.maxHealth(b)<.35?'#bd5148':'#ad833b',label:'Damaged · Repair'};
    if((this.game.staffSlots?.(b)||0)>0&&!this.game.buildingOperational?.(b))return{color:'#bd5148',label:'Needs workers'};
    return null;
  }
  badgeLayout(){const key=[this.time,this.zoom,this.pan?.x,this.pan?.y].join(':');if(this.badgeLayoutCache?.key!==key)this.badgeLayoutCache={key,map:layoutBuildingBadges(this)};return this.badgeLayoutCache.map;}
  alertRect(b,m){return this.badgeLayout().get(b.id)?.alert||{x:-Infinity,y:-Infinity,w:0,h:0};}
  drawAllBuildingBadges(){for(const entry of this.badgeLayout().values()){const b=entry.building;if(entry.alert)this.drawBuildingAlert(b);if(entry.resource)this.drawResourceBubble(b.type,entry.resource.x+entry.resource.w/2,entry.resource.y+13*this.zoom);}}
  drawBuildingAlert(b,m){
    const alert=this.buildingAlert(b);if(!alert)return;const c=this.ctx,s=this.zoom,r=this.alertRect(b,m),x=r.x+r.w/2,y=r.y+r.h/2;
    this.rounded(r.x,r.y+2*s,r.w,r.h,6*s,'#183340');this.rounded(r.x,r.y,r.w,r.h,6*s,alert.color,'#502f31');
    this.line(r.x+5*s,r.y+2*s,r.x+r.w-5*s,r.y+2*s,'rgba(255,226,202,.42)',1*s);this.text('!',x,y+1*s,18*s,'#fff3dc','center','800');
    if(this.hover?.id===b.id)this.label(alert.label,x,(this.badgeLayout().get(b.id)?.top??r.y)-14*s);
  }
  prepareResourceIcons(){const image=this.resourceIcons,w=image.naturalWidth/3,h=image.naturalHeight;this.resourceFrames=Array.from({length:3},(_,i)=>({x:i*w,y:0,w,h}));try{const canvas=document.createElement('canvas');canvas.width=Math.ceil(w);canvas.height=h;const c=canvas.getContext('2d',{willReadFrequently:true});for(let n=0;n<3;n++){c.clearRect(0,0,canvas.width,h);c.drawImage(image,n*w,0,w,h,0,0,canvas.width,h);const pixels=c.getImageData(0,0,canvas.width,h).data;let left=canvas.width,right=0,top=h,bottom=0;for(let y=0;y<h;y+=2)for(let x=0;x<canvas.width;x+=2)if(pixels[(y*canvas.width+x)*4+3]>100){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}if(right>left&&bottom>top)this.resourceFrames[n]={x:n*w+left*w/canvas.width,y:top,w:(right-left+2)*w/canvas.width,h:bottom-top+2};}}catch{}this.resourceIconsReady=true;}
  drawResourceBubble(type,x,y){const s=this.zoom;this.rounded(x-19*s,y-13*s,38*s,28*s,7*s,'#344b5c','#172c3a');this.rounded(x-17*s,y-11*s,34*s,24*s,5*s,null,'rgba(177,217,231,.25)');this.poly([{x:x-4*s,y:y+14*s},{x:x+4*s,y:y+14*s},{x,y:y+18*s}],'#172c3a');this.poly([{x:x-2.5*s,y:y+13*s},{x:x+2.5*s,y:y+13*s},{x,y:y+16*s}],'#344b5c');if(this.resourceIconsReady){const f=this.resourceFrames[type==='goldmine'?0:1],k=Math.min(24*s/f.w,24*s/f.h);this.ctx.drawImage(this.resourceIcons,f.x,f.y,f.w,f.h,x-f.w*k/2,y-f.h*k/2,f.w*k,f.h*k);}else{this.ellipse(x,y,5*s,5*s,type==='goldmine'?'#efc85c':'#b574d3');}}
  buildingAtmosphere(type,p,w,battle,b){const c=this.ctx,s=this.zoom;
    if(type==='barracks'){const xx=p.x+.12*w,yy=p.y-w*.62;for(let i=0;i<4;i++){const life=(this.time*.32+i*.25)%1,drift=Math.sin(this.time*.4+i)*7*s;c.save();c.globalAlpha=(1-life)*.20;this.ellipse(xx+life*12*s+drift,yy-life*35*s,(3+life*8)*s,(3+life*6)*s,'#e0dbca');c.restore();}}
    if(type==='elixir'){c.save();c.globalAlpha=.08+Math.sin(this.time*2)*.04;this.ellipse(p.x+w*.17,p.y-w*.37,w*.12,w*.1,'#d2a0ed');c.restore();}
    if(battle&&(b.attackUntil||0)>(this.game.battle?.elapsed||0)&&type==='cannon'){const a=clamp(((b.attackUntil||0)-(this.game.battle?.elapsed||0))/.25,0,1);c.save();c.globalAlpha=a;this.ellipse(p.x+w*.15,p.y-w*.43,12*s*a,7*s*a,'#fff1be');c.restore();}
  }

  scaffolding(b,p,w,progress,constructing){const c=this.ctx,s=this.zoom,m=this.spriteMetrics(b.type,p.x,p.y,b.level);const pole=(x,y,h)=>{this.line(x,y,x,y-h,'#685138',5*s);this.line(x-1*s,y,x-1*s,y-h,'#ba9760',2*s);};const left=p.x-w*.37,right=p.x+w*.34,top=m.y+m.height*.18,bottom=p.y+(m.y+m.height-p.y)*.35;pole(left,bottom,bottom-top);pole(right,bottom,bottom-top);for(let i=0;i<3;i++){const yy=bottom-(bottom-top)*(.2+i*.3);this.line(left-5*s,yy,right+6*s,yy-3*s,'#8f7047',5*s);this.line(left-5*s,yy-2*s,right+6*s,yy-5*s,'#c3a474',1.5*s);this.line(left,yy,right,yy-w*.18,'rgba(196,172,122,.6)',1.3*s);}this.line(left,bottom,right,top,'#a28654',2*s);this.line(right,bottom,left,top,'#92774b',2*s);for(const x of[left,right])for(let i=0;i<3;i++)this.line(x-4*s,bottom-w*(.13+i*.19),x+4*s,bottom-w*(.13+i*.19)+1*s,'#e3ca8c',1.3*s);

    const bx=p.x-w*.26,by=p.y+w*.06;if(!Array.isArray(this.game.state.citizens))this.drawPerson({id:99,phase:this.time*5,wait:1,face:1,body:'#8e7250',hair:'#c6a15e',role:3,working:true},bx,by,s*.86,false);if(Math.sin(this.time*7)>0.93&&hash(Math.floor(this.time*15),7)>.4)this.ellipse(p.x+w*.2,p.y-w*.2,2*s,2*s,'#f7d68d');

    const remaining=Math.max(0,Math.ceil(((constructing?b.constructingUntil:b.upgradingUntil)-Date.now())/1000)),yy=m.y-20*s;this.rounded(p.x-47*s,yy-15*s,94*s,29*s,6*s,'rgba(36,54,41,.94)','#c3a875');this.text(`${constructing?'Building':'Upgrading'} · ${remaining}s`,p.x,yy-5*s,10*s,'#f6edce');this.rounded(p.x-38*s,yy+5*s,76*s,3*s,1,'#53604b');this.rounded(p.x-38*s,yy+5*s,76*s*progress,3*s,1,'#dbbe73');

    if(constructing){for(let i=0;i<4;i++){const xx=p.x+w*.26+i*3*s;this.line(xx,p.y+5*s,xx+10*s,p.y,'#b7955b',3*s);}}

  }

  // Labels are queued and painted last so no building, person or effect can cover them.
  label(t,x,y){if(this.pendingLabels)this.pendingLabels.push([t,x,y]);else this.drawLabelNow(t,x,y);}
  drawLabelNow(t,x,y){const c=this.ctx;c.font='700 11px "Nunito Sans",sans-serif';const w=c.measureText(t).width+22;this.rounded(x-w/2,y-12,w,25,7,'rgba(31,48,38,.95)','#a89b6c');this.text(t,x,y+1,11,'#fff8dc');}

  drawPlacement(){drawPlacementPreview(this);}
  drawCitizenSprite(u,x,y,s){
    const c=this.ctx,variant=Math.floor((u.id||0)/6);c.save();
    if(variant&&!u.working)c.filter=`hue-rotate(${variant%2?18:-15}deg) saturate(${variant%2?.86:1.08}) brightness(${variant%2?.94:1.02})`;
    const drawn=this.characters.draw(this,u,x,y,s);c.restore();return drawn;
  }
  drawPerson(u,x,y,s,battle=false){if(!battle&&this.drawCitizenSprite(u,x,y,s))return;const c=this.ctx,giant=u.type==='giant';if(giant)s*=1.35;const moving=battle?u.moving:Math.hypot(u.vx||0,u.vy||0)>.05,phase=u.phase||0,walk=moving?Math.sin(phase):0,bob=moving?Math.abs(Math.sin(phase))*1.2:Math.sin(this.time*2+(typeof u.id==='number'?u.id:String(u.id||'').length))*.25,face=u.face||1,body=u.body||(u.type==='archer'?'#677956':giant?'#7b6952':'#78868a');this.ellipse(x+2*s,y+2*s,8*s*(giant?1.2:1),3.3*s,'rgba(31,43,29,.22)');c.save();c.translate(x,y-bob*s);c.scale(s*face,s);const leg=(xx,dy)=>{this.line(xx,-8,xx+walk*(xx<0?2:-2),1+dy,'#665846',3.2);this.line(xx+walk*(xx<0?2:-2),1+dy,xx+3+walk*(xx<0?2:-2),2+dy,'#3f3b30',3.3);};leg(-3,walk*2);leg(3,-walk*2);

    // Back arm, cloak, tailored tunic, belt and boots give a readable silhouette.

    this.line(-5,-18,-7-walk*2,-10,'#bea17a',3);this.poly([{x:-6,y:-19},{x:4,y:-19},{x:6,y:-6},{x:-7,y:-7}],u.role===2?'#7e6152':'#4d5b4b');this.rounded(-5,-21,11,15,3,body);this.line(-4,-9,5,-9,'#514a36',2);this.rounded(0,-10,2,3,.5,'#c9ad65');this.ellipse(1,-26,5.1,5.6,'#dbb88c');this.ellipse(0,-29,5.7,3.8,u.hair||'#68523b');this.ellipse(4,-25.5,2,1.3,'#dbb88c');this.ellipse(3,-27,.7,.7,'#3c4137');this.line(0,-21,4,-19,'#eed3a6',1.4);

    if(battle&&u.type==='warrior'){this.rounded(-5,-21,11,10,2,'#859495');this.line(-4,-20,5,-20,'#c0c7b1',1.2);this.poly([{x:-5,y:-30},{x:0,y:-34},{x:6,y:-30},{x:6,y:-27},{x:-5,y:-27}],'#8b9794');this.line(0,-33,0,-28,'#d3cdb2',1.3);}if(battle&&u.type==='archer'){this.poly([{x:-6,y:-23},{x:-5,y:-31},{x:1,y:-35},{x:7,y:-29},{x:5,y:-22}],'#607249');this.ellipse(3,-26,3.4,3.8,'#d6b48a');this.line(-8,-27,-8,-12,'#785e3e',4);for(let i=0;i<3;i++)this.line(-9+i,-27,-10+i,-32,'#c9c7a5',1);}

    let armX=7+walk*2,armY=-12;if(u.working||u.attacking){const strike=Math.sin(this.time*9);armX=7+strike*3;armY=-20-strike*5;}this.line(5,-18,armX,armY,'#d7b48b',3.2);this.ellipse(armX,armY,2.1,2.1,'#e4c295');

    if(u.working||u.role===3){this.line(armX,armY,armX+4,armY-10,'#8c6940',2);this.line(armX,armY-10,armX+8,armY-10,'#8d9690',4);}else if(battle&&u.type==='archer'){c.beginPath();c.arc(9,-15,9,-1.35,1.35);c.strokeStyle='#b69a62';c.lineWidth=1.8;c.stroke();this.line(11,-24,11,-6,'#e2dbc4',.7);}else if(battle&&!giant){this.line(armX,armY,armX+5,armY-14,'#c5d0c9',2.3);this.line(armX-2,armY-2,armX+3,armY,'#b49a5e',2);this.ellipse(-6,-13,4,6,'#79613e');this.ellipse(-6,-13,2.5,4.5,'#ad9667');}else if(u.role===1){this.rounded(5,-17,8,8,2,'#9b794c');this.line(6,-15,12,-15,'#c2a56b',1);}else if(u.role===0){this.line(armX,armY,armX+4,armY-14,'#907348',1.7);this.line(armX,armY-13,armX+7,armY-13,'#9aa497',2.6);}else if(u.role===2){this.rounded(4,-18,8,5,2,'#d6c798');this.line(5,-16,10,-16,'#a49364',.7);}

    c.restore();if(battle&&u.hp>0){const ratio=u.hp/(u.maxHp||u.hp);this.rounded(x-10*s,y-39*s,20*s,3*s,1,'#263a48');this.rounded(x-10*s,y-39*s,20*s*ratio,3*s,1,'#8ec6e2');}}

  drawDefender(u,x,y){if(this.combatSprites.draw(this,u,x,y,true))return;const c=this.ctx,s=this.zoom*(this.base/35),elapsed=this.game.battle?.elapsed||0;let motion=this.unitMotion.get(u.id);if(!motion){motion={x:u.x,y:u.y,face:1,lastHP:u.hp};this.unitMotion.set(u.id,motion);}const dx=u.x-motion.x,dy=u.y-motion.y;if(Math.abs(dx-dy)>.00001)motion.face=dx-dy>0?1:-1;motion.x=u.x;motion.y=u.y;const face=motion.face,phase=u.walkCycle||0,moving=u.moving||Math.hypot(u.vx||0,u.vy||0)>.002,walk=moving?Math.sin(phase):0,attacking=(u.attackUntil||0)>elapsed,attack=attacking?Math.sin(this.time*16):0,slinger=u.type==='slinger',deadAge=u.dead?clamp((elapsed-(u.diedAt||0))/.65,0,1):0;

    if(!u.dead){this.ellipse(x+2*s,y+2*s,8*s,3*s,'rgba(37,36,24,.22)');c.save();c.strokeStyle='#d58a70';c.lineWidth=1.5*s;c.beginPath();c.ellipse(x,y+2*s,10*s,4*s,0,0,TAU);c.stroke();c.restore();}c.save();c.translate(x,y);if(u.dead){c.globalAlpha=1-deadAge;c.rotate(face*deadAge*1.35);}c.scale(s*face,s);c.translate(0,moving?-Math.abs(walk):Math.sin(this.time*2)*.2);

    this.line(-3,-7,-4+walk*2,1+walk*1.5,'#62774e',3.5);this.line(4,-7,5-walk*2,1-walk*1.5,'#6d8054',3.5);this.line(-4+walk*2,2+walk*1.5,-1+walk*2,2.5+walk*1.5,'#4b3c30',3.8);this.line(5-walk*2,2-walk*1.5,8-walk*2,2.5-walk*1.5,'#4b3c30',3.8);

    this.line(-4,-19,-9-walk*2,-10,'#77935b',3.5);this.poly([{x:-6,y:-19},{x:4,y:-21},{x:7,y:-8},{x:-6,y:-7}],slinger?'#70463a':'#865740');this.rounded(-5,-20,12,11,3,slinger?'#796144':'#94664a');this.line(-4,-18,5,-16,'#c29c6b',1);this.line(-4,-10,7,-10,'#513d30',2.5);this.rounded(1,-11,2.5,3,1,'#c29a5a');

    // Tall ears, a hooked green nose, rust armor and clan-red cloth make guards distinct from villagers.

    this.ellipse(2,-25,6.3,6,'#8eaa69');this.poly([{x:-2,y:-28},{x:-11,y:-30},{x:-6,y:-23},{x:0,y:-24}],'#759157');this.poly([{x:5,y:-28},{x:12,y:-29},{x:8,y:-23},{x:4,y:-23}],'#8eaa69');this.poly([{x:6,y:-26},{x:11,y:-23},{x:6,y:-22}],'#9bb879');this.ellipse(4,-26,1.1,1,'#f1d3a1');this.ellipse(4.4,-26,.45,.75,'#36372a');this.line(3,-21,7,-21,'#4b5639',1);this.poly([{x:5,y:-21},{x:6,y:-18.5},{x:7,y:-21}],'#e5d3a2');

    if(slinger){this.poly([{x:-5,y:-27},{x:-4,y:-33},{x:3,y:-36},{x:9,y:-29},{x:8,y:-26},{x:3,y:-30}],'#6b4a3b');this.line(-5,-28,8,-28,'#a94e3e',2.6);}else{this.poly([{x:-5,y:-29},{x:-1,y:-34},{x:6,y:-33},{x:9,y:-28}],'#8e6b4d');this.line(-4,-28,8,-28,'#b95842',3);this.poly([{x:-6,y:-21},{x:-2,y:-23},{x:1,y:-18},{x:-5,y:-17}],'#a37b55');}

    const handX=attacking?9+attack*4:8+walk*1.5,handY=attacking?-17-attack*5:-13;this.line(5,-18,handX,handY,'#8da76b',3.6);this.ellipse(handX,handY,2.3,2.1,'#9ab777');if(slinger){const swing=attacking?this.time*19:-1.5,sx=handX+Math.cos(swing)*10,sy=handY+Math.sin(swing)*10;this.line(handX,handY,sx,sy,'#d0b184',.9);this.line(handX+1,handY,sx+2,sy,'#a68e67',.7);this.ellipse(sx,sy,2.8,2,'#837867');}else{this.line(handX,handY,handX+5,handY-9,'#634936',2);this.poly([{x:handX+3,y:handY-8},{x:handX+2,y:handY-17},{x:handX+10,y:handY-18},{x:handX+7,y:handY-7}],'#a5a893','#d0c7a5',.6);this.line(handX,handY-5,handX+7,handY-4,'#a5814f',1.6);}c.restore();

    if(!u.dead){const hp=clamp(u.hp/(u.maxHp||u.hp),0,1);this.rounded(x-11*s,y-42*s,22*s,3.5*s,1,'#482f29');this.rounded(x-11*s,y-42*s,22*s*hp,3.5*s,1,'#df947b');if((u.hitUntil||0)>elapsed){c.save();c.globalAlpha=.23;this.ellipse(x,y-18*s,7*s,13*s,'#f4dfa5');c.restore();}if(Math.abs(this.pointer.x-x)<15*s&&this.pointer.y>y-39*s&&this.pointer.y<y+7*s)this.label(slinger?'ENEMY SLINGER':'ENEMY GOBLIN GUARD',x,y-56*s);}}

  drawCombatUnit(u,x,y){if(this.combatSprites.draw(this,u,x,y,false))return;let m=this.unitMotion.get(u.id);if(!m){m={x:u.x,y:u.y,phase:hash(String(u.id).length,5)*6,face:1,lastHP:u.hp};this.unitMotion.set(u.id,m);}const distance=Math.hypot(u.x-m.x,u.y-m.y);const moving=distance>.00001;if(moving){m.phase+=distance*170;if(Math.abs((u.x-m.x)-(u.y-m.y))>.00001)m.face=(u.x-m.x)-(u.y-m.y)>0?1:-1;}m.x=u.x;m.y=u.y;const hit=u.hp<m.lastHP;if(hit)m.hitAt=this.time;m.lastHP=u.hp;const elapsed=this.game.battle?.elapsed||0,attacked=(u.attackUntil||0)>elapsed;const s=this.zoom*(this.base/35);if(u.dead){const age=clamp((elapsed-(u.diedAt||0))/.65,0,1);this.ctx.save();this.ctx.globalAlpha=1-age;this.ctx.translate(x,y);this.ctx.rotate(m.face*age*1.3);this.drawPerson({...u,phase:0,moving:false,face:m.face},0,0,s,true);this.ctx.restore();return;}this.ctx.save();this.ctx.strokeStyle='#9ccde5';this.ctx.lineWidth=1.4*s;this.ctx.beginPath();this.ctx.ellipse(x,y+2*s,10*s,4*s,0,0,TAU);this.ctx.stroke();this.ctx.restore();this.drawPerson({...u,phase:u.walkCycle??m.phase,moving:u.moving??moving,face:m.face,attacking:attacked},x,y,s,true);if(this.hover?.id===u.id)this.label(`YOUR ${(u.type||'troop').toUpperCase()}`,x,y-52*s);if(m.hitAt&&this.time-m.hitAt<.15){this.ctx.save();this.ctx.globalAlpha=(.15-(this.time-m.hitAt))*2;this.ellipse(x,y-17*s,8*s,15*s,'#fff0bd');this.ctx.restore();}}

  enemyPennant(x,y,h,seed){const c=this.ctx,s=this.zoom;this.line(x,y,x,y-h,'#6c5440',2*s);const wave=Math.sin(this.time*3+String(seed).length)*2*s;this.poly([{x,y:y-h},{x:x+16*s,y:y-h+3*s+wave},{x:x+12*s,y:y-h+10*s+wave},{x:x+16*s,y:y-h+17*s},{x,y:y-h+14*s}],'#a65243','#d9a276',.7*s);this.line(x+5*s,y-h+5*s,x+10*s,y-h+10*s,'#edc69c',1.2*s);this.line(x+10*s,y-h+5*s,x+5*s,y-h+10*s,'#edc69c',1.2*s);}

  // Clear placement map while troops are still in reserve: blue everywhere outside the fence (place here), red inside it (not allowed), with a bright dashed edge between them.
  drawDeployZones(b){const w=b.wall||b.zone;if(!w||b.phase==='result'||!Object.values(b.available||{}).some(n=>n>0))return;const c=this.ctx,s=this.zoom,pad=0,X0=w.rect.x0*16-pad,X1=w.rect.x1*16+pad,Y0=w.rect.y0*16-pad,Y1=w.rect.y1*16+pad,lo=.025*16,hi=((b.field||1)-1)*16+.975*16;
    const path=(x0,y0,x1,y1)=>{const P=[this.point(x0,y0),this.point(x1,y0),this.point(x1,y1),this.point(x0,y1)];c.moveTo(P[0].x,P[0].y);for(let i=1;i<4;i++)c.lineTo(P[i].x,P[i].y);c.closePath();};
    c.save();const pulse=.5+.5*Math.sin(this.time*2.4);
    c.beginPath();path(lo,lo,hi,hi);path(X0,Y0,X1,Y1);c.fillStyle=`rgba(40,140,255,${.34+.08*pulse})`;c.fill('evenodd');
    c.beginPath();path(X0,Y0,X1,Y1);c.fillStyle='rgba(235,50,36,.34)';c.fill();
    c.save();c.clip();c.strokeStyle='rgba(255,90,70,.55)';c.lineWidth=Math.max(1,2*s);for(let k=-40;k<60;k+=1.1){const a=this.point(X0+k,Y0),z=this.point(X0+k-(Y1-Y0),Y1);c.beginPath();c.moveTo(a.x,a.y);c.lineTo(z.x,z.y);c.stroke();}c.restore();
    c.lineJoin='round';c.setLineDash([9*s,6*s]);c.lineWidth=Math.max(2,3.2*s);c.strokeStyle='rgba(255,150,128,.95)';c.beginPath();path(X0,Y0,X1,Y1);c.stroke();c.setLineDash([]);
    c.lineWidth=Math.max(2,2.6*s);c.strokeStyle='rgba(150,214,255,.95)';c.beginPath();path(lo,lo,hi,hi);c.stroke();c.restore();}
  drawBattleGround(b){const c=this.ctx,s=this.zoom;const rectangle=(x,y,w,h,fill,stroke,line=1)=>this.poly([this.point(x,y),this.point(x+w,y),this.point(x+w,y+h),this.point(x,y+h)],fill,stroke,line);

    // The goblin fort is a visibly separate, worn enemy camp surrounded by blue muster lanes.

    if(b.zone){const z=b.zone.rect;rectangle(z.x0*16,z.y0*16,(z.x1-z.x0)*16,(z.y1-z.y0)*16,'rgba(119,96,66,.30)');}else{rectangle(2.7,2.4,10.6,10.9,'rgba(119,96,66,.33)');rectangle(3.2,2.88,9.6,9.92,'rgba(138,104,69,.24)');}

    for(let i=0;i<(b.zone?0:65);i++){const x=3.1+hash(i,212)*9.8,y=2.8+hash(i,213)*10,p=this.point(x,y);this.ellipse(p.x,p.y,(4+hash(i,214)*17)*s,(2+hash(i,215)*7)*s,i%3?'rgba(103,81,54,.09)':'rgba(207,174,117,.12)');}

    

    this.drawDeployZones(b);

    

    const wr=(b.wall||b.zone)?.rect,pen=.5,corners=wr?[[wr.x0*16+pen,wr.y0*16+pen],[wr.x1*16-pen,wr.y0*16+pen],[wr.x0*16+pen,wr.y1*16-pen],[wr.x1*16-pen,wr.y1*16-pen]]:[[3.1,3],[12.9,3],[3.1,12.7],[12.9,12.7]];for(const [x,y] of corners){const p=this.point(x,y);this.enemyPennant(p.x,p.y,42*s,`${x}${y}`);}

  }

  drawBattleTeamLabels(b){const s=this.zoom,p=this.point(1.3,8),q=this.point(8,2.1);const label=(text,sub,x,y,color,bg)=>{const c=this.ctx;c.save();c.font=`700 ${10*s}px "Nunito Sans",system-ui,sans-serif`;const titleWidth=c.measureText(text).width;c.font=`700 ${8*s}px "Nunito Sans",system-ui,sans-serif`;const w=Math.max(titleWidth,c.measureText(sub).width)+24*s;const h=40*s,top=y-14*s;this.rounded(x-w/2,top,w,h,5*s,bg,color);this.text(text,x,top+12*s,10*s,color);this.text(sub,x,top+28*s,8*s,color);c.restore();};label(`${b.enemy.factionTitle||b.enemy.faction||'ENEMY'} TERRITORY`.toUpperCase(),'Red banners mark enemy buildings',q.x,q.y,'#f1c2a6','rgba(80,47,36,.91)');

    if(b.phase==='scout'){const r=this.point(14.6,8);label('SCOUTING THE ENEMY','The battle clock has not started',r.x,r.y,'#e9d5a2','rgba(52,52,37,.9)');}

  }

  drawBattle(b){const c=this.ctx,s=this.zoom;for(const pr of b.projectiles||[]){const duration=pr.maxLife||(pr.kind==='arrow'?.30:.32),t=clamp(1-pr.life/duration,0,1),p=this.point((pr.x+(pr.tx-pr.x)*t)*16,(pr.y+(pr.ty-pr.y)*t)*16),back=clamp(t-.12,0,1),q=this.point((pr.x+(pr.tx-pr.x)*back)*16,(pr.y+(pr.ty-pr.y)*back)*16);const origin=pr.sourceHeight?pr.sourceHeight*this.base*s:18*s,yy=p.y-(origin+(18*s-origin)*t)-Math.sin(t*Math.PI)*27*s,qy=q.y-(origin+(18*s-origin)*back)-Math.sin(back*Math.PI)*27*s;this.line(q.x,qy,p.x,yy,pr.color||'#f6ce87',2*s);this.ellipse(p.x,yy,(pr.kind==='stone'?3.5:2.6)*s,(pr.kind==='stone'?3:2.6)*s,pr.kind==='stone'?'#a6a48c':'#fff2c6');}

    for(const fx of b.effects||[]){const p=this.point((fx.x||0)*16,(fx.y||0)*16);c.save();c.globalAlpha=clamp(fx.life/.35,0,1);this.text(fx.text||'',p.x,p.y-70*s-(.65-fx.life)*45*s,13*s,fx.color||'#ffe0a0');c.restore();}

    if(!b.spectator)this.drawBattleTeamLabels(b);for(const f of this.targetFlashes){const a=this.point(f.x*16,f.y*16),z=this.point(f.tx*16,f.ty*16);c.save();c.globalAlpha=f.life/f.max*.45;c.setLineDash([3*s,5*s]);this.line(a.x,a.y-18*s,z.x,z.y-18*s,f.enemy?'#df967d':'#a9d6ed',1.2*s);c.restore();}if(this.pointer.x>0&&this.deployType&&!b.spectator&&b.phase!=='scout'&&(b.available?.[this.deployType]||0)>0){const q=this.unpoint(this.pointer.x,this.pointer.y);if(q.x>=0&&q.x<=16*(b.field||1)&&q.y>=0&&q.y<=16*(b.field||1)){const valid=this.game.deploymentValid(this.deployType,q.x/16,q.y/16);if(!this.combatSprites.preview(this,this.deployType,this.pointer.x,this.pointer.y,valid)){this.ellipse(this.pointer.x,this.pointer.y,21*s,10*s,valid?'rgba(145,202,229,.3)':'rgba(193,108,80,.24)');this.ctx.save();this.ctx.globalAlpha=.8;this.drawPerson({type:this.deployType,phase:0,hp:1},this.pointer.x,this.pointer.y,this.zoom*(this.base/35)*1.35,true);this.ctx.restore();}}}}

  drawParticles(){const c=this.ctx;for(const p of this.particles){const pos=this.point(p.x,p.y),x=pos.x+p.ox*this.zoom,y=pos.y+p.oy*this.zoom,alpha=clamp(p.life/.5,0,.7),size=p.size*this.zoom;c.save();c.globalAlpha=alpha;const colors={dust:'#d7c6a2',celebrate:'#f0ce7e',spark:'#ffe3a1',explosion:'#c49b6d',gold:'#f1cd72',elixir:'#c195d9'};this.ellipse(x,y,size,size*(p.kind==='dust'? .6:1),colors[p.kind]||'#ddd1ac');c.restore();}}

  drawFireflies(){for(let i=0;i<13;i++){const x=hash(i,92)*this.w+Math.sin(this.time*.3+i)*14,y=hash(i,18)*this.h+Math.cos(this.time*.4+i)*10,a=.13+.12*Math.sin(this.time*1.5+i);this.ellipse(x,y,1.2,1.2,`rgba(255,241,177,${a})`);}}

}

