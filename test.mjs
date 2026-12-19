import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import * as fs from 'node:fs'
import { tmpdir } from 'node:os'
import { join,resolve } from 'node:path'

const cli=resolve('bench.mjs')
const run=(args,options={})=>execFileSync(process.execPath,[cli,...args],{encoding:'utf8',...options}).trim()

for(const level of ['small','medium','large']){
  test('blind export and independent checks for '+level,t=>{
    const task=run(['prepare',level])
    t.after(()=>fs.rmSync(task,{recursive:true}))
    assert.deepEqual(fs.readdirSync(task).sort(),['PROMPT.md','smoke.test.mjs','solution.ts'])
    fs.writeFileSync(join(task,'.env'),'exclude')
    const grade=run(['grade',level,task])
    t.after(()=>fs.rmSync(grade,{recursive:true}))
    assert.deepEqual(fs.readdirSync(grade).sort(),['check.mjs','solution.ts'])
    execFileSync(process.execPath,['--check',join(grade,'check.mjs')])
    fs.symlinkSync(join(task,'.env'),join(task,'DESIGN.md'))
    assert.throws(()=>run(['grade',level,task],{stdio:'pipe'}))
  })
}
test('aggregate usage includes stopped runs, excludes contaminated ones',t=>{
  const cwd=fs.mkdtempSync(join(tmpdir(),'example-'))
  t.after(()=>fs.rmSync(cwd,{recursive:true}))
  const folder=join(cwd,'results/v1')
  fs.mkdirSync(folder,{recursive:true})
  const task=resolve('benchmarks/v1/small')
  const base={level:'small',date:new Date().toISOString(),provider:'P',plan:'A',model:'M',effort:'default',client:'CLI',price:20,currency:'USD',minutes:1,passed:4,quality:5,
    meters:[{unit:'percent',windowHours:5,before:0,after:5,monthlyCap:100},{unit:'percent',windowHours:168,before:1,after:1,monthlyCap:0}]}
  for(const outcome of ['finished','stopped','contaminated']){
    const dest=join(folder,outcome[0].replace('s','a').repeat(36))
    fs.mkdirSync(dest)
    fs.copyFileSync(join(task,'solution.ts'),join(dest,'solution.ts'))
    fs.writeFileSync(join(dest,'run.json'),JSON.stringify({...base,outcome}))
  }
  const output=run(['report'],{cwd})
  assert.ok(output.includes('2 | 5.000 | 5.00 | 1 | 10.00 | 2.000'))
  assert.ok(output.includes('2 | 0.000 | 5.00 | 1 | ? | ?'))
  fs.writeFileSync(join(folder,'a'.repeat(36),'extra.txt'),'')
  assert.throws(()=>run(['report'],{cwd,stdio:'pipe'}))
})
