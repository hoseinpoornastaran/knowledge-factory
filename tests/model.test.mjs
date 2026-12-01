import test from 'node:test';
import assert from 'node:assert/strict';
import {lessons,parseRoute,metricsFor} from '../src/lessons.js';
test('deep links recover from missing, unknown, and out-of-range values',()=>{assert.equal(parseRoute('#/unknown/10').lesson.id,'balancing');assert.equal(parseRoute('#/caching/nope').index,0);assert.equal(parseRoute('#/queues/-3').index,0);assert.equal(parseRoute('#/balancing/99').index,4);assert.equal(parseRoute('#/queues/2').index,1);});
test('failure reduces capacity and recovery restores it',()=>{assert.equal(metricsFor('balancing',2,600).servers,3);assert.equal(metricsFor('balancing',3,600).servers,2);assert.ok(metricsFor('balancing',3,1500).utilization>1);assert.ok(metricsFor('balancing',4,1500).utilization<1);});
test('warm cache reduces database reads by 90 percent',()=>{assert.equal(metricsFor('caching',0,600).items[2][1],'600 /s');assert.equal(metricsFor('caching',3,600).items[2][1],'60 /s');assert.equal(metricsFor('caching',4,600).items[2][1],'600 /s');});
test('burst creates backlog; sufficient workers restore spare capacity',()=>{assert.equal(metricsFor('queues',3,600).items[2][1],'+550 /s');assert.equal(metricsFor('queues',4,600).items[2][1],'1350 /s spare');});
test('all lessons have complete five-step teaching content',()=>{assert.equal(new Set(lessons.map(l=>l.id)).size,3);for(const l of lessons){assert.equal(l.steps.length,5);assert.equal(l.goals.length,3);for(const s of l.steps)for(const key of ['title','body','idea','change','short'])assert.ok(s[key]);}});
