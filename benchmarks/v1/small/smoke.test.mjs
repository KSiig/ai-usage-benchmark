import assert from 'node:assert/strict'
import { summarize } from './solution.ts'
assert.deepEqual(summarize(['GET 200 3','bad','POST 503 9']),
  {count:2,errors:1,errorRate:0.5,p50:3,p95:9})
