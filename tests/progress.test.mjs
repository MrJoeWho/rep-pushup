import {test} from 'node:test';import assert from 'node:assert/strict';import {sessionPlan,advance,metrics,badges,pace} from '../progress.mjs';
test('initial plan',()=>{assert.equal(sessionPlan(10).target,5);assert.equal(sessionPlan(1).target,1)});
test('adaptation',()=>{const p={target:5,sessions:0};assert.equal(advance(p,20,true,'2026-12-10').target,6);assert.equal(advance(p,3,false,'2026-12-10').target,4)});
test('history and streak',()=>{const ws=[{day:'2026-12-09',reps:60,sets:[30,30],mode:'camera'},{day:'2026-12-10',reps:50,mode:'handmatig'}];assert.equal(metrics(ws).best,30);assert.equal(metrics(ws).streak,2);assert.equal(badges(ws)[1][2],110)});
test('pace',()=>{assert.equal(pace([1,1,1,2,2,2]),100);assert.equal(pace([1]),null)});
