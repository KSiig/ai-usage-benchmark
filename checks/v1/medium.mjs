import test from 'node:test'
import assert from 'node:assert/strict'
import { setImmediate as tick } from 'node:timers/promises'
import { Queue } from './solution.ts'

test('priority and FIFO',async()=>{
  const q=new Queue(1), seen=[]
  await Promise.all([0,5,5,-1].map((p,i)=>q.add(String(i),()=>seen.push(i),p)))
  assert.deepEqual(seen,[1,2,0,3])
})
test('concurrency and duplicate IDs',async()=>{
  const q=new Queue(2), gate=Promise.withResolvers(), seen=[]
  const jobs=['a','b','c'].map(id=>q.add(id,()=>{seen.push(id);return gate.promise}))
  await tick()
  assert.deepEqual(seen,['a','b'])
  assert.equal(q.cancel('a'),false)
  await assert.rejects(q.add('a',()=>1),{message:'duplicate'})
  gate.resolve(4)
  assert.deepEqual(await Promise.all(jobs),[4,4,4])
})
test('retry budget',async()=>{
  const delays=[], q=new Queue(1,async ms=>{delays.push(ms)}), error=new Error('end')
  let calls=0
  await assert.rejects(q.add('a',()=>{if(++calls===1) throw error;return Promise.reject(error)},0,3),e=>e===error)
  assert.equal(calls,4)
  assert.deepEqual(delays,[10,20,40])
})
test('release slot and cancel waiting job',async()=>{
  const gate=Promise.withResolvers(), q=new Queue(1,()=>gate.promise)
  let attempts=0
  const rejected=assert.rejects(q.add('x',()=>{attempts++;throw Error()},0,1),{message:'cancelled'})
  await tick()
  assert.equal(await q.add('y',()=>1),1)
  assert.equal(q.cancel('x'),true)
  await rejected
  assert.equal(await q.add('x',()=>2),2)
  gate.resolve()
  await tick()
  assert.equal(attempts,1)
  assert.equal(q.cancel('x'),false)
})
test('queued cancellation and eventual success',async()=>{
  const q=new Queue(1,async()=>{}), job=q.add('a',()=>assert.fail())
  assert.equal(q.cancel('a'),true)
  await assert.rejects(job,{message:'cancelled'})
  let n=0
  assert.equal(await q.add('a',()=>{if(!n++) throw Error();return 5},0,1),5)
})
