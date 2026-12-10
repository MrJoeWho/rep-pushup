// REP v0.1. Inspired by Downface's up/down hysteresis and duration guard.
// Downface copyright (c) 2026 Arslan Abdikul; see LICENSE-DOWNFACE.txt.
// Input is relative face scale, NOT physical distance or posture.
export class RepCounter {
  constructor(top,bottom,{minMs=400,full=.80,returnAt=.20,partial=.32}={}) {
    if(!Number.isFinite(top)||!Number.isFinite(bottom)||top<=0||bottom/top<1.20) throw Error('Onvoldoende verschil tussen boven en onder.');
    Object.assign(this,{top,bottom,minMs,full,returnAt,partial,reps:0,halves:0,durations:[]}); this.resetPhase();
  }
  resetPhase(){this.phase='waiting';this.filtered=null;this.start=0;this.peak=0;this.last=null;this.topFrames=0;this.lastTop=null;}
  sample(scale,t){
    if(!Number.isFinite(scale)||scale<=0||!Number.isFinite(t)){this.missing(t);return null;}
    if(this.last!==null&&(t-this.last>350||t<=this.last))this.resetPhase();this.last=t;
    const raw=(scale-this.top)/(this.bottom-this.top);
    this.filtered=this.filtered===null?raw:this.filtered*.35+raw*.65;
    const p=this.filtered;
    if(this.phase==='waiting') {this.topFrames=p<=this.returnAt?this.topFrames+1:0;if(this.topFrames>=3){this.phase='up';this.lastTop=t;}return null;}
    if(this.phase==='up') {if(p<=this.returnAt)this.lastTop=t;if(p>=this.partial){this.phase='down';this.start=this.lastTop??t;this.peak=p;}return null;}
    this.peak=Math.max(this.peak,p);
    if(p<=this.returnAt){const duration=t-this.start,peak=this.peak;this.phase='up';this.lastTop=t;this.peak=0;if(duration<this.minMs||duration>20000)return null;
      if(peak>=this.full){this.reps++;this.durations.push(duration);return {type:'full',duration,peak};}
      this.halves++;return {type:'partial',duration,peak};}
    return null;
  }
  missing(t){if(this.last!==null&&t-this.last>350)this.resetPhase();}
  get progress(){return Math.max(0,Math.min(1,this.filtered??0));}
}
export function faceScale(landmarks, width,height){
  if(!landmarks||landmarks.length<455||!width||!height)return null;
  const a=landmarks[33],b=landmarks[263],c=landmarks[234],d=landmarks[454];
  if(![a,b,c,d].every(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>.015&&p.x<.985&&p.y>.015&&p.y<.985))return null;
  const dist=(u,v)=>Math.hypot((u.x-v.x)*width,(u.y-v.y)*height)/width;
  return (dist(a,b)+dist(c,d)*.65)/2;
}
export function median(values){const v=[...values].sort((a,b)=>a-b);return v.length%2?v[(v.length-1)/2]:(v[v.length/2-1]+v[v.length/2])/2;}
