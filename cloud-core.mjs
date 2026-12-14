// Offline-first snapshot synchronization. Explicit conflicts, never last-writer-wins.
export const syncKeys=['workouts','program','dailyGoal','weeklyGoal','adaptive','displayName','motto','accentColor','themeMode','showCoach','defaultSets','defaultTarget','defaultRest','language','voice','sound'];
export function stable(value){if(Array.isArray(value))return '['+value.map(stable).join(',')+']';if(value&&typeof value==='object')return '{'+Object.keys(value).sort().filter(k=>value[k]!==undefined).map(k=>JSON.stringify(k)+':'+stable(value[k])).join(',')+'}';return JSON.stringify(value??null);}
export function snapshot(data){return Object.fromEntries(syncKeys.filter(k=>data[k]!==undefined||k==='program'||k==='adaptive').map(k=>[k,JSON.parse(JSON.stringify(data[k]??(k==='adaptive'?false:null)))]));}
const int=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
const date=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!isNaN(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
export function validateSnapshot(x){if(!x||!Array.isArray(x.workouts)||x.workouts.length>50000)throw Error('Ongeldige cloudgegevens. Lokale gegevens zijn behouden.');const out=snapshot(x);for(const w of out.workouts){if(!w||!date(w.day)||!int(w.reps,1,100000)||(w.mode!=null&&typeof w.mode!=='string')||(w.at!=null&&typeof w.at!=='string'))throw Error('Ongeldige workout in cloud.');for(const k of ['ms','restMs'])if(w[k]!=null&&(!Number.isFinite(w[k])||w[k]<0))throw Error('Ongeldige trainingsduur.');for(const k of ['durations','sets'])if(w[k]!=null&&(!Array.isArray(w[k])||w[k].some(v=>!Number.isFinite(v)||v<=0)))throw Error('Ongeldige setgegevens.');}
for(const [k,min,max] of [['dailyGoal',1,100000],['weeklyGoal',1,700000],['defaultSets',1,100],['defaultTarget',1,1000],['defaultRest',5,600]])if(k in out&&!int(out[k],min,max))throw Error('Ongeldige cloudinstelling.');for(const k of ['adaptive','showCoach','voice','sound'])if(k in out&&typeof out[k]!=='boolean')throw Error('Ongeldige cloudinstelling.');for(const [k,max] of [['displayName',24],['motto',40]])if(k in out&&(typeof out[k]!=='string'||out[k].length>max))throw Error('Ongeldige cloudinstelling.');if('accentColor'in out&&!/^#[0-9a-f]{6}$/i.test(out.accentColor))throw Error('Ongeldige kleur.');if('themeMode'in out&&!['dark','light','system'].includes(out.themeMode))throw Error('Ongeldig thema.');if('language'in out&&!['nl','en'].includes(out.language))throw Error('Ongeldige taal.');const p=out.program;if(p!=null&&(!int(p.max,1,100000)||!int(p.target,1,1000)||!int(p.sessions,0,100000)||typeof p.lastDay!=='string'))throw Error('Ongeldig programma.');return out;}
export function syncDecision(local,remote,base){if(!remote)return base?'conflict':'upload';const l=stable(local),r=stable(remote.payload);if(l===r)return 'equal';if(!base){if(!local.workouts.length&&remote.payload.workouts.length)return 'download';if(local.workouts.length&&!remote.payload.workouts.length)return 'upload';return 'conflict';}const localChanged=l!==base.fingerprint,remoteChanged=remote.revision!==base.revision||r!==base.fingerprint;if(localChanged&&remoteChanged)return 'conflict';if(remoteChanged)return 'download';if(localChanged)return 'upload';return 'equal';}
export function vapidBytes(s){const b=atob(s.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-s.length%4)%4));return Uint8Array.from(b,c=>c.charCodeAt(0));}
export function configured(c){try{return new URL(c.url).protocol==='https:'&&!!c.key&&(c.key.startsWith('sb_publishable_')||(c.key.includes('.')&&JSON.parse(atob(c.key.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role==='anon'));}catch{return false;}}
export function sameVapid(subscription,key){const old=subscription?.options?.applicationServerKey;if(!old)return true;const a=new Uint8Array(old),b=vapidBytes(key);return a.length===b.length&&a.every((v,i)=>v===b[i]);}

// Merge only when both sides preserve the entire common workout history and
// all other settings can be reconciled without choosing between concurrent edits.
export function mergeAdditions(local,remote,base){
 try{
 const old=JSON.parse(base?.fingerprint||'null');if(!old||!Array.isArray(old.workouts))return null;
 const key=w=>w.at&&Number.isFinite(Date.parse(w.at))?w.at:null;
 const map=ws=>{const m=new Map();for(const w of ws){const k=key(w);if(!k||m.has(k))return null;m.set(k,w);}return m;};
 const a=map(old.workouts),b=map(local.workouts),c=map(remote.workouts);if(!a||!b||!c)return null;
 for(const [k,w] of a)if(!b.has(k)||!c.has(k)||stable(b.get(k))!==stable(w)||stable(c.get(k))!==stable(w))return null;
 for(const [k,w] of b)if(c.has(k)&&stable(c.get(k))!==stable(w))return null;
 const merged={...local};for(const k of syncKeys.filter(k=>k!=='workouts')){const l=stable(local[k]),r=stable(remote[k]),o=stable(old[k]);if(l!==r&&l!==o&&r!==o)return null;if(l===o&&r!==o){if(k in remote)merged[k]=remote[k];else delete merged[k];}}
 merged.workouts=[...b.values(),...[...c].filter(([k])=>!b.has(k)).map(([,w])=>w)].sort((x,y)=>x.at.localeCompare(y.at));return validateSnapshot(merged);
 }catch{return null;}
}
