// Original, dependency-free outline icons. All share a 24 x 24 viewBox.
const paths={
 friends:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v1"/>',
 home:'<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-7h6v7"/>',
 training:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 statistics:'<path d="M3 3v18h18M7 17v-5m5 5V7m5 10V4"/>',
 preferences:'<path d="M4 6h2m4 0h10M4 12h10m4 0h2M4 18h4m4 0h8"/><circle cx="8" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="10" cy="18" r="2"/>',
 first:'<circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-5"/>',
 century:'<path d="M12 2v5m0 10v5M2 12h5m10 0h5m-17-7 3 3m8 8 3 3m0-14-3 3m-8 8-3 3"/><circle cx="12" cy="12" r="3"/>',
 five:'<path d="M4 7h16v13H4zM8 7V4h8v3M4 12h16m-10 0v3h4v-3"/>',
 digits:'<path d="M10 3 6 21M18 3l-4 18M4 9h17M2 15h17"/>',
 iron:'<path d="M12 3 4 6v6c0 5 4 8 8 10 4-2 8-5 8-10V6z"/><path d="m9 12 2 2 4-5"/>',
 ten:'<path d="m12 2 9 7-9 13L3 9zM3 9h18M8 9l4 13 4-13M8 9l4-7 4 7"/>',
 consistency:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 3 3 5-6"/>',
 unstoppable:'<path d="m13 2-9 12h7l-1 8 10-13h-7z"/>',
 discipline:'<path d="M12 22c5 0 8-4 8-8 0-3-2-5-4-7 0 4-2 5-3 5 1-5-2-8-4-10 0 4-5 7-5 12 0 4 3 8 8 8z"/><path d="M12 22c-2-1-3-3-3-5 0-1 1-3 3-4 2 2 3 3 3 5s-1 3-3 4z"/>',
 halfway:'<path d="m2 20 7-12 4 6 3-4 6 10zM15 4h6v5m-6-5 6 5"/>',
 hundred:'<path d="M8 3h8v6a4 4 0 0 1-8 0zM8 5H3v2a4 4 0 0 0 5 4m8-6h5v2a4 4 0 0 1-5 4M12 13v5m-5 3h10m-8-3h6v3"/>',
 camera:'<rect x="3" y="5" width="18" height="15" rx="3"/><circle cx="12" cy="12.5" r="4"/><path d="M8 5l1-2h6l1 2"/>',
 touch:'<path d="M8 13V5a2 2 0 0 1 4 0v7-3a2 2 0 0 1 4 0v3-1a2 2 0 0 1 4 0v4c0 4-3 7-7 7h-1c-3 0-5-2-7-5l-2-3a2 2 0 0 1 3-2l2 2"/>',
 demo:'<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 record:'<path d="M4 19V5m0 14h16M7 15l5-5 3 3 5-7m-5 0h5v5"/>',
 double:'<path d="m4 10 4-4 4 4m-4-4v12m4-8 4-4 4 4m-4-4v12"/>',
 early:'<path d="M3 18h18M5 15a7 7 0 0 1 14 0M12 2v4M3 7l3 3m15-3-3 3M2 22h20"/>',
 night:'<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11zM17 3v4m-2-2h4"/>',
 comeback:'<path d="M3 11a9 9 0 1 1 3 8M3 4v7h7"/>'
};
export const badgeIcons=['first','century','five','digits','iron','ten','consistency','unstoppable','discipline','halfway','hundred','record','double','early','night','comeback'];
export function icon(name){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.8','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',focusable:'false'}))svg.setAttribute(k,v);svg.innerHTML=paths[name]||paths.first;return svg;}
export const defaults={themeMode:'dark',motto:'Druk door',displayName:'',showCoach:true,showPreview:true,reduceMotion:false,keepCamera:false,defaultMode:'camera',defaultSets:3,defaultTarget:15,defaultRest:60};
export function preferences(x={}){const p={...defaults};for(const k of ['showCoach','showPreview','reduceMotion','keepCamera'])if(typeof x[k]==='boolean')p[k]=x[k];for(const [k,allowed] of [['themeMode',['dark','light','system']],['defaultMode',['camera','touch','demo']]])if(allowed.includes(x[k]))p[k]=x[k];if(!['dark','light','system'].includes(x.themeMode)&&typeof x.light==='boolean')p.themeMode=x.light?'light':'dark';for(const [k,max] of [['motto',40],['displayName',24]])if(typeof x[k]==='string')p[k]=x[k].trim().slice(0,max);for(const [k,min,max] of [['defaultSets',1,100],['defaultTarget',1,1000],['defaultRest',5,600]])if(Number.isInteger(x[k])&&x[k]>=min&&x[k]<=max)p[k]=x[k];return p;}
export function foreground(hex){const rgb=hex.match(/\w\w/g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]>.20?'#101110':'#ffffff';}
export function chartRanges(n){if(n!==365)return Array.from({length:n},(_,i)=>[i,i]);return Array.from({length:13},(_,i)=>[i*28,i===12?364:i*28+27]);}
export function canReuseCamera(stream){const t=stream?.getVideoTracks?.()[0];return !!t&&t.readyState==='live';}
