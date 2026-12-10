import {test} from 'node:test';import assert from 'node:assert/strict';import {RepCounter,median,faceScale} from '../counter.mjs';
function rig(){let t=0;const c=new RepCounter(.1,.3);const push=(p,n)=>{let events=[];for(let i=0;i<n;i++){t+=50;let e=c.sample(.1+.2*p,t);if(e)events.push(e.type);}return events;};const cycle=p=>[...push(0,5),...push(p,10),...push(0,10)];return {c,push,cycle,gap:()=>t+=500};}
test('10 complete cycles',()=>{let r=rig();for(let i=0;i<10;i++)assert.deepEqual(r.cycle(1),['full']);assert.equal(r.c.reps,10);});
test('50 complete cycles',()=>{let r=rig();for(let i=0;i<50;i++)r.cycle(1);assert.equal(r.c.reps,50);});
test('10 shallow movements rejected',()=>{let r=rig();for(let i=0;i<10;i++)assert.deepEqual(r.cycle(.55),['partial']);assert.equal(r.c.reps,0);assert.equal(r.c.halves,10);});
test('small jitter ignored',()=>{let r=rig();for(let i=0;i<10;i++)r.cycle(.15);assert.equal(r.c.reps+r.c.halves,0);});
test('lost face interrupts a rep',()=>{let r=rig();r.push(0,6);r.push(1,10);r.gap();assert.deepEqual(r.push(0,10),[]);assert.equal(r.c.reps,0);assert.deepEqual(r.cycle(1),['full']);});
test('starting at bottom not counted',()=>{let r=rig();r.push(1,20);assert.deepEqual(r.push(0,10),[]);assert.equal(r.c.reps,0);});
test('reset during pause interrupts cycle',()=>{let r=rig();r.push(0,6);r.push(1,10);r.c.resetPhase();assert.deepEqual(r.push(0,10),[]);});
test('invalid calibration and cropped face rejected',()=>{assert.throws(()=>new RepCounter(.1,.11));assert.equal(faceScale([],480,360),null);assert.equal(median([3,1,2]),2);});
test('brief tracking dropout preserves observed full movement',()=>{const c=new RepCounter(.1,.3);let t=0;for(let i=0;i<6;i++)c.sample(.1,t+=50);for(let i=0;i<10;i++)c.sample(.3,t+=50);c.missing(t+=100);c.missing(t+=100);for(let i=0;i<10;i++)c.sample(.1,t+=50);assert.equal(c.reps,1);});
test('dropout cannot invent an unobserved bottom',()=>{const c=new RepCounter(.1,.3);let t=0;for(let i=0;i<6;i++)c.sample(.1,t+=50);for(let i=0;i<5;i++)c.sample(.19,t+=50);c.missing(t+=200);for(let i=0;i<10;i++)c.sample(.1,t+=50);assert.equal(c.reps,0);});
