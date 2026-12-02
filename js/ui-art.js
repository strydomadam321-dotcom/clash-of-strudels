// Optional presentation artwork: a failed image keeps the original line icon/gradient.
export const UI_ART_FILES=[
 ['troops','troop-portraits.png'],['buttons','button-icons.png'],['panels','panel-icons.png'],
 ['title','bg-title.jpg'],['guide','bg-guide.jpg'],['journey','bg-journey.jpg'],
 ['victory','bg-victory.jpg'],['defeat','bg-defeat.jpg'],['giant-card','giant-lodge-ui.png']
];
let entries;
export function interfaceArtAssets(){
 if(entries)return entries;
 if(typeof Image==='undefined')return [];
 entries=UI_ART_FILES.map(([key,file])=>{
  const image=new Image(),entry={label:'Interface '+key,image,optional:true,ready:()=>true};
  image.onload=()=>document.documentElement.classList.add('ui-'+key+'-ready');
  image.onerror=()=>document.documentElement.classList.remove('ui-'+key+'-ready');
  image.src='./assets/'+file;return entry;
 });
 return entries;
}
export function paintedIcon(group,index,fallback,cls=''){
 const columns=group==='troops'?3:4,rows=group==='buttons'?2:1;
 return `<span class="icon-art art-${group} ${cls}" aria-hidden="true">${fallback}<span class="icon-paint" style="--art-x:${index%columns*100/(columns-1)}%;--art-y:${rows===1?0:Math.floor(index/columns)*100}%"></span></span>`;
}
