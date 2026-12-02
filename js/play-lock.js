// Only one open copy of the game may play a village: two copies saving over each other lose progress.
// The newest tab takes over, and older ones are told to stop.
export const PLAY_KEY='cos-active-tab';
export function createPlayLock({onTaken,storage=localStorage,target=window,id=`${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`}){
  let lost=false;
  const check=holder=>{if(!lost&&holder&&holder!==id){lost=true;onTaken();}};
  const current=()=>{try{return storage.getItem(PLAY_KEY);}catch{return null;}};
  try{storage.setItem(PLAY_KEY,id);}catch{}
  target.addEventListener('storage',event=>{if(event.key===PLAY_KEY)check(event.newValue);});
  // A page woken from the back/forward cache or a long sleep may have missed the message.
  for(const type of['focus','pageshow'])target.addEventListener(type,()=>check(current()));
  return{held:()=>!lost};
}
