import * as fs from 'node:fs'
import { tmpdir } from 'node:os'
import { resolve, join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { createInterface } from 'node:readline/promises'
import assert from 'node:assert/strict'

const [command, level, dir] = process.argv.slice(2)
const totals = { small: 4, medium: 5, large: 5 }
const files = ['solution.ts','own.test.mjs','DESIGN.md']
const labels = ['provider','plan','model','effort','client','currency']
const metrics = ['price','minutes','passed','quality']
const readings = ['before','after','windowHours','monthlyCap']
const fields = [...labels,...metrics,'level','date','meters','outcome']
const base = 'results/v1'
const read = path => JSON.parse(fs.readFileSync(path,'utf8'))

function validate(r) {
  assert.deepEqual(Object.keys(r).sort(), [...fields].sort())
  for(const key of labels) assert.ok(/^[A-Za-z0-9][ A-Za-z0-9.+_:/()-]{0,79}$/.test(r[key]) && typeof r[key]==='string',key)
  assert.match(r.currency,/^[A-Z]{3}$/)
  assert.ok(Object.hasOwn(totals,r.level))
  assert.equal(new Date(r.date).toISOString(),r.date)
  for(const key of metrics) assert.ok(Number.isFinite(r[key]) && r[key]>=0,key)
  assert.ok(Array.isArray(r.meters) && r.meters.length)
  const seen=new Set()
  for(const meter of r.meters){
    assert.deepEqual(Object.keys(meter).sort(),[...readings,'unit'].sort())
    for(const k of readings) assert.ok(Number.isFinite(meter[k]) && meter[k]>=0,k)
    assert.ok(['percent','credits','messages','tokens'].includes(meter.unit))
    assert.ok(meter.after>=meter.before && meter.windowHours>0)
    assert.ok(meter.unit!=='percent' || meter.after<=100)
    const key=meter.unit+meter.windowHours
    assert.ok(!seen.has(key),'Duplicate meter')
    seen.add(key)
  }
  assert.ok(['finished','stopped','contaminated'].includes(r.outcome))
  assert.ok(r.minutes>0)

  assert.ok(Number.isInteger(r.passed) && r.passed<=totals[r.level])
  assert.ok(Number.isInteger(r.quality) && r.quality<=6)
}

function collect(source,dest) {
  assert.ok(!fs.lstatSync(source).isSymbolicLink())
  for(const name of files){
    const path=join(source,name)
    const stat=fs.lstatSync(path,{throwIfNoEntry:false})
    if(!stat && name!=='solution.ts') continue
    assert.ok(stat?.isFile() && stat.nlink===1 && stat.size<=256000,name)
    fs.copyFileSync(path,join(dest,name))
  }
}

async function record(){
  const rl=createInterface({input:process.stdin,output:process.stdout})
  const ask=async label=>(await rl.question(label+' > ')).trim()
  const number=async label=>{
    const value=await ask(label)
    return value===''?NaN:Number(value)
  }
  try {
    const r={level,date:new Date().toISOString()}
    for(const key of labels) r[key]=await ask(key)
    r.price=await number('Monthly price')
    r.minutes=await number('Elapsed minutes')
    r.outcome=await ask('finished / stopped / contaminated')
    r.passed=await number('Independent checks passed out of '+totals[level])
    r.quality=await number('Review score 0–6 (see README)')
    r.meters=[]
    do {
      r.meters.push({
        unit:await ask('percent / credits / messages / tokens'),
        windowHours:await number('Quota window hours'),
        before:await number('Used before'),
        after:await number('Used after'),
        monthlyCap:await number('Monthly budget in these units (0 if unknown)')
      })
    } while((await ask('Another meter? y/N')).toLowerCase()==='y')
    validate(r)
    const dest=join(base,randomUUID())
    fs.mkdirSync(dest,{recursive:true})
    try {
      collect(dir,dest)
      fs.writeFileSync(join(dest,'run.json'),JSON.stringify(r,null,2)+'\n')
    } catch(e) { fs.rmSync(dest,{recursive:true}); throw e }
    console.log('Review before publishing:',dest)
  } finally {rl.close()}
}

function report(){
  const groups=new Map()
  for(const id of fs.readdirSync(base)){
    if(id==='.gitkeep') continue
    assert.match(id,/^[a-f0-9-]{36}$/)
    const path=join(base,id)
    assert.ok(fs.lstatSync(path).isDirectory())
    for(const name of fs.readdirSync(path)){
      assert.ok([...files,'run.json'].includes(name))
      const stat=fs.lstatSync(join(path,name))
      assert.ok(stat.isFile() && stat.size<=256000)
    }
    assert.ok(fs.existsSync(join(path,'solution.ts')))
    const r=read(join(path,'run.json'))
    validate(r)
    if(r.outcome==='contaminated') continue
    for(const meter of r.meters){
      const key=[r.level,...labels.map(k=>r[k]),r.price,meter.unit,meter.windowHours,meter.monthlyCap].join(' | ')
      if(!groups.has(key)) groups.set(key,[])
      groups.get(key).push({...r,...meter})
    }
  }
  console.log('Task | Provider | Plan | Model | Effort | Client | Currency | Price | Unit | Hours | Budget | Runs | Mean usage | Mean quality /6 | Accepted | Accepted/month | Cost/accepted')
  for(const [key,runs] of groups){
    const n=runs.length, {monthlyCap,price}=runs[0]
    const usage=runs.reduce((sum,r)=>sum+r.after-r.before,0)
    const score=runs.reduce((sum,r)=>sum+r.quality,0)
    const accepted=runs.filter(r=>r.outcome==='finished' && r.passed===totals[r.level] && r.quality>=4).length
    const count=usage && monthlyCap ? monthlyCap*accepted/usage : null
    console.log([key,n,(usage/n).toFixed(3),(score/n).toFixed(2),accepted,count?.toFixed(2)??'?',count?(price/count).toFixed(3):'?'].join(' | '))
  }
}

if(command==='report') report()
else {
  assert.ok(Object.hasOwn(totals,level),'Choose small, medium or large')
  if(command==='record') await record()
  else {
    assert.ok(['prepare','grade'].includes(command))
    const dest=fs.mkdtempSync(resolve(tmpdir(),'task-'))
    if(command==='prepare'){
      for(const name of ['PROMPT.md','solution.ts','smoke.test.mjs'])
        fs.copyFileSync(join('benchmarks/v1',level,name),join(dest,name))
    } else {
      collect(dir,dest)
      fs.copyFileSync('checks/v1/'+level+'.mjs',join(dest,'check.mjs'))
    }
    console.log(dest)
  }
}
