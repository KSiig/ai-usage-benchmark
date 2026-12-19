import assert from 'node:assert/strict'
import { Queue } from './solution.ts'
const queue = new Queue(1), order = []
await Promise.all([queue.add('a',()=>order.push('a')),queue.add('b',()=>order.push('b'),3)])
assert.deepEqual(order,['b','a'])
