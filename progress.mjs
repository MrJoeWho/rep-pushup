export const sessionPlan = max => ({sets:4,target:Math.max(1,Math.floor(max*.55)),rest:90});
export function advance(p,reps,completed,day){return {...p, sessions:p.sessions+1,lastDay:day,target:Math.max(1,p.target+(completed?1:reps<p.target*2?-1:0))};}
export function metrics(ws){const days=new Map();let total=0,best=0,workout=0;for(const w of ws){total+=w.reps;days.set(w.day,(days.get(w.day)||0)+w.reps);workout=Math.max(workout,w.reps);if(w.mode!=='handmatig')best=Math.max(best,...(w.sets||[]),0);}let streak=0,n=0,prev=null;for(const d of [...days.keys()].sort()){n=prev&&(Date.parse(d)-Date.parse(prev)===86400000)?n+1:1;streak=Math.max(streak,n);prev=d;}return {total,best,workout,streak,day:Math.max(0,...days.values())};}
// Dates are derived from currently available history, not immutable award records.
export function badges(ws){
 const m=metrics(ws), specs=[
 ['First Rep','first',m.total,1,'Registreer je eerste push-up.'],['Century','century',m.total,100,'100 push-ups in totaal.'],['The 500 Club','five',m.total,500,'500 push-ups in totaal.'],['Four Digits','digits',m.total,1000,'1.000 push-ups in totaal.'],['Iron Will','iron',m.total,5000,'5.000 push-ups in totaal.'],['Ten Thousand','ten',m.total,10000,'10.000 push-ups in totaal.'],['Consistency','consistency',m.streak,7,'Train 7 dagen achter elkaar.'],['Unstoppable','unstoppable',m.streak,30,'Train 30 dagen achter elkaar.'],['Discipline','discipline',m.streak,100,'Train 100 dagen achter elkaar.'],['Halfway There','halfway',m.best,50,'50 geregistreerde push-ups in één set.'],['The Hundred','hundred',m.best,100,'100 geregistreerde push-ups in één set.'],['Personal Best','record',0,1,'Verbreek een eerder workoutrecord (zonder handmatige invoer).'],['Double Trouble','double',0,1,'Behaal tweemaal je dagdoel, vanaf V0.4 met vastgelegd dagdoel.'],['Early Bird','early',0,1,'Sla een echte workout vóór 07:00 op.'],['Night Owl','night',0,1,'Sla een echte workout vanaf 22:00 op.'],['Comeback','comeback',0,1,'Train opnieuw na minstens zeven volledige dagen zonder registratie.']];
 const dates=Array(specs.length).fill(null), totals=new Map();let total=0,best=0,streak=0,prev=null,record=0;
 const award=(i,d)=>{dates[i]??=d;if(i>=11)specs[i][2]=1;};
 for(const w of [...ws].filter(w=>w.reps>0).sort((a,b)=>a.day.localeCompare(b.day)||String(a.at||'').localeCompare(String(b.at||'')))){
  const d=w.day;total+=w.reps;totals.set(d,(totals.get(d)||0)+w.reps);
  for(let i=0;i<6;i++)if(total>=specs[i][3])award(i,d);
  if(d!==prev){const gap=prev?(Date.parse(d)-Date.parse(prev))/86400000:0;streak=gap===1?streak+1:1;if(gap>=8)award(15,d);prev=d;for(let i=6;i<9;i++)if(streak>=specs[i][3])award(i,d);}
  if(w.mode!=='handmatig'){
   best=Math.max(best,...(w.sets||[]),0);for(let i=9;i<11;i++)if(best>=specs[i][3])award(i,d);
   if(record&&w.reps>record)award(11,d);record=Math.max(record,w.reps);
   const stamp=new Date(w.at||'');if(Number.isFinite(stamp.getTime())){const localDay=`${stamp.getFullYear()}-${String(stamp.getMonth()+1).padStart(2,'0')}-${String(stamp.getDate()).padStart(2,'0')}`;if(localDay===d){if(stamp.getHours()<7)award(13,d);if(stamp.getHours()>=22)award(14,d);}}
  }
  if(Number.isInteger(w.goalAtSave)&&w.goalAtSave>0&&totals.get(d)>=2*w.goalAtSave)award(12,d);
 }
 return specs.map(([name,icon,n,target,description],i)=>[name,icon,n,target,dates[i],description]);
}
export function pace(ds){if(ds.length<6)return null;const avg=a=>a.reduce((s,v)=>s+v,0)/a.length;return Math.round((avg(ds.slice(-3))/avg(ds.slice(0,3))-1)*100);}
