import {interfaceArtAssets} from './ui-art.js';
// Wait for the actual World-owned images AND their prepared render frames.
export function villageLoadingAssets(world){
 const entries=[],add=(label,image,ready=()=>true)=>{if(image)entries.push({label,image,ready});};
 add('Buildings',world.atlas,()=>world.atlasReady);add('Homes',world.settlementAtlas,()=>world.settlementAtlasReady);add('Landscape',world.environment,()=>world.environmentReady);add('Paths',world.pathTexture);add('Resources',world.resourceIcons,()=>world.resourceIconsReady);
 add('Town Hall castle',world.structureArt?.townHall?.bodyImage,()=>world.structureArt.townHall.ready);add('Town Hall flag frames',world.structureArt?.townHall?.flagImage,()=>world.structureArt.townHall.ready);
 add('Archer Lodge',world.structureArt?.archer?.image,()=>world.structureArt.archer.ready);add('Giant Lodge',world.structureArt?.giant?.image,()=>world.structureArt.giant.ready);add('Building variants',world.structureArt?.image,()=>world.structureArt.ready);add('Archer Fence',world.wallCornerArt?.image,()=>world.wallCornerArt.ready);
 for(const sheet of world.wallArt?.sheets||[])add('Walls',sheet.image,()=>sheet.ready);
 for(const sheet of world.wallArt?.gates?.sheets||[])add('Gates',sheet.image,()=>sheet.ready);
 for(const sheet of world.characters?.sheets||[])add('Villagers',sheet.image,()=>sheet.ready);
 const idle=world.characters?.idleSheet;if(idle)add('Idle villagers',idle.image,()=>idle.ready);
 for(const sheet of Object.values(world.combatSprites?.sheets||{}))add('Soldiers',sheet.image,()=>sheet.ready);
 for(const atlas of Object.values(world.halfDamage?.atlases||{}))add('Damaged buildings',atlas.image,()=>!!atlas.frames?.length);
 add('Town Hall damage',world.destruction?.hall,()=>!!world.destruction.hallFrame);add('Debris',world.destruction?.rubble,()=>!!world.destruction.rubbleFrames?.length);
 entries.push(...interfaceArtAssets());
 return entries;
}
export function loadingSnapshot(entries,fontsReady=true){const loaded=entries.filter(e=>e.image.complete&&(e.optional&&e.image.naturalWidth===0||e.image.naturalWidth>0&&e.ready())).length,total=entries.length+1,failed=entries.filter(e=>!e.optional&&e.image.complete&&e.image.naturalWidth===0).map(e=>e.label);return{loaded:loaded+Number(fontsReady),total,failed,ready:loaded===entries.length&&fontsReady};}
export function waitForLoadingAssets(entries,{fonts=document.fonts,timeout=45000,now=()=>performance.now(),frame=fn=>requestAnimationFrame(fn),onProgress=()=>{}}={}){
 let fontsReady=!fonts||fonts.status==='loaded';if(fonts&&!fontsReady)fonts.ready.then(()=>fontsReady=true,()=>fontsReady=true);const started=now();
 return new Promise((resolve,reject)=>{const check=()=>{const state=loadingSnapshot(entries,fontsReady);onProgress(state);if(state.failed.length)return reject(new Error('Some village artwork could not load.'));if(state.ready)return resolve(state);if(now()-started>=timeout)return reject(new Error('Loading took too long. Please try again.'));frame(check);};check();});
}
export async function showVillageLoading(world){const screen=document.querySelector('#loading-screen'),status=document.querySelector('#loading-status'),progress=document.querySelector('#loading-progress'),fill=document.querySelector('#loading-fill'),percent=document.querySelector('#loading-percent');
 const entries=villageLoadingAssets(world);for(const file of ['ui-icons.png','guide-o-algo.png','guide-case-baker.png','guide-welix-fang.png','wall-card.png','archer-lodge-ui.png','cottage-level2-ui.png']){const image=new Image();image.src='./assets/'+file;entries.push({label:'Interface artwork',image,ready:()=>true});}
 let lastPercent=-1;try{await waitForLoadingAssets(entries,{onProgress:s=>{const value=Math.floor(s.loaded/s.total*100);if(value===lastPercent)return;lastPercent=value;progress.setAttribute('aria-valuenow',String(value));fill.style.width=value+'%';percent.textContent=value+'%';status.textContent=value===100?'Your village is ready':'Loading village artwork';}});
  // Paint the fully prepared scene beneath the cover before removing it.
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));world.draw();document.body.classList.remove('booting');screen.setAttribute('aria-busy','false');screen.classList.add('leaving');setTimeout(()=>screen.hidden=true,230);
  const focus=document.querySelector('#modal-root .guide-option,#modal-root input,#world');focus?.focus({preventScroll:true});return true;
 }catch(error){status.textContent=error.message;document.querySelector('#loading-retry').hidden=false;screen.setAttribute('aria-busy','false');return false;}
}
