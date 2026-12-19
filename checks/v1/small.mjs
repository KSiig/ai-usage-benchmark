import test from 'node:test'
import assert from 'node:assert/strict'
import { summarize } from './solution.ts'

test('empty',()=>assert.deepEqual(summarize([]),{count:0,errors:0,errorRate:0,p50:0,p95:0}))
test('validation',()=>assert.deepEqual(summarize(['get 200 1','A 600 1','A 099 2','A 200 -2','A 200 1.2','A 200 1 extra','A 200 9007199254740992','  X\t599 0 ']),
  {count:1,errors:1,errorRate:1,p50:0,p95:0}))
test('boundary and precision',()=>assert.deepEqual(summarize(Object.freeze(['A 100 8','B 399 2','C 400 7'])),
  {count:3,errors:1,errorRate:1/3,p50:7,p95:8}))
test('nearest rank',()=>assert.deepEqual(summarize(Array.from({length:20},(_,i)=>'GET 200 '+(20-i))),
  {count:20,errors:0,errorRate:0,p50:10,p95:19}))
