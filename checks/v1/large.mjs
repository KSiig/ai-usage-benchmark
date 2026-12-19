import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { createScheduler } from './solution.ts'

async function setup(t) {
  const file=mkdtempSync(tmpdir()+'/scheduler-')+'/db'
  let time=0, server
  async function restart(){
    if(server) await new Promise(resolve=>server.close(resolve))
    server=createScheduler(file,()=>time)
    server.listen(0,'127.0.0.1')
    await once(server,'listening')
  }
  await restart()
  t.after(()=>server.close())
  async function api(path,body,status=200){
    const res=await fetch('http://127.0.0.1:'+server.address().port+'/'+path,body===undefined?{}:
      {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
    assert.equal(res.status,status)
    if(status===200||status===201) return res.json()
  }
  return {api,restart,at:n=>{time=n},
    add:(id,runAt=0)=>api('jobs',{id,payload:[id],runAt},201),
    claim:(status=200)=>api('claim',{worker:'w',leaseMs:10},status)}
}
test('validation',async t=>{
  const {api,add}=await setup(t)
  await api('jobs',{id:'x'},400)
  await api('claim',{worker:'w',leaseMs:0},400)
  assert.deepEqual(await add('x'),{id:'x'})
  await api('jobs',{id:'x',payload:null,runAt:1},409)
  await api('finish',{id:'y',worker:'w',token:'a'},404)
})
test('order and stats',async t=>{
  const {api,add,claim}=await setup(t)
  for(const id of ['b','a','c']) await add(id,id==='c'?2:0)
  const job=await claim()
  assert.equal(typeof job.token,'string')
  assert.deepEqual(job,{id:'a',payload:['a'],token:job.token,until:10})
  assert.deepEqual(await api('stats'),{scheduled:1,ready:1,leased:1,done:0})
})
test('contention',async t=>{
  const {add,api}=await setup(t)
  await Promise.all(['a','b','c'].map(id=>add(id)))
  const jobs=await Promise.all([1,2,3].map(worker=>api('claim',{worker:String(worker),leaseMs:10})))
  assert.deepEqual(jobs.map(x=>x.id).sort(),['a','b','c'])
  assert.equal(new Set(jobs.map(x=>x.token)).size,3)
})
test('lease fencing across restart',async t=>{
  const {add,api,claim,at,restart}=await setup(t)
  await add('a')
  const old={id:'a',worker:'w',token:(await claim()).token}
  await restart()
  await claim(204)
  at(10)
  await api('finish',old,409)
  const current={...old,token:(await claim()).token}
  assert.notEqual(current.token,old.token)
  await api('finish',old,409)
  await api('finish',{...current,worker:'z'},409)
  await api('finish',current,204)
  await restart()
  assert.deepEqual(await api('stats'),{scheduled:0,ready:0,leased:0,done:1})
})
test('rescheduling',async t=>{
  const {add,api,claim,at,restart}=await setup(t)
  await add('a')
  await api('retry',{id:'a',worker:'w',token:(await claim()).token,runAt:12},204)
  await restart()
  await claim(204)
  at(12)
  assert.equal((await claim()).id,'a')
})
