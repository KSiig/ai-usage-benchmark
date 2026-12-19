import { createScheduler } from './solution.ts'
import { once } from 'node:events'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import assert from 'node:assert/strict'
const server = createScheduler(mkdtempSync(tmpdir()+'/store-')+'/db',()=>0)
server.listen(0,'127.0.0.1')
await once(server,'listening')
try {
  const response = await fetch('http://127.0.0.1:'+server.address().port+'/stats')
  assert.deepEqual(await response.json(),{scheduled:0,ready:0,leased:0,done:0})
} finally { server.close() }
