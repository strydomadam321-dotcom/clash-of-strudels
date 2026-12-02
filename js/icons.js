import {paintedIcon} from './ui-art.js';
const paths={
 castle:'<path d="M4 20V9h4v4h8V9h4v11M3 9V4h3v3h3V4h3v3h3V4h3v3h3V4h1v5M9 20v-4a3 3 0 0 1 6 0v4M2 21h20"/>',
 gold:'<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v5c0 4 16 4 16 0V6M4 11v5c0 4 16 4 16 0v-5M8 10v3m8-3v3M8 15v3m8-3v3"/>',
 elixir:'<path d="M9 3h6m-5 0v6l-5 8a3 3 0 0 0 2.6 4h8.8a3 3 0 0 0 2.6-4l-5-8V3M8 14h8"/><circle cx="10" cy="17" r=".6"/><circle cx="14" cy="18" r=".6"/>',
 gem:'<path d="m3 8 4-5h10l4 5-9 13L3 8Zm0 0h18M7 3l5 18 5-18M8 8l4-5 4 5"/>',
 swords:'<g transform="rotate(-42 12 12)"><path d="m12 2 2.5 3v9h-5V5L12 2ZM7.5 14h9M12 14v7m-2-1h4"/></g><g transform="rotate(42 12 12)"><path d="m12 2 2.5 3v9h-5V5L12 2ZM7.5 14h9M12 14v7m-2-1h4"/></g>',
 bow:'<path d="M5 3c16 0 16 18 0 18L14 12 5 3Zm9 9H3m3-3-3 3 3 3M5 3l9 9-9 9"/>',
 shield:'<path d="M12 2 3 6v6c0 5 9 10 9 10s9-5 9-10V6l-9-4Z"/><path d="M12 6v11m-4-7h8"/>',
 hammer:'<path d="m13 3 8 8-3 3-8-8 3-3ZM12 10 3 19l2 2 9-9M17 3l4 4M15 5l2-2"/>',
 flag:'<path d="M5 22V3m0 1c5-4 9 4 15 0v10c-6 4-10-4-15 0"/>',
 gear:'<path d="M18.84 9.17 L19.21 10.34 L21.38 10.51 L21.38 13.49 L19.21 13.66 L18.84 14.83 L18.28 15.92 L19.69 17.58 L17.58 19.69 L15.92 18.28 L14.83 18.84 L13.66 19.21 L13.49 21.38 L10.51 21.38 L10.34 19.21 L9.17 18.84 L8.08 18.28 L6.42 19.69 L4.31 17.58 L5.72 15.92 L5.16 14.83 L4.79 13.66 L2.62 13.49 L2.62 10.51 L4.79 10.34 L5.16 9.17 L5.72 8.08 L4.31 6.42 L6.42 4.31 L8.08 5.72 L9.17 5.16 L10.34 4.79 L10.51 2.62 L13.49 2.62 L13.66 4.79 L14.83 5.16 L15.92 5.72 L17.58 4.31 L19.69 6.42 L18.28 8.08Z"/><circle cx="12" cy="12" r="3"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',
 target:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2m0 3v.1"/>',
 check:'<path d="m5 12 4 4L20 5"/>',chevron:'<path d="m9 5 7 7-7 7"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 heart:'<path d="M12 21 3 12C-2 5 7-1 12 6c5-7 14-1 9 6l-9 9Z"/>',
 star:'<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1 3-6Z"/>',
 move:'<path d="M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4m12-8 4 4-4 4"/>',
 volume:'<path d="M3 9h4l5-5v16l-5-5H3V9Zm13-2c4 3 4 7 0 10m3-13c6 5 6 11 0 16"/>',
 leaf:'<path d="M20 3C4 1 1 11 7 17s16 2 13-14ZM4 21 16 8M8 17v-6m3 3h6"/>',
 spark:'<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z"/>',
 trophy:'<path d="M7 3h10v7a5 5 0 0 1-10 0V3Zm10 2h4v4c0 3-3 4-5 4M7 5H3v4c0 3 3 4 5 4m4 2v5m-5 1h10"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
 person:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-3a8 8 0 0 1 16 0v3"/>'
};
const buttonArt={battle:0,raid:1,build:2,collect:3,village:4,army:5,campaign:6,goals:7};
const fallbackName={battle:'swords',raid:'trophy',build:'hammer',collect:'gold',village:'castle',army:'swords',campaign:'flag',goals:'flag',citizens:'person',builders:'hammer'};
function lineIcon(name,cls=''){return `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||paths.spark}</svg>`;}
export function icon(name,cls=''){
 const line=lineIcon(fallbackName[name]||name,cls);
 if(name in buttonArt)return paintedIcon('buttons',buttonArt[name],line,cls);
 if(name==='citizens'||name==='builders')return paintedIcon('panels',name==='citizens'?0:1,line,cls);
 return line;
}
export const troopIcon=type=>paintedIcon('troops',Math.max(0,['warrior','archer','giant'].indexOf(type)),lineIcon({warrior:'swords',archer:'bow',giant:'shield'}[type]));
export function stars(n=0){return Array.from({length:3},(_,i)=>paintedIcon('panels',i<n?2:3,lineIcon('star',i<n?'earned':'unearned'),i<n?'earned':'unearned')).join('');}
